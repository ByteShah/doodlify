import type { ResolvedSnapshot } from "./types.ts";

/** The result of createAvatar(). Defers serialization so you only pay for what you use. */
export class Avatar {
  constructor(
    private readonly svg: string,
    private readonly snapshot: ResolvedSnapshot,
  ) {}

  /** The SVG markup. */
  toString(): string {
    return this.svg;
  }

  /** A `data:image/svg+xml,...` URI suitable for an <img src> or CSS url(). */
  toDataUri(): string {
    return "data:image/svg+xml," + encodeURIComponent(this.svg);
  }

  /** SVG plus the resolved choices (variants + colors) — serializable, persistable. */
  toJson(): { svg: string } & ResolvedSnapshot {
    return { svg: this.svg, ...this.snapshot };
  }
}
