const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('catDesktop', {
  isDesktop: true,
  getPrefs: () => ipcRenderer.invoke('cat:get-prefs'),
  getDisplayCount: () => ipcRenderer.invoke('cat:get-display-count'),
  getDisplayBounds: (displayId) => ipcRenderer.invoke('cat:get-display-bounds', displayId),
  updatePrefs: (partial) => ipcRenderer.invoke('cat:update-prefs', partial),
  sendAction: (action) => ipcRenderer.send('cat:action', action),
  hideSettings: () => ipcRenderer.send('cat:hide-settings'),
  quitApp: () => ipcRenderer.send('cat:quit'),
  onPrefsChanged: (cb) => {
    const handler = (_event, prefs) => cb(prefs);
    ipcRenderer.on('cat:prefs-changed', handler);
    return () => ipcRenderer.removeListener('cat:prefs-changed', handler);
  },
  onDisplayBoundsChanged: (cb) => {
    const handler = (_event, bounds) => cb(bounds);
    ipcRenderer.on('cat:display-bounds', handler);
    return () => ipcRenderer.removeListener('cat:display-bounds', handler);
  },
  onDisplayCountChanged: (cb) => {
    const handler = (_event, count) => cb(count);
    ipcRenderer.on('cat:display-count', handler);
    return () => ipcRenderer.removeListener('cat:display-count', handler);
  },
  onGlobalInput: (cb) => {
    const handler = (_event, payload) => cb(payload);
    ipcRenderer.on('cat:global-input', handler);
    return () => ipcRenderer.removeListener('cat:global-input', handler);
  },
  onOverlayAction: (cb) => {
    const handler = (_event, action) => cb(action);
    ipcRenderer.on('cat:overlay-action', handler);
    return () => ipcRenderer.removeListener('cat:overlay-action', handler);
  },
});
