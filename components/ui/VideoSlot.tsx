import fs from "fs";
import path from "path";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { AutoVideo } from "@/components/ui/AutoVideo";
import { videoCopy } from "@/content/video";

// A screen recording or a talk from content/site-copy. Plays the file in public/ when it exists;
// until then it holds the place with the caption as its brief, like an image slot.
// With a vertical file, phones get the tall cut and wider screens the wide one (md breakpoint).
const exists = (src: string) => !src.startsWith("/") || fs.existsSync(path.join(process.cwd(), "public", src));
const posterFor = (src: string) => {
  const p = src.replace(/\.(mp4|webm|mov)$/i, ".jpg");
  return src.startsWith("/") && exists(p) ? p : undefined;
};

// Captions sit next to the video as a .vtt file with the same name. A video with speech must have one.
const captionsFor = (src: string) => {
  const p = src.replace(/\.(mp4|webm|mov)$/i, ".vtt");
  return src.startsWith("/") && exists(p) ? p : undefined;
};

// Silent videos (every stage video, for now) play on their own while on screen, muted and looping, like a
// moving illustration. A video with sound waits for the reader to press play.
function Player({ src, caption, tall, sound, className }: { src: string; caption: string; tall?: boolean; sound?: boolean; className?: string }) {
  const Tag = sound ? "video" : AutoVideo;
  return (
    <Tag
      src={src}
      poster={posterFor(src)}
      controls
      playsInline
      muted={!sound}
      loop={!sound}
      preload={sound ? "metadata" : "none"}
      className={`block w-full rounded-[2px] border border-rule bg-ink object-contain ${tall ? "aspect-[9/16] max-w-[420px]" : "aspect-video"} ${className ?? ""}`}
      aria-label={caption}
    >
      {captionsFor(src) && <track kind="captions" src={captionsFor(src)} srcLang="en" label="English" default={!!sound} />}
    </Tag>
  );
}

export function VideoSlot({ src, srcVertical, caption, sound, className = "" }: { src: string; srcVertical?: string; caption: string; sound?: boolean; className?: string }) {
  if (!exists(src)) return <ImageSlot brief={`Video: ${caption}`} ratio="standard" className={className} />;
  const tall = srcVertical && exists(srcVertical) ? srcVertical : null;
  return (
    <RevealBlock className={className}>
      <figure>
        {tall ? (
          <>
            <Player src={tall} caption={caption} tall sound={sound} className="md:hidden" />
            <Player src={src} caption={caption} sound={sound} className="hidden md:block" />
          </>
        ) : (
          <Player src={src} caption={caption} sound={sound} />
        )}
        <figcaption className="mt-3 max-w-[62ch] text-[14px] leading-relaxed text-ink-soft">
          {!sound && <span className="mr-2 font-medium text-ink">{videoCopy.silent}</span>}
          {caption}
        </figcaption>
      </figure>
    </RevealBlock>
  );
}
