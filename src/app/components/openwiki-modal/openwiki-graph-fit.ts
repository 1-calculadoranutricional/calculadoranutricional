export interface GraphNodeBoundsInput {
  x: number;
  y: number;
  radius: number;
}

export interface GraphFitViewResult {
  zoom: number;
  panX: number;
  panY: number;
}

export const MIN_GRAPH_ZOOM = 0.22;
export const MAX_GRAPH_ZOOM = 3.5;

export function roundGraphCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

export function clampGraphZoom(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(MIN_GRAPH_ZOOM, Math.min(MAX_GRAPH_ZOOM, Math.round(value * 1000) / 1000));
}

/**
 * Computes a zoom and pan transform that centers the node bounding box inside
 * an SVG viewBox centered at (0, 0) (`viewBox="-w/2 -h/2 w h"`), leaving
 * symmetric side padding and extra bottom clearance for node labels.
 */
export function computeGraphFitView(
  nodes: readonly GraphNodeBoundsInput[],
  stageWidth: number,
  stageHeight: number,
  maxAutoZoom = 1,
): GraphFitViewResult {
  if (nodes.length === 0 || !Number.isFinite(stageWidth) || !Number.isFinite(stageHeight) || stageWidth <= 0 || stageHeight <= 0) {
    return { zoom: 1, panX: 0, panY: 0 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of nodes) {
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) continue;
    const r = Number.isFinite(node.radius) ? Math.max(0, node.radius) : 0;
    if (node.x - r < minX) minX = node.x - r;
    if (node.x + r > maxX) maxX = node.x + r;
    if (node.y - r < minY) minY = node.y - r;
    if (node.y + r > maxY) maxY = node.y + r;
  }

  if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
    return { zoom: 1, panX: 0, panY: 0 };
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const worldW = Math.max(80, maxX - minX + 28);
  const worldH = Math.max(80, maxY - minY + 28);

  const padX = Math.min(68, Math.max(40, stageWidth * 0.115));
  const padTop = Math.min(44, Math.max(22, stageHeight * 0.065));
  const padBottom = Math.min(58, Math.max(30, stageHeight * 0.1));

  const availW = Math.max(60, stageWidth - padX * 2);
  const availH = Math.max(60, stageHeight - padTop - padBottom);

  const zoomCap = clampGraphZoom(Math.max(MIN_GRAPH_ZOOM, maxAutoZoom));
  const zoom = clampGraphZoom(Math.min(availW / worldW, availH / worldH, zoomCap));

  const targetViewBoxCenterY = (padTop - padBottom) / 2;
  return {
    zoom,
    panX: roundGraphCoord(-cx * zoom),
    panY: roundGraphCoord(targetViewBoxCenterY - cy * zoom),
  };
}
