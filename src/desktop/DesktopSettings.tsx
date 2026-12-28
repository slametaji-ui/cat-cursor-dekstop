import React, { useEffect, useState } from 'react';
import {
  Cat,
  Eye,
  EyeOff,
  Fish,
  Gauge,
  Minimize2,
  Moon,
  MousePointer2,
  Power,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAT_BREED_LIST } from '../cat/breeds';
import { CURSOR_TOYS } from '../cat/cursorToys';
import type { DesktopPrefs } from '../types';

const INITIAL_PREFS: DesktopPrefs = {
  breedId: 'tabby',
  mode: 'companion',
  cursorToy: 'laser',
  scale: 1.0,
  soundEnabled: true,
  volume: 0.65,
  fpsCap: 60,
  visible: true,
};

export const DesktopSettings: React.FC = () => {
  const [prefs, setPrefs] = useState<DesktopPrefs>(INITIAL_PREFS);
  const [displayCount, setDisplayCount] = useState<number>(1);

  useEffect(() => {
    const api = window.catDesktop;
    if (!api) return;
    void api.getPrefs().then(setPrefs);
    void api.getDisplayCount().then(setDisplayCount);
    const unsubPrefs = api.onPrefsChanged(setPrefs);
    const unsubDisplays = api.onDisplayCountChanged(setDisplayCount);
    return () => {
      unsubPrefs();
      unsubDisplays();
    };
  }, []);

  const update = (partial: Partial<DesktopPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...partial }));
    void window.catDesktop?.updatePrefs(partial);
  };

  return (
    <div className="settings-shell">
      <header className="settings-header">
        <div className="brand">
          <div className="brand-badge">🐾</div>
          <div>
            <h1 className="brand-title">Cat Cursor Desktop</h1>
            <p className="brand-sub">Windows Always-On-Top Click-Through Overlay</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => update({ visible: !prefs.visible })}
          className={`visibility-pill ${prefs.visible ? 'is-on' : 'is-off'}`}
        >
          {prefs.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {prefs.visible ? 'Visible' : 'Hidden'}
        </button>
      </header>

      <div className="settings-status-banner">
        <span>
          Active on {displayCount} {displayCount === 1 ? 'monitor' : 'monitors'} • Click-through ON
        </span>
        <kbd>Ctrl + Shift + C</kbd>
      </div>

      <section className="settings-card">
        <h2 className="settings-card-title">
          <Cat className="w-4 h-4 text-orange-500" />
          Choose Cat Coat
        </h2>
        <div className="settings-breed-grid">
          {CAT_BREED_LIST.map((b) => {
            const active = prefs.breedId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => update({ breedId: b.id })}
                className={`settings-breed-btn ${active ? 'is-active' : ''}`}
              >
                <span
                  className="breed-swatch"
                  style={{
                    background:
                      b.id === 'calico'
                        ? `linear-gradient(135deg, ${b.coat} 35%, ${b.patchColorA} 35%, ${b.patchColorA} 68%, ${b.patchColorB} 68%)`
                        : b.id === 'tuxedo'
                          ? `linear-gradient(135deg, ${b.coat} 55%, ${b.belly} 55%)`
                          : b.coat,
                  }}
                />
                <div className="settings-breed-text">
                  <div className="settings-breed-name">{b.name}</div>
                  <div className="settings-breed-tag">{b.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="settings-card">
        <h2 className="settings-card-title">
          <span>🔴</span>
          Cursor Toy / Lure
        </h2>
        <div className="settings-breed-grid">
          {CURSOR_TOYS.map((t) => {
            const active = (prefs.cursorToy ?? 'laser') === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => update({ cursorToy: t.id })}
                className={`settings-breed-btn ${active ? 'is-active' : ''}`}
              >
                <span className="text-base leading-none">{t.emoji}</span>
                <div className="settings-breed-text">
                  <div className="settings-breed-name">{t.name}</div>
                  <div className="settings-breed-tag">{t.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-row">
          <span className="settings-label">Follow Style</span>
          <div className="mode-toggle">
            <button
              type="button"
              onClick={() => update({ mode: 'companion' })}
              className={`mode-btn ${prefs.mode === 'companion' ? 'is-active' : ''}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Chase Cursor
            </button>
            <button
              type="button"
              onClick={() => update({ mode: 'replace' })}
              className={`mode-btn ${prefs.mode === 'replace' ? 'is-active' : ''}`}
            >
              <MousePointer2 className="w-3.5 h-3.5" />
              Beside Cursor
            </button>
          </div>
        </div>

        <div className="settings-row">
          <span className="settings-label">Cat Size ({prefs.scale.toFixed(1)}×)</span>
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.1}
            value={prefs.scale}
            onChange={(e) => update({ scale: parseFloat(e.target.value) })}
            className="settings-slider"
          />
        </div>

        <div className="settings-row">
          <span className="settings-label">
            <Gauge className="w-3.5 h-3.5 inline mr-1 opacity-70" />
            Frame Rate
          </span>
          <div className="mode-toggle">
            <button
              type="button"
              onClick={() => update({ fpsCap: 60 })}
              className={`mode-btn ${prefs.fpsCap === 60 ? 'is-active' : ''}`}
            >
              60 FPS Smooth
            </button>
            <button
              type="button"
              onClick={() => update({ fpsCap: 30 })}
              className={`mode-btn ${prefs.fpsCap === 30 ? 'is-active' : ''}`}
            >
              30 FPS Saver
            </button>
          </div>
        </div>

        <div className="settings-row">
          <span className="settings-label">
            {prefs.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 inline mr-1 text-orange-500" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 inline mr-1 opacity-60" />
            )}
            Sound ({Math.round(prefs.volume * 100)}%)
          </span>
          <div className="settings-sound-controls">
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={prefs.volume}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                update({ volume: v, soundEnabled: v > 0 ? true : prefs.soundEnabled });
              }}
              className="settings-slider"
            />
            <button
              type="button"
              onClick={() => update({ soundEnabled: !prefs.soundEnabled })}
              className="action-btn"
            >
              {prefs.soundEnabled ? 'Mute' : 'Unmute'}
            </button>
          </div>
        </div>
      </section>

      <section className="settings-actions">
        <button
          type="button"
          onClick={() => window.catDesktop?.sendAction('meow')}
          className="action-btn action-primary"
        >
          Meow!
        </button>
        <button
          type="button"
          onClick={() => window.catDesktop?.sendAction('treat')}
          className="action-btn"
        >
          <Fish className="w-3.5 h-3.5 text-orange-500" />
          Drop Treat
        </button>
        <button
          type="button"
          onClick={() => window.catDesktop?.sendAction('nap')}
          className="action-btn"
        >
          <Moon className="w-3.5 h-3.5 text-indigo-500" />
          Nap
        </button>
      </section>

      <footer className="settings-footer">
        <button
          type="button"
          onClick={() => window.catDesktop?.hideSettings()}
          className="action-btn"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          Minimize to System Tray
        </button>
        <button
          type="button"
          onClick={() => window.catDesktop?.quitApp()}
          className="action-btn quit-btn"
        >
          <Power className="w-3.5 h-3.5" />
          Quit
        </button>
      </footer>
    </div>
  );
};
