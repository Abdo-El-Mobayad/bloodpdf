export type WasmSource =
  | Uint8Array
  | ArrayBuffer
  | ArrayBufferView
  | WebAssembly.Module
  | URL
  | Response
  | string;

export type PageSizeName = 'A4' | 'Letter' | 'Legal' | 'A3' | 'A5';

export interface CustomPageSize {
  width: number | string;
  height: number | string;
}

export type PageSizeOption = PageSizeName | CustomPageSize;

export interface MarginBox {
  top?: number | string;
  right?: number | string;
  bottom?: number | string;
  left?: number | string;
}

export type MarginOption = number | string | MarginBox;

export interface FontInput {
  family: string;
  weight?: number | 'normal' | 'regular' | 'bold' | string;
  style?: 'normal' | 'italic' | 'oblique' | boolean;
  /** Backwards-compatible boolean alias for `style: 'italic'` (used when `style` is omitted). */
  italic?: boolean;
  data: Uint8Array | ArrayBuffer | ArrayBufferView;
}

export interface RenderOptions {
  css?: string | string[];
  fonts?: FontInput[];
  pageSize?: PageSizeOption;
  landscape?: boolean;
  margin?: MarginOption;
}

export interface TopLevelRenderOptions extends RenderOptions {
  wasmSource?: WasmSource;
}

export interface RenderDetailedResult {
  pdf: Uint8Array;
  pageCount: number;
  renderMs: number;
  bytes: number;
  warnings: string[];
}

export const PAGE_SIZES: Readonly<{
  A4: Readonly<{ width: number; height: number }>;
  Letter: Readonly<{ width: number; height: number }>;
  Legal: Readonly<{ width: number; height: number }>;
  A3: Readonly<{ width: number; height: number }>;
  A5: Readonly<{ width: number; height: number }>;
}>;

export class BloodPdfError extends Error {
  code: number;
  warnings: string[];
  cause?: unknown;
  constructor(message: string, details?: { code?: number; warnings?: string[]; cause?: unknown });
}

export function parseLengthPt(value: number | string): number;
export function parseMargin(
  margin?: MarginOption | null
): { top: number; right: number; bottom: number; left: number };
export function resolvePageSize(
  pageSize?: PageSizeOption | null
): { width: number; height: number };

export class BloodPdfEngine {
  readonly abiVersion: number;
  readonly imports: WebAssembly.ModuleImportDescriptor[];
  readonly wasmBytesLength: number | null;

  registerFont(font: FontInput): number;
  clearFonts(): void;
  reset(): void;
  render(html: string, options?: RenderOptions): Uint8Array;
  renderDetailed(html: string, options?: RenderOptions): RenderDetailedResult;
  dispose(): void;
}

export function createEngine(wasmSource?: WasmSource): Promise<BloodPdfEngine>;
export function renderPdf(
  html: string,
  options?: TopLevelRenderOptions
): Promise<Uint8Array>;
export function renderPdfDetailed(
  html: string,
  options?: TopLevelRenderOptions
): Promise<RenderDetailedResult>;

declare const _default: {
  createEngine: typeof createEngine;
  renderPdf: typeof renderPdf;
  renderPdfDetailed: typeof renderPdfDetailed;
  BloodPdfEngine: typeof BloodPdfEngine;
  BloodPdfError: typeof BloodPdfError;
  PAGE_SIZES: typeof PAGE_SIZES;
  parseLengthPt: typeof parseLengthPt;
  parseMargin: typeof parseMargin;
  resolvePageSize: typeof resolvePageSize;
};

export default _default;
