export type CatMood =
  | 'idle'
  | 'moving'
  | 'left_click'
  | 'right_click'
  | 'rolling'
  | 'dizzy'
  | 'napping'
  | 'purring'
  | 'dragging';

export type CursorMode = 'replace' | 'companion';

export type CursorToyId =
  | 'default'
  | 'laser'
  | 'feather'
  | 'mouse'
  | 'butterfly'
  | 'fish';

export type StageTheme = 'cream' | 'midnight' | 'mint';

export type CatBreedId =
  | 'tabby'
  | 'tuxedo'
  | 'calico'
  | 'midnight'
  | 'siamese'
  | 'snowball';

export interface CatBreed {
  id: CatBreedId;
  name: string;
  tagline: string;
  coat: string;
  secondaryCoat: string;
  belly: string;
  stripeColor?: string;
  earInner: string;
  nose: string;
  eyeColor: string;
  eyeSecondaryColor?: string;
  collar: string;
  bell: string;
  pawPad: string;
  pointsColor?: string;
  patchColorA?: string;
  patchColorB?: string;
}

export interface Particle {
  id: number;
  kind: 'heart' | 'zzz' | 'star' | 'paw' | 'ripple' | 'crumb';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  color: string;
}

export interface FishTreat {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  eaten: boolean;
}

export interface DraggableCardData {
  id: string;
  title: string;
  subtitle: string;
  kind: 'zip' | 'image' | 'note';
  x: number;
  y: number;
  tilt: number;
}

export interface DisplayBounds {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isPrimary: boolean;
}

export interface DesktopPrefs {
  breedId: CatBreedId;
  mode: CursorMode;
  cursorToy: CursorToyId;
  scale: number;
  soundEnabled: boolean;
  volume: number;
  fpsCap: 30 | 60;
  visible: boolean;
}

export type GlobalInputPayload =
  | {
      type: 'tick';
      pointerX: number;
      pointerY: number;
      catX: number;
      catY: number;
      catVx: number;
      catVy: number;
      moved: boolean;
    }
  | { type: 'mousedown'; button: number; x: number; y: number }
  | { type: 'wheel'; deltaY: number }
  | { type: 'treat-spawn'; treat: FishTreat }
  | { type: 'treat-eat'; id: number; x: number; y: number };

export type OverlayAction = 'treat' | 'meow' | 'nap';

export interface CatDesktopAPI {
  isDesktop: boolean;
  getPrefs: () => Promise<DesktopPrefs>;
  getDisplayCount: () => Promise<number>;
  getDisplayBounds: (displayId: number) => Promise<DisplayBounds | null>;
  updatePrefs: (partial: Partial<DesktopPrefs>) => Promise<DesktopPrefs>;
  sendAction: (action: OverlayAction) => void;
  hideSettings: () => void;
  quitApp: () => void;
  onPrefsChanged: (cb: (prefs: DesktopPrefs) => void) => () => void;
  onDisplayBoundsChanged: (cb: (bounds: DisplayBounds) => void) => () => void;
  onDisplayCountChanged: (cb: (count: number) => void) => () => void;
  onGlobalInput: (cb: (payload: GlobalInputPayload) => void) => () => void;
  onOverlayAction: (cb: (action: OverlayAction) => void) => () => void;
}

declare global {
  interface Window {
    catDesktop?: CatDesktopAPI;
  }
}

