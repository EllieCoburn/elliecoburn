import Image from "next/image";
import type { Photo as P } from "@/lib/photos";

type Props = {
  photo: P;
  sizes: string;
  className?: string;
  caption?: React.ReactNode;
  priority?: boolean;
  /** Force a crop, e.g. "4 / 5". Otherwise the photograph's own proportions. */
  ratio?: string;
  style?: React.CSSProperties;
};

export function Photo({ photo, sizes, className, caption, priority, ratio, style }: Props) {
  return (
    <figure className={["photo", className].filter(Boolean).join(" ")} style={style}>
      <div style={{ aspectRatio: ratio ?? `${photo.w} / ${photo.h}`, background: photo.color, overflow: "hidden" }}>
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.w}
          height={photo.h}
          sizes={sizes}
          priority={priority}
          quality={78}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
