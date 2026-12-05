export type AgeRating = "4+" | "9+" | "12+";
export type Orientation = "portrait" | "landscape" | "any";
export type GameEngine = "threejs" | "canvas2d" | "webgl" | "babylonjs" | "phaser" | "pixijs" | "playcanvas" | "godot" | "web";
export type ModTier = "none" | "data-only" | "cosmetic" | "full-gameplay";
export type ModLicensePreset =
  | "open-attribution"
  | "open-commercial"
  | "share-alike"
  | "modifications-only"
  | "parlor-closed"
  | "custom";

export interface AlamRSaveResult {
  ok: boolean;
  data?: unknown;
  version?: number;
  local?: boolean;
  error?: string;
}

export interface AlamREntitlementResult {
  ok: boolean;
  active?: boolean;
  status?: string;
  sku?: string;
  local?: boolean;
  error?: string;
}

export interface AlamRCheckoutResult {
  ok: boolean;
  mode?: "test" | "live";
  url?: string;
  sku?: string;
  local?: boolean;
  error?: string;
}

export interface GameTunableSpec {
  type: "number" | "boolean" | "color" | "string";
  min?: number;
  max?: number;
  default: unknown;
  description?: string;
}

export interface GameModsContract {
  enabled: boolean;
  tier?: ModTier;
  offlineModding?: boolean;
  allowedCapabilities?: string[];
  allowedPrimitives?: string[];
  maxEntities?: number;
  attributionRequired?: boolean;
  defaultModLicense?: ModLicensePreset;
  hooks: string[];
  replaceable: string[];
  engine?: GameEngine;
  registries?: string[];
  shaderTargets?: string[];
  tunables?: Record<string, GameTunableSpec>;
  events?: string[];
  actions?: string[];
}

export interface GameManifest {
  alamr: 1;
  id: string;
  title: string;
  version: string;
  summary: string;
  description: string;
  creatorName: string;
  aiTool?: string;
  genre: string;
  ageRating: AgeRating;
  orientation: Orientation;
  touch: boolean;
  keyboard?: boolean;
  gamepad?: boolean;
  offline: boolean;
  payments: false;
  allowOrigins?: string[];
  dataStoreId: string;
  tags?: string[];
  tipUrl?: string;
  capsuleColor?: string;
  sdk?: Array<"saves" | "achievements" | "mods" | "entitlements">;
  mods?: GameModsContract;
  achievements?: Array<{ slug: string; title: string; description: string }>;
  screenshots?: Array<{ caption: string }>;
  crossOriginIsolation?: boolean;
}

export interface AlamRSDK {
  version: 1;
  ready(): Promise<void>;
  saves: {
    load(slot: string): Promise<unknown>;
    loadWithMeta(slot: string): Promise<AlamRSaveResult>;
    store(slot: string, data: unknown): Promise<AlamRSaveResult>;
  };
  achievements: {
    unlock(slug: string): Promise<AlamRSaveResult>;
    list(): string[];
  };
  entitlements: {
    check(sku?: string): Promise<AlamREntitlementResult>;
  };
  store: {
    checkout(sku?: string): Promise<AlamRCheckoutResult>;
  };
  on(
    event: "pause" | "resume" | "save-request" | "script-op" | "hook-result" | "mod-status" | "quarantine",
    handler: (message?: unknown) => void,
  ): void;
  mods: {
    defineHook<T>(name: string, fn: (payload: T) => T): (payload: T) => T;
    callHook<T>(name: string, payload: T): T;
    emitEvent?(name: string, data?: Record<string, unknown>): void;
    invokeHook?<T extends Record<string, unknown>>(name: string, payload: T): Promise<T>;
  };
}

declare global {
  interface Window {
    AlamR: AlamRSDK;
  }
}
