const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  ipcMain,
  screen,
  nativeImage,
  globalShortcut,
} = require('electron');
const fs = require('fs');
const path = require('path');

let uIOhook = null;
try {
  ({ uIOhook } = require('uiohook-napi'));
} catch (err) {
  console.warn('[CatCursor] uiohook-napi unavailable, falling back to cursor polling only:', err.message);
}

const DEFAULT_PREFS = {
  breedId: 'tabby',
  mode: 'companion',
  cursorToy: 'laser',
  scale: 1.0,
  soundEnabled: true,
  volume: 0.65,
  fpsCap: 60,
  visible: true,
};

let prefs = { ...DEFAULT_PREFS };
/** @type {Map<number, BrowserWindow>} */
const overlayWindows = new Map();
let settingsWindow = null;
let tray = null;
let tickTimer = null;
let lastCursor = { x: -99999, y: -99999 };
let hookStarted = false;
let nextTreatId = 1;

// Global DIP coordinates for synchronized cat & treats across all displays
const simState = {
  catX: 400,
  catY: 300,
  catVx: 0,
  catVy: 0,
  lastTickAt: Date.now(),
  /** @type {Array<{id:number,x:number,y:number,vx:number,vy:number,rotation:number,eaten:boolean}>} */
  treats: [],
};

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);

function getPrefsPath() {
  return path.join(app.getPath('userData'), 'cat-cursor-prefs.json');
}

function loadPrefs() {
  try {
    const raw = fs.readFileSync(getPrefsPath(), 'utf8');
    prefs = { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    prefs = { ...DEFAULT_PREFS };
  }
}

function savePrefs() {
  try {
    fs.writeFileSync(getPrefsPath(), JSON.stringify(prefs, null, 2), 'utf8');
  } catch (err) {
    console.warn('[CatCursor] Failed to save prefs:', err.message);
  }
}

function broadcastToOverlays(channel, payload) {
  for (const win of overlayWindows.values()) {
    if (!win.isDestroyed()) {
      win.webContents.send(channel, payload);
    }
  }
}

function broadcastPrefs() {
  broadcastToOverlays('cat:prefs-changed', prefs);
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.webContents.send('cat:prefs-changed', prefs);
  }
  rebuildTrayMenu();
}

function getAppUrl(hashRoute) {
  if (isDev) {
    return `${process.env.VITE_DEV_SERVER_URL}#/${hashRoute}`;
  }
  return `file://${path.join(__dirname, '..', 'dist', 'index.html')}#/${hashRoute}`;
}

function createTrayIcon() {
  const candidates = [
    path.join(process.resourcesPath || '', 'icon.png'),
    path.join(__dirname, '..', 'build', 'icon.png'),
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) {
      const img = nativeImage.createFromPath(p);
      if (!img.isEmpty()) return img;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill="#f97316"/>
    <ellipse cx="16" cy="20" rx="6.5" ry="5" fill="#ffffff"/>
    <circle cx="9.5" cy="13" r="2.6" fill="#ffffff"/>
    <circle cx="14" cy="9.5" r="2.6" fill="#ffffff"/>
    <circle cx="18.8" cy="9.5" r="2.6" fill="#ffffff"/>
    <circle cx="22.8" cy="13" r="2.6" fill="#ffffff"/>
  </svg>`;
  return nativeImage.createFromDataURL(
    `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  );
}

function formatDisplayBounds(display, primaryId) {
  return {
    id: display.id,
    x: display.bounds.x,
    y: display.bounds.y,
    width: display.bounds.width,
    height: display.bounds.height,
    isPrimary: display.id === primaryId,
  };
}

function createOverlayForDisplay(display, primaryId) {
  const { x, y, width, height } = display.bounds;
  const isPrimary = display.id === primaryId;

  const win = new BrowserWindow({
    x,
    y,
    width,
    height,
    transparent: true,
    frame: false,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    focusable: false,
    fullscreenable: false,
    type: 'toolbar',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  // Explicitly re-apply bounds for secondary displays with different DPI scaling on Windows
  win.setBounds(display.bounds);
  win.setIgnoreMouseEvents(true, { forward: false });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  win.loadURL(getAppUrl(`overlay?displayId=${display.id}&primary=${isPrimary ? '1' : '0'}`));

  win.once('ready-to-show', () => {
    if (win.isDestroyed()) return;
    win.setBounds(display.bounds);
    win.webContents.send('cat:display-bounds', formatDisplayBounds(display, primaryId));
    if (!prefs.visible) win.hide();
  });

  win.webContents.on('did-finish-load', () => {
    if (win.isDestroyed()) return;
    win.webContents.send('cat:display-bounds', formatDisplayBounds(display, primaryId));
    win.webContents.send('cat:prefs-changed', prefs);
  });

  if (!prefs.visible) {
    win.hide();
  }

  win.on('closed', () => {
    overlayWindows.delete(display.id);
  });

  overlayWindows.set(display.id, win);
}

function syncAllDisplays() {
  const displays = screen.getAllDisplays();
  const primaryId = screen.getPrimaryDisplay().id;
  const activeIds = new Set(displays.map((d) => d.id));

  // Remove windows for disconnected displays
  for (const [id, win] of overlayWindows.entries()) {
    if (!activeIds.has(id)) {
      if (!win.isDestroyed()) win.destroy();
      overlayWindows.delete(id);
    }
  }

  // Create or update bounds for all active displays
  for (const display of displays) {
    const existing = overlayWindows.get(display.id);
    if (!existing || existing.isDestroyed()) {
      createOverlayForDisplay(display, primaryId);
    } else {
      existing.setBounds(display.bounds);
      existing.setAlwaysOnTop(true, 'screen-saver');
      existing.webContents.send('cat:display-bounds', formatDisplayBounds(display, primaryId));
    }
  }

  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.webContents.send('cat:display-count', displays.length);
  }
}

function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    if (settingsWindow.isMinimized()) settingsWindow.restore();
    settingsWindow.show();
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 450,
    height: 740,
    minWidth: 400,
    minHeight: 540,
    title: 'Cat Cursor Desktop',
    icon: createTrayIcon(),
    autoHideMenuBar: true,
    backgroundColor: '#fbf6ee',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWindow.loadURL(getAppUrl('settings'));

  settingsWindow.on('close', (e) => {
    if (!app.isQuiting) {
      e.preventDefault();
      settingsWindow.hide();
    }
  });

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

function rebuildTrayMenu() {
  if (!tray) return;
  const breeds = [
    ['tabby', 'Oyen Tabby'],
    ['tuxedo', 'Tuxedo'],
    ['calico', 'Calico'],
    ['midnight', 'Midnight'],
    ['siamese', 'Siamese'],
    ['snowball', 'Snowball'],
  ];

  const toys = [
    ['default', 'Normal Pointer'],
    ['laser', 'Red Laser Dot'],
    ['feather', 'Feather Wand'],
    ['mouse', 'Toy Mouse'],
    ['butterfly', 'Butterfly'],
    ['fish', 'Fish Lure'],
  ];

  const menu = Menu.buildFromTemplate([
    {
      label: 'Open Cat Cursor Settings',
      click: () => createSettingsWindow(),
    },
    {
      label: prefs.visible ? 'Hide Overlay (Ctrl+Shift+C)' : 'Show Overlay (Ctrl+Shift+C)',
      click: () => updatePrefs({ visible: !prefs.visible }),
    },
    { type: 'separator' },
    {
      label: 'Cat Coat',
      submenu: breeds.map(([id, label]) => ({
        label,
        type: 'radio',
        checked: prefs.breedId === id,
        click: () => updatePrefs({ breedId: id }),
      })),
    },
    {
      label: 'Cursor Toy',
      submenu: toys.map(([id, label]) => ({
        label,
        type: 'radio',
        checked: prefs.cursorToy === id,
        click: () => updatePrefs({ cursorToy: id }),
      })),
    },
    {
      label: 'Mode',
      submenu: [
        {
          label: 'Chase Companion',
          type: 'radio',
          checked: prefs.mode === 'companion',
          click: () => updatePrefs({ mode: 'companion' }),
        },
        {
          label: 'Follow Beside Cursor',
          type: 'radio',
          checked: prefs.mode === 'replace',
          click: () => updatePrefs({ mode: 'replace' }),
        },
      ],
    },
    {
      label: 'Sound Effects',
      type: 'checkbox',
      checked: prefs.soundEnabled,
      click: () => updatePrefs({ soundEnabled: !prefs.soundEnabled }),
    },
    { type: 'separator' },
    {
      label: 'Drop Fish Treat',
      click: () => handleOverlayAction('treat'),
    },
    {
      label: 'Meow!',
      click: () => handleOverlayAction('meow'),
    },
    { type: 'separator' },
    {
      label: 'Quit Cat Cursor',
      click: () => {
        app.isQuiting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(menu);
}

function updatePrefs(partial) {
  prefs = { ...prefs, ...partial };
  savePrefs();

  for (const win of overlayWindows.values()) {
    if (win.isDestroyed()) continue;
    if (prefs.visible && !win.isVisible()) {
      win.showInactive();
      win.setAlwaysOnTop(true, 'screen-saver');
    } else if (!prefs.visible && win.isVisible()) {
      win.hide();
    }
  }

  restartSimulationLoop();
  broadcastPrefs();
}

function handleOverlayAction(action) {
  if (action === 'treat') {
    const cursor = screen.getCursorScreenPoint();
    const display = screen.getDisplayNearestPoint(cursor);
    const wa = display.workArea;
    const margin = 90;
    const tx = wa.x + margin + Math.random() * Math.max(80, wa.width - margin * 2);
    const ty = wa.y + margin + Math.random() * Math.max(80, wa.height - margin * 2);
    const treat = {
      id: nextTreatId++,
      x: tx,
      y: ty,
      vx: (Math.random() - 0.5) * 30,
      vy: -140,
      rotation: (Math.random() - 0.5) * 0.5,
      eaten: false,
    };
    simState.treats.push(treat);
    broadcastToOverlays('cat:global-input', { type: 'treat-spawn', treat });
    return;
  }

  broadcastToOverlays('cat:overlay-action', action);
}

function stepGlobalSimulation() {
  if (!prefs.visible || overlayWindows.size === 0) return;

  const now = Date.now();
  const dt = Math.min(0.05, Math.max(0.004, (now - simState.lastTickAt) / 1000));
  simState.lastTickAt = now;

  const pt = screen.getCursorScreenPoint();
  const moved = pt.x !== lastCursor.x || pt.y !== lastCursor.y;
  lastCursor = { x: pt.x, y: pt.y };

  // Step treats & find nearest treat if in companion mode
  const activeTreats = simState.treats.filter((t) => !t.eaten);
  for (const t of activeTreats) {
    const d = screen.getDisplayNearestPoint({ x: t.x, y: t.y });
    const floorY = d.workArea.y + d.workArea.height - 64;
    t.vy += 420 * dt;
    t.x += t.vx * dt;
    t.y += t.vy * dt;
    if (t.vy > 0 && t.y > floorY) {
      t.y = floorY;
      t.vy *= -0.35;
      if (Math.abs(t.vy) < 20) t.vy = 0;
    }
    t.vx *= Math.exp(-3 * dt);
  }

  let targetX = prefs.mode === 'replace' ? pt.x + 36 * prefs.scale : pt.x;
  let targetY = prefs.mode === 'replace' ? pt.y + 34 * prefs.scale : pt.y;

  if (prefs.mode === 'companion' && activeTreats.length > 0) {
    let nearest = activeTreats[0];
    let bestDist = Infinity;
    for (const t of activeTreats) {
      const dist = Math.hypot(t.x - simState.catX, t.y - simState.catY);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = t;
      }
    }
    targetX = nearest.x;
    targetY = nearest.y;
  }

  if (prefs.mode === 'replace') {
    const dx = targetX - simState.catX;
    const dy = targetY - simState.catY;
    simState.catVx = dx / dt;
    simState.catVy = dy / dt;
    simState.catX += dx * Math.min(1, dt * 28);
    simState.catY += dy * Math.min(1, dt * 28);
  } else {
    const dx = targetX - simState.catX;
    const dy = targetY - simState.catY;
    const dist = Math.hypot(dx, dy);
    if (dist > 28) {
      const laserBoost = prefs.cursorToy === 'laser' ? 1.35 : 1.0;
      const accel = Math.min(3400, dist * 14 * laserBoost);
      simState.catVx += (dx / dist) * accel * dt;
      simState.catVy += (dy / dist) * accel * dt;
    }
    const damping = Math.exp(-7.2 * dt);
    simState.catVx *= damping;
    simState.catVy *= damping;
    simState.catX += simState.catVx * dt;
    simState.catY += simState.catVy * dt;
  }

  // Check treat eating
  for (const t of activeTreats) {
    if (Math.hypot(t.x - simState.catX, t.y - simState.catY) < 38 * prefs.scale) {
      t.eaten = true;
      broadcastToOverlays('cat:global-input', {
        type: 'treat-eat',
        id: t.id,
        x: t.x,
        y: t.y,
      });
    }
  }
  if (simState.treats.length > 12) {
    simState.treats = simState.treats.filter((t) => !t.eaten);
  }

  broadcastToOverlays('cat:global-input', {
    type: 'tick',
    pointerX: pt.x,
    pointerY: pt.y,
    catX: simState.catX,
    catY: simState.catY,
    catVx: simState.catVx,
    catVy: simState.catVy,
    moved,
  });
}

function restartSimulationLoop() {
  if (tickTimer) {
    clearInterval(tickTimer);
    tickTimer = null;
  }
  const intervalMs = prefs.fpsCap <= 30 ? 33 : 16;
  simState.lastTickAt = Date.now();
  tickTimer = setInterval(stepGlobalSimulation, intervalMs);
}

function startGlobalHook() {
  if (!uIOhook || hookStarted) return;
  try {
    uIOhook.on('mousedown', (e) => {
      if (!prefs.visible) return;
      const pt = screen.getCursorScreenPoint();
      broadcastToOverlays('cat:global-input', {
        type: 'mousedown',
        button: e.button === 2 ? 2 : 0,
        x: pt.x,
        y: pt.y,
      });
    });

    uIOhook.on('wheel', (e) => {
      if (!prefs.visible) return;
      broadcastToOverlays('cat:global-input', {
        type: 'wheel',
        deltaY: (e.rotation || 1) * 42,
      });
    });

    uIOhook.start();
    hookStarted = true;
  } catch (err) {
    console.warn('[CatCursor] Could not start uIOhook:', err.message);
  }
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    createSettingsWindow();
  });
}

app.whenReady().then(() => {
  if (!gotSingleInstanceLock) return;
  loadPrefs();

  const initialCursor = screen.getCursorScreenPoint();
  simState.catX = initialCursor.x;
  simState.catY = initialCursor.y;

  syncAllDisplays();
  createSettingsWindow();

  tray = new Tray(createTrayIcon());
  tray.setToolTip('Cat Cursor Desktop Overlay');
  tray.on('click', () => createSettingsWindow());
  rebuildTrayMenu();

  restartSimulationLoop();
  startGlobalHook();

  screen.on('display-metrics-changed', syncAllDisplays);
  screen.on('display-added', syncAllDisplays);
  screen.on('display-removed', syncAllDisplays);

  globalShortcut.register('CommandOrControl+Shift+C', () => {
    updatePrefs({ visible: !prefs.visible });
  });

  ipcMain.handle('cat:get-prefs', () => prefs);
  ipcMain.handle('cat:get-display-count', () => screen.getAllDisplays().length);
  ipcMain.handle('cat:get-display-bounds', (_e, displayId) => {
    const displays = screen.getAllDisplays();
    const primaryId = screen.getPrimaryDisplay().id;
    const match = displays.find((d) => d.id === displayId);
    return match ? formatDisplayBounds(match, primaryId) : null;
  });
  ipcMain.handle('cat:update-prefs', (_e, partial) => {
    updatePrefs(partial);
    return prefs;
  });
  ipcMain.on('cat:action', (_e, action) => handleOverlayAction(action));
  ipcMain.on('cat:hide-settings', () => {
    if (settingsWindow && !settingsWindow.isDestroyed()) {
      settingsWindow.hide();
    }
  });
  ipcMain.on('cat:quit', () => {
    app.isQuiting = true;
    app.quit();
  });
});

app.on('before-quit', () => {
  app.isQuiting = true;
  if (tickTimer) clearInterval(tickTimer);
  if (uIOhook && hookStarted) {
    try {
      uIOhook.stop();
    } catch {
      // ignore cleanup error
    }
  }
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', (e) => {
  if (!app.isQuiting) {
    e.preventDefault();
  }
});
