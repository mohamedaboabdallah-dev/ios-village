import type { ImgHTMLAttributes } from "react";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height"> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Cover the positioned parent (the parent needs `relative` or `absolute`). */
  fill?: boolean;
  /** Above-the-fold image: load immediately, at high priority. */
  priority?: boolean;
  /** Kept so call sites read the same; the photos are already exported at web quality. */
  quality?: number;
};

/**
 * A plain <img> with sensible loading defaults. Photos in public/media are pre-sized and
 * pre-compressed by scripts/build-media.py and scripts/build-intro.py.
 */
export default function Image({ fill, priority, quality, className = "", loading, style, ...rest }: Props) {
  void quality;
  return (
    <img
      {...rest}
      loading={priority ? "eager" : (loading ?? "lazy")}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      draggable={false}
      className={fill ? `absolute inset-0 h-full w-full ${className}` : className}
      style={style}
    />
  );
}
