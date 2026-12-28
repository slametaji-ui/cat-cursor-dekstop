import { useState } from 'react';
import { catAudio } from './audio/catAudio';
import { ControlDock } from './components/ControlDock';
import { PlaygroundStage } from './components/PlaygroundStage';
import { DesktopOverlay } from './desktop/DesktopOverlay';
import { DesktopSettings } from './desktop/DesktopSettings';
import type { CatBreedId, CatMood, CursorMode, CursorToyId, StageTheme } from './types';

function WebPlayground() {
  const [breedId, setBreedId] = useState<CatBreedId>('tabby');
  const [mode, setMode] = useState<CursorMode>('companion');
  const [cursorToy, setCursorToy] = useState<CursorToyId>('laser');
  const [scale, setScale] = useState<number>(1.1);
  const [theme, setTheme] = useState<StageTheme>('cream');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.65);
  const [mood, setMood] = useState<CatMood>('idle');

  const [treatTrigger, setTreatTrigger] = useState<number>(0);
  const [meowTrigger, setMeowTrigger] = useState<number>(0);
  const [napTrigger, setNapTrigger] = useState<number>(0);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      catAudio.setEnabled(next);
      return next;
    });
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    catAudio.setMasterVolume(v);
    if (v > 0 && !soundEnabled) {
      setSoundEnabled(true);
      catAudio.setEnabled(true);
    }
  };

  return (
    <div className={`app-shell theme-${theme}`}>
      <header className="app-header">
        <div className="brand">
          <div className="brand-badge">🐾</div>
          <div>
            <h1 className="brand-title">Cat Cursor Playground</h1>
            <p className="brand-sub">
              Interactive mouse companion — click, scroll, shake, drag yarn &amp; play!
            </p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <PlaygroundStage
          breedId={breedId}
          mode={mode}
          cursorToy={cursorToy}
          scale={scale}
          theme={theme}
          soundEnabled={soundEnabled}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          onMoodChange={setMood}
          treatTrigger={treatTrigger}
          meowTrigger={meowTrigger}
          napTrigger={napTrigger}
        />
      </main>

      <footer className="app-footer">
        <ControlDock
          breedId={breedId}
          onSelectBreed={setBreedId}
          mode={mode}
          onModeChange={setMode}
          cursorToy={cursorToy}
          onCursorToyChange={setCursorToy}
          scale={scale}
          onScaleChange={setScale}
          theme={theme}
          onThemeChange={setTheme}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          mood={mood}
          onDropTreat={() => setTreatTrigger((n) => n + 1)}
          onMeow={() => setMeowTrigger((n) => n + 1)}
          onNapPreview={() => setNapTrigger((n) => n + 1)}
        />
      </footer>
    </div>
  );
}

export function App() {
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  if (hash.startsWith('#/overlay')) {
    return <DesktopOverlay />;
  }
  if (hash.startsWith('#/settings')) {
    return <DesktopSettings />;
  }
  return <WebPlayground />;
}

export default App;
