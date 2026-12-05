import type { ModLicensePreset } from "./nsi-game-sdk";

export type Vec3 = [number, number, number];

export interface Material {
  color?: Vec3;
  roughness?: number;
  metalness?: number;
  emissive?: Vec3;
  opacity?: number;
  wireframe?: boolean;
  flatShading?: boolean;
  pattern?: "checker" | "stripes" | "grid" | "dots" | "noise";
  patternColor?: Vec3;
}

export interface Transform {
  position?: Vec3;
  rotation?: Vec3;
  scale?: Vec3 | number;
}

export interface Physics {
  mass?: number;
  trigger?: boolean;
}

export interface PrimitiveOptions {
  parent?: string;
  material?: Material;
  transform?: Transform;
  physics?: Physics;
  size?: Vec3 | [number, number] | number;
}

export interface LatheOptions extends PrimitiveOptions {
  points: [number, number][];
  segments?: number;
}

export interface TubeOptions extends PrimitiveOptions {
  points: Vec3[];
  radius: number;
  closed?: boolean;
}

export interface PolyOptions extends PrimitiveOptions {
  positions: number[];
  indices: number[];
}

export interface ExtrudeOptions extends PrimitiveOptions {
  shape: [number, number][];
  thickness: number;
}

export interface HeightfieldOptions extends PrimitiveOptions {
  width: number;
  depth: number;
  heights: number[];
}

export interface ZoneOptions {
  position: Vec3;
  size: Vec3;
  trigger?: boolean;
}

export interface Tone {
  wave: "sine" | "square" | "triangle" | "sawtooth";
  freq: number;
  gain: number;
  duration: number;
  attack?: number;
  release?: number;
}

export interface StartInfo {
  mapId: string;
}

export interface PlayerInfo {
  id: string;
}

export interface InteractInfo {
  player: string;
  target: string;
}

export interface VfxOptions {
  kind: "burst" | "stream" | "ring" | "aura" | "trail";
  position: Vec3;
  count: number;
  color?: Vec3;
  size?: number;
  spread?: number;
  speed?: number;
  gravity?: number;
  lifetime?: number;
  loop?: boolean;
  additive?: boolean;
}

export interface SpriteOptions {
  asset?: string;
  position: Vec3;
  scale?: number;
  billboard?: boolean;
  tint?: Vec3;
  emissive?: Vec3;
  frame?: number;
  frames?: number;
}

export interface ModLicensePermissions {
  attributionRequired: true;
  allowRedistribution: boolean;
  allowModification: boolean;
  allowAssetReuse: boolean;
  allowCommercialUse: boolean;
  allowConversion: boolean;
  shareAlike: boolean;
}

export interface ModLicense {
  preset: ModLicensePreset;
  permissions: ModLicensePermissions;
  notes?: string;
}

export interface ModAttribution {
  gameId: string;
  gameTitle: string;
  gameCreator: string;
  modAuthor: string;
  basedOn?: string;
}

export interface ModManifestV4 {
  modApi: 4;
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  game: string;
  gameVersions: string;
  script: string;
  capabilities?: string[];
  tags?: string[];
  changelog?: string;
  assets?: Record<string, string>;
  license: ModLicense;
  attribution: ModAttribution;
}

export interface ModApi4Runtime {
  onStart(handler: (info: StartInfo) => void): void;
  onTick(handler: (dt: number) => void): void;
  onPlayerJoin(handler: (player: PlayerInfo) => void): void;
  onInteract(handler: (info: InteractInfo) => void): void;
  onTimer(handler: (id: string) => void): void;
  onButton(handler: (id: string) => void): void;
  onGameEvent(handler: (event: { name: string; data: Record<string, unknown> }) => void): void;
  onHook<T extends Record<string, unknown> = Record<string, unknown>>(
    hookName: string,
    handler: (payload: T) => T | void,
  ): void;
  register(category: string, id: string, spec: Record<string, unknown>): boolean;
  spawn: {
    box(options?: PrimitiveOptions): string;
    sphere(options?: PrimitiveOptions): string;
    cylinder(options?: PrimitiveOptions): string;
    plane(options?: PrimitiveOptions): string;
    cone(options?: PrimitiveOptions): string;
    torus(options?: PrimitiveOptions): string;
    capsule(options?: PrimitiveOptions): string;
    ring(options?: PrimitiveOptions): string;
    group(options?: Pick<PrimitiveOptions, "parent" | "transform">): string;
    extrude(options: ExtrudeOptions): string;
    heightfield(options: HeightfieldOptions): string;
    lathe(options: LatheOptions): string;
    tube(options: TubeOptions): string;
    poly(options: PolyOptions): string;
  };
  light(options: {
    kind?: "point" | "spot" | "directional";
    color?: Vec3;
    intensity?: number;
    position?: Vec3;
    target?: Vec3;
    distance?: number;
  }): string;
  particles(options: {
    position: Vec3;
    count: number;
    color?: Vec3;
    speed?: number;
    spread?: number;
    size?: number;
    lifetime?: number;
  }): string;
  vfx: {
    emitter(options: VfxOptions): string;
  };
  sprite: {
    spawn(options: SpriteOptions): string;
    despawn(id: string): void;
  };
  shader: {
    set(target: string, param: string, value: number | boolean | string | Vec3): boolean;
  };
  tune(key: string, value: number | boolean | string | Vec3): boolean;
  action(name: string, params?: Record<string, number | boolean | string | Vec3>): boolean;
  draw2d: {
    rect(options: { x: number; y: number; w: number; h: number; color?: Vec3; alpha?: number }): string;
    circle(options: { x: number; y: number; r: number; color?: Vec3; alpha?: number }): string;
    line(options: { x1: number; y1: number; x2: number; y2: number; width?: number; color?: Vec3; alpha?: number }): string;
    polygon(options: { points: [number, number][]; color?: Vec3; alpha?: number }): string;
    text(options: { x: number; y: number; text: string; size?: number; color?: Vec3; alpha?: number }): string;
  };
  move(id: string, to: Transform, seconds: number, easing?: "linear" | "easeOutCubic" | "easeInOut"): void;
  despawn(id: string): void;
  zone(options: ZoneOptions): string;
  ui: {
    text(options: { id: string; text: string }): void;
    button(options: { id: string; text: string }): void;
    counter(options: { id: string; label: string; value: number }): void;
    bar(options: { id: string; label: string; value: number; max?: number; color?: Vec3 }): void;
    toast(options: { id: string; text: string; duration?: number }): void;
  };
  audio: {
    tone(options: Tone): void;
    synth(options: Tone): void;
  };
  score: {
    get(): number;
    set(value: number): void;
    add(delta: number): void;
  };
  teams: {
    set(id: string, score: number): void;
    get(id: string): number;
  };
  round: {
    set(name: string): void;
    get(): string;
  };
  kv: {
    get(key: string): string | null;
    set(key: string, value: string): void;
  };
  timer: {
    after(id: string, seconds: number): void;
  };
}

declare global {
  const alamr: ModApi4Runtime;
}
