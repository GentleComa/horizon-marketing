import { useEffect, useMemo, useState } from "react";
import type { ImgHTMLAttributes } from "react";
import {
  getEmbeddableImageCandidates,
  getFeaturedImagePosition,
} from "@/lib/imageUrl";

type SmartImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "onError"
> & {
  src: string;
};

export default function SmartImage({ src, ...props }: SmartImageProps) {
  const candidates = useMemo(() => getEmbeddableImageCandidates(src), [src]);
  const featuredImagePosition = useMemo(
    () => getFeaturedImagePosition(src),
    [src]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [src]);

  const currentSrc = candidates[candidateIndex] ?? src;
  const hasNextCandidate = candidateIndex < candidates.length - 1;

  return (
    <img
      {...props}
      src={currentSrc}
      style={{
        ...(props.style ?? {}),
        objectPosition: `${featuredImagePosition.x}% ${featuredImagePosition.y}%`,
      }}
      referrerPolicy={props.referrerPolicy ?? "no-referrer"}
      onError={() => {
        if (hasNextCandidate) {
          setCandidateIndex(i => i + 1);
        }
      }}
    />
  );
}
