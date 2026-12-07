'use client';

import { useEffect, useRef } from 'react';
import { Ant } from '@/components/ant';
import { laneX } from './graph-geometry';

const ANT_W = 21;
const ANT_H = 28;

/**
 * Hormiga que camina por la rama main al ritmo del scroll. Se mueve con
 * transform directo sobre el DOM para no re-renderizar React en cada frame.
 */
export function ScrollAnt() {
  const ref = useRef<HTMLDivElement>(null);

  // Falso positivo de React Doctor: el setTimeout se crea dentro de `update` y la
  // limpieza lo cancela con clearTimeout(stopTimer), junto al frame, los listeners
  // y el observer.
  // react-doctor-disable-next-line react-doctor/effect-needs-cleanup
  useEffect(() => {
    const ant = ref.current;
    const track = ant?.parentElement;
    if (!ant || !track) return;

    let frame = 0;
    let lastY = -1;
    let stopTimer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const focus = window.innerHeight * 0.45;
      const progress = Math.min(1, Math.max(0, (focus - rect.top) / rect.height));
      const y = progress * Math.max(0, rect.height - ANT_H);

      if (lastY >= 0 && Math.abs(y - lastY) > 0.5) {
        // Mira hacia donde camina: abajo al bajar, arriba al subir.
        const svg = ant.firstElementChild as SVGElement | null;
        svg?.style.setProperty('transform', y > lastY ? 'rotate(180deg)' : 'rotate(0deg)');
        svg?.setAttribute('data-moving', 'true');
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => svg?.setAttribute('data-moving', 'false'), 160);
      }

      lastY = y;
      ant.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(track);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(stopTimer);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute top-0 z-10 text-ink"
      style={{ left: laneX(0) - ANT_W / 2, width: ANT_W, height: ANT_H }}
    >
      <Ant
        className="size-full drop-shadow-[0_0_3px_var(--paper)] transition-transform duration-200"
        rotate={180}
      />
    </div>
  );
}
