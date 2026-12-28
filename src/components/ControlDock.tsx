import React from 'react';
import {
  Cat,
  Fish,
  Moon,
  MousePointer2,
  Palette,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAT_BREED_LIST } from '../cat/breeds';
import { CURSOR_TOYS } from '../cat/cursorToys';
import type { CatBreedId, CatMood, CursorMode, CursorToyId, StageTheme } from '../types';

interface ControlDockProps {
  breedId: CatBreedId;
  onSelectBreed: (id: CatBreedId) => void;
  mode: CursorMode;
  onModeChange: (mode: CursorMode) => void;
  cursorToy: CursorToyId;
  onCursorToyChange: (toy: CursorToyId) => void;
  scale: number;
  onScaleChange: (scale: number) => void;
  theme: StageTheme;
  onThemeChange: (theme: StageTheme) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  mood: CatMood;
  onDropTreat: () => void;
  onMeow: () => void;
  onNapPreview: () => void;
}

const MOOD_LABELS: Record<CatMood, { label: string; emoji: string }> = {
  idle: { label: 'Chilling', emoji: '😺' },
  moving: { label: 'Trotting', emoji: '🐾' },
  left_click: { label: 'Left Paw!', emoji: '🐾' },
  right_click: { label: 'Right Paw!', emoji: '✨' },
  rolling: { label: 'Scratching!', emoji: '🐾' },
  dizzy: { label: 'Dizzy!!', emoji: '💫' },
  napping: { label: 'Napping...', emoji: '💤' },
  purring: { label: 'Purring ♥', emoji: '😻' },
  dragging: { label: 'Pushing File', emoji: '📦' },
};

export const ControlDock: React.FC<ControlDockProps> = ({
  breedId,
  onSelectBreed,
  mode,
  onModeChange,
  cursorToy,
  onCursorToyChange,
  scale,
  onScaleChange,
  theme,
  onThemeChange,
  soundEnabled,
  onToggleSound,
  mood,
  onDropTreat,
  onMeow,
  onNapPreview,
}) => {
  const moodInfo = MOOD_LABELS[mood];

  return (
    <div className="control-dock">
      {/* Left: Cat Breed Roster */}
      <div className="dock-section">
        <span className="dock-label">
          <Cat className="w-3.5 h-3.5" />
          Cat Coat
        </span>
        <div className="breed-pills">
          {CAT_BREED_LIST.map((b) => {
            const active = b.id === breedId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBreed(b.id)}
                title={b.tagline}
                className={`breed-pill ${active ? 'is-active' : ''}`}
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
                <span>{b.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="dock-divider" />

      {/* Center: Mode, Size, Theme */}
      <div className="dock-section dock-controls-row">
        <div className="mode-toggle" role="group" aria-label="Cursor mode">
          <button
            type="button"
            onClick={() => onModeChange('replace')}
            className={`mode-btn ${mode === 'replace' ? 'is-active' : ''}`}
          >
            <MousePointer2 className="w-3.5 h-3.5" />
            Replace Cursor
          </button>
          <button
            type="button"
            onClick={() => onModeChange('companion')}
            className={`mode-btn ${mode === 'companion' ? 'is-active' : ''}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Chase Mode
          </button>
        </div>

        <label className="size-control">
          <span className="dock-label-inline">Size {scale.toFixed(1)}×</span>
          <input
            type="range"
            min={0.7}
            max={1.7}
            step={0.1}
            value={scale}
            onChange={(e) => onScaleChange(parseFloat(e.target.value))}
          />
        </label>

        <div className="theme-pills" role="group" aria-label="Desk theme">
          <Palette className="w-3.5 h-3.5 opacity-60 mr-0.5" />
          {(['cream', 'midnight', 'mint'] as StageTheme[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onThemeChange(t)}
              title={`Theme: ${t}`}
              className={`theme-dot theme-dot-${t} ${theme === t ? 'is-active' : ''}`}
            />
          ))}
        </div>

        <div className="breed-pills" role="group" aria-label="Cursor lure">
          {CURSOR_TOYS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onCursorToyChange(t.id)}
              title={t.tagline}
              className={`breed-pill ${cursorToy === t.id ? 'is-active' : ''}`}
            >
              <span>{t.emoji}</span>
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="dock-divider" />

      {/* Right: Fun Actions & Mood Badge */}
      <div className="dock-section dock-actions">
        <button type="button" onClick={onMeow} className="action-btn action-primary">
          Meow!
        </button>
        <button type="button" onClick={onDropTreat} className="action-btn">
          <Fish className="w-3.5 h-3.5 text-orange-500" />
          Drop Treat
        </button>
        <button type="button" onClick={onNapPreview} className="action-btn" title="Make cat nap">
          <Moon className="w-3.5 h-3.5 text-indigo-400" />
          Nap
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className={`icon-btn ${soundEnabled ? '' : 'is-muted'}`}
          title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          aria-label="Toggle sound"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
        <div className="mood-badge">
          <span>{moodInfo.emoji}</span>
          <span>{moodInfo.label}</span>
        </div>
      </div>
    </div>
  );
};
