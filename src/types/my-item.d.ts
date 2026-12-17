declare module "libgif";
declare class SuperGif {
  constructor({ gif: HTMLImageElement });
  load(data: () => void): void;
}

declare const H5Visitor: () => Promise<{
  visitorId: string;
  confidence: Confidence;
  components: Components;
  version: string;
}>;

interface Components {
  fonts: Fonts;
  domBlockers: DomBlockers;
  fontPreferences: FontPreferences;
  audio: Audio;
  screenFrame: ScreenFrame;
  osCpu: OsCpu;
  languages: Languages;
  colorDepth: Audio;
  deviceMemory: Audio;
  screenResolution: ScreenFrame;
  hardwareConcurrency: Audio;
  timezone: Timezone;
  sessionStorage: SessionStorage;
  localStorage: SessionStorage;
  indexedDB: SessionStorage;
  openDatabase: SessionStorage;
  cpuClass: OsCpu;
  platform: Timezone;
  plugins: DomBlockers;
  canvas: Canvas;
  touchSupport: TouchSupport;
  vendor: Timezone;
  vendorFlavors: Fonts;
  cookiesEnabled: SessionStorage;
  colorGamut: Timezone;
  invertedColors: OsCpu;
  forcedColors: SessionStorage;
  monochrome: Audio;
  contrast: Audio;
  reducedMotion: SessionStorage;
  hdr: SessionStorage;
  math: Math;
  videoCard: VideoCard;
  pdfViewerEnabled: SessionStorage;
  architecture: Audio;
}

interface VideoCard {
  value: Value5;
  duration: number;
}

interface Value5 {
  vendor: string;
  renderer: string;
}

interface Math {
  value: Value4;
  duration: number;
}

interface Value4 {
  acos: number;
  acosh: number;
  acoshPf: number;
  asin: number;
  asinh: number;
  asinhPf: number;
  atanh: number;
  atanhPf: number;
  atan: number;
  sin: number;
  sinh: number;
  sinhPf: number;
  cos: number;
  cosh: number;
  coshPf: number;
  tan: number;
  tanh: number;
  tanhPf: number;
  exp: number;
  expm1: number;
  expm1Pf: number;
  log1p: number;
  log1pPf: number;
  powPI: number;
}

interface TouchSupport {
  value: Value3;
  duration: number;
}

interface Value3 {
  maxTouchPoints: number;
  touchEvent: boolean;
  touchStart: boolean;
}

interface Canvas {
  value: Value2;
  duration: number;
}

interface Value2 {
  winding: boolean;
  geometry: string;
  text: string;
}

interface SessionStorage {
  value: boolean;
  duration: number;
}

interface Timezone {
  value: string;
  duration: number;
}

interface Languages {
  value: string[][];
  duration: number;
}

interface OsCpu {
  duration: number;
}

interface ScreenFrame {
  value: number[];
  duration: number;
}

interface Audio {
  value: number;
  duration: number;
}

interface FontPreferences {
  value: Value;
  duration: number;
}

interface Value {
  default: number;
  apple: number;
  serif: number;
  sans: number;
  mono: number;
  min: number;
  system: number;
}

interface DomBlockers {
  value: any[];
  duration: number;
}

interface Fonts {
  value: string[];
  duration: number;
}

interface Confidence {
  score: number;
  comment: string;
}
