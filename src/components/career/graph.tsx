import type { Anchor, Graph } from '@/lib/career';

/** Geometría del git graph, en píxeles. */
export const LANE_GAP = 14;
export const GRAPH_PAD = 11;
export const LANES = 6;
export const GRAPH_WIDTH = GRAPH_PAD * 2 + LANE_GAP * (LANES - 1);
/** Centro vertical del nodo: coincide con la primera línea del commit. */
export const NODE_Y = 24;
export const CURVE_HEIGHT = 26;

export const laneX = (lane: number) => GRAPH_PAD + lane * LANE_GAP;
export const laneColor = (lane: number) => `var(--lane-${lane})`;

const anchorY = (anchor: Anchor): number | string => {
  switch (anchor) {
    case 'top':
      return 0;
    case 'node':
      return NODE_Y;
    case 'curve':
      return NODE_Y + CURVE_HEIGHT;
    case 'bottom':
      return '100%';
  }
};

export type NodeShape = 'head' | 'branch' | 'commit' | 'merge' | 'tag';

type Props = {
  graph: Graph;
  shape: NodeShape;
  highlighted: boolean;
};

/**
 * El tramo del git graph que corresponde a una fila. Las líneas verticales
 * usan alturas en porcentaje, así el dibujo se adapta al alto de cada commit.
 */
export function GraphCell({ graph, shape, highlighted }: Props) {
  const x = laneX(graph.node);
  const color = laneColor(graph.node);
  const { curve } = graph;

  return (
    <svg
      aria-hidden
      // 1px de más arriba y abajo para que los tramos de filas vecinas se toquen sin huecos.
      className="pointer-events-none absolute -top-px -bottom-px left-0 h-[calc(100%+2px)] overflow-visible"
      width={GRAPH_WIDTH}
    >
      {graph.segments.map((s, i) => (
        <line
          key={i}
          x1={laneX(s.lane)}
          x2={laneX(s.lane)}
          y1={anchorY(s.from)}
          y2={anchorY(s.to)}
          stroke={laneColor(s.lane)}
          strokeWidth={2}
        />
      ))}

      {curve && (
        <path
          d={(() => {
            const x1 = laneX(curve.fromLane);
            const x2 = laneX(curve.toLane);
            const y1 = NODE_Y;
            const y2 = NODE_Y + CURVE_HEIGHT;
            return `M ${x1} ${y1} C ${x1} ${y1 + CURVE_HEIGHT * 0.75}, ${x2} ${y2 - CURVE_HEIGHT * 0.75}, ${x2} ${y2}`;
          })()}
          fill="none"
          stroke={laneColor(curve.colorLane)}
          strokeWidth={2}
        />
      )}

      {highlighted && <circle cx={x} cy={NODE_Y} r={11} fill={color} opacity={0.18} />}

      {shape === 'head' && (
        <>
          <circle
            cx={x}
            cy={NODE_Y}
            r={8}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            strokeDasharray="2 3"
          />
          <circle cx={x} cy={NODE_Y} r={4} fill={color} />
        </>
      )}
      {shape === 'branch' && (
        <circle cx={x} cy={NODE_Y} r={6} fill={color} stroke="var(--paper)" strokeWidth={2.5} />
      )}
      {shape === 'commit' && (
        <circle cx={x} cy={NODE_Y} r={4.5} fill="var(--paper)" stroke={color} strokeWidth={2} />
      )}
      {shape === 'merge' && (
        <circle cx={x} cy={NODE_Y} r={3.5} fill={color} stroke="var(--paper)" strokeWidth={2} />
      )}
      {shape === 'tag' && (
        <rect
          x={x - 5}
          y={NODE_Y - 5}
          width={10}
          height={10}
          transform={`rotate(45 ${x} ${NODE_Y})`}
          fill="var(--paper)"
          stroke={color}
          strokeWidth={2}
        />
      )}
    </svg>
  );
}
