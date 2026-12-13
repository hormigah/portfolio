'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import type { MediaData } from '@/lib/career';

type ImageItem = Extract<MediaData, { kind: 'image' }>;
type VideoItem = Extract<MediaData, { kind: 'video' }>;

const isImage = (item: MediaData): item is ImageItem => item.kind === 'image';
const isVideo = (item: MediaData): item is VideoItem => item.kind === 'video';

/**
 * Capturas y videos del proyecto. Las capturas horizontales (escritorio) y
 * verticales (móvil) van en cuadrículas distintas; cualquiera se amplía en un
 * visor modal que se recorre con las flechas y se cierra con Esc.
 * Los archivos ya vienen optimizados, por eso `unoptimized`.
 */
export function Gallery({ lang, items }: { lang: Locale; items: MediaData[] }) {
  const t = getDictionary(lang).project.gallery;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);

  const images = items.filter(isImage);
  const videos = items.filter(isVideo);
  const wide = images.filter((image) => image.width >= image.height);
  const tall = images.filter((image) => image.width < image.height);
  const current = images[index];

  const open = (image: ImageItem) => {
    setIndex(images.indexOf(image));
    dialogRef.current?.showModal();
  };
  const step = (delta: number) => setIndex((i) => (i + delta + images.length) % images.length);

  const thumbnail = (image: ImageItem) => (
    <figure key={image.src}>
      <button
        type="button"
        onClick={() => open(image)}
        aria-label={t.open(image.caption)}
        className="group block w-full overflow-hidden rounded-xl border border-rule bg-surface transition-colors hover:border-ink"
      >
        <Image
          src={image.thumb ?? image.src}
          width={image.width}
          height={image.height}
          alt=""
          unoptimized
          className="h-auto w-full transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
        />
      </button>
      <figcaption className="mt-2 font-mono text-xs text-muted">{image.caption}</figcaption>
    </figure>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        {videos.map((video) => (
          <figure key={video.src} className="sm:col-span-2">
            {/* Sin audio: `muted` evita pedir subtítulos y no se reproduce solo. */}
            <video
              controls
              muted
              playsInline
              preload="none"
              poster={video.poster}
              width={video.width}
              height={video.height}
              aria-label={video.alt}
              className="h-auto w-full rounded-xl border border-rule bg-surface"
            >
              <source src={video.src} type="video/webm" />
            </video>
            <figcaption className="mt-2 font-mono text-xs text-muted">{video.caption}</figcaption>
          </figure>
        ))}
        {wide.map(thumbnail)}
      </div>

      {tall.length > 0 && (
        <div className="grid grid-cols-3 gap-4 sm:gap-6 lg:w-3/4">{tall.map(thumbnail)}</div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={t.viewer}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
        }}
        className="m-auto h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 text-ink backdrop:bg-paper/95 backdrop:backdrop-blur-sm"
      >
        {current && (
          <div className="flex h-full flex-col px-4 py-4 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs text-muted" aria-live="polite">
                {t.count(index + 1, images.length)} · {current.caption}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="rounded-full border border-rule bg-paper px-4 py-1.5 font-mono text-xs transition-colors hover:border-ink"
              >
                {t.close} ✕
              </button>
            </div>

            <figure className="flex min-h-0 flex-1 items-center justify-center py-4">
              <Image
                key={current.src}
                src={current.src}
                width={current.width}
                height={current.height}
                alt={current.alt}
                unoptimized
                className="h-auto max-h-full w-auto max-w-full rounded-lg border border-rule object-contain"
              />
            </figure>

            {images.length > 1 && (
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={t.prev}
                  className="rounded-full border border-rule bg-paper px-5 py-2 font-mono text-sm transition-colors hover:border-ink"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={t.next}
                  className="rounded-full border border-rule bg-paper px-5 py-2 font-mono text-sm transition-colors hover:border-ink"
                >
                  →
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
