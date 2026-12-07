/**
 * Geometría del git graph, en píxeles. Vive fuera de `graph.tsx` para que ese
 * archivo solo exporte componentes (Fast Refresh conserva así su estado).
 */
export const LANE_GAP = 14;
export const GRAPH_PAD = 11;
export const LANES = 6;
export const GRAPH_WIDTH = GRAPH_PAD * 2 + LANE_GAP * (LANES - 1);
/** Centro vertical del nodo: coincide con la primera línea del commit. */
export const NODE_Y = 24;
export const CURVE_HEIGHT = 26;

export const laneX = (lane: number) => GRAPH_PAD + lane * LANE_GAP;
export const laneColor = (lane: number) => `var(--lane-${lane})`;
