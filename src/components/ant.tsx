type AntProps = {
  className?: string;
  /** Mueve las patas (se desactiva con prefers-reduced-motion). */
  moving?: boolean;
  /** Grados de rotación. La hormiga dibujada mira hacia arriba. */
  rotate?: number;
  title?: string;
};

/** Hormiga vista desde arriba. Usa currentColor. */
export function Ant({ className, moving = false, rotate = 0, title }: AntProps) {
  return (
    <svg
      viewBox="0 0 24 32"
      className={`ant ${className ?? ''}`}
      data-moving={moving}
      style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 4.5 8 1M13 4.5 16 1" />
        <g className="ant-legs-a">
          <path d="M10.5 11 6.5 8.5 5 5.5" />
          <path d="M13.5 13 18.5 13 20.5 15.5" />
          <path d="M10.5 15 6.5 18 5 22" />
        </g>
        <g className="ant-legs-b">
          <path d="M13.5 11 17.5 8.5 19 5.5" />
          <path d="M10.5 13 5.5 13 3.5 15.5" />
          <path d="M13.5 15 17.5 18 19 22" />
        </g>
      </g>
      <g fill="currentColor">
        <ellipse cx="12" cy="7" rx="2.8" ry="2.8" />
        <ellipse cx="12" cy="13" rx="2" ry="3.2" />
        <ellipse cx="12" cy="23" rx="4" ry="6" />
      </g>
    </svg>
  );
}
