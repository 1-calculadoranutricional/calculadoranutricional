export interface DragContainerBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ProfileDragStepInput {
  pointerX: number;
  pointerY: number;
  rect: DragContainerBounds;
  scrollLeft: number;
  maxScrollLeft: number;
  isOverTrash: boolean;
}

export interface ProfileDragStepResult {
  nearEdge: boolean;
  scrollDirection: -1 | 0 | 1;
  edgeDirection: -1 | 0 | 1;
  inVerticalCorridor: boolean;
}

export const PROFILE_DRAG_ANIMATION_MS = 300;
export const PROFILE_SCROLL_INTERVAL_MS = 310;

const EDGE_SCROLL_ZONE_PX = 28;
const EDGE_BRIDGE_MARGIN_PX = 14;
const VERTICAL_TOP_PADDING_PX = 32;
const VERTICAL_BOTTOM_PADDING_PX = 20;

export function easeInOutQuad(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5 ? 2 * clamped * clamped : -1 + (4 - 2 * clamped) * clamped;
}

export function computeAnimatedScrollDelta(
  scrollDirection: -1 | 0 | 1,
  scrollLeft: number,
  maxScrollLeft: number,
  cardStepPx: number,
): number {
  if (scrollDirection === 0 || maxScrollLeft <= 0 || cardStepPx <= 0) return 0;
  const clampedScrollLeft = Math.max(0, Math.min(maxScrollLeft, scrollLeft));
  if (scrollDirection === 1) {
    return Math.min(cardStepPx, maxScrollLeft - clampedScrollLeft);
  }
  return -Math.min(cardStepPx, clampedScrollLeft);
}

export function computeProfileDragStep(input: ProfileDragStepInput): ProfileDragStepResult {
  const { pointerX, pointerY, rect, scrollLeft, maxScrollLeft, isOverTrash } = input;
  const clampedScrollLeft = Math.max(0, Math.min(maxScrollLeft, scrollLeft));

  if (isOverTrash) {
    return {
      nearEdge: false,
      scrollDirection: 0,
      edgeDirection: 0,
      inVerticalCorridor: false,
    };
  }

  const inVerticalCorridor =
    pointerY >= rect.top - VERTICAL_TOP_PADDING_PX &&
    pointerY <= rect.bottom + VERTICAL_BOTTOM_PADDING_PX;

  if (!inVerticalCorridor) {
    return {
      nearEdge: false,
      scrollDirection: 0,
      edgeDirection: 0,
      inVerticalCorridor: false,
    };
  }

  const nearLeftEdge = pointerX <= rect.left + EDGE_SCROLL_ZONE_PX;
  const nearRightEdge = pointerX >= rect.right - EDGE_SCROLL_ZONE_PX;
  const nearEdge = nearLeftEdge || nearRightEdge;

  let scrollDirection: -1 | 0 | 1 = 0;
  if (maxScrollLeft > 0) {
    if (nearRightEdge && clampedScrollLeft < maxScrollLeft) {
      scrollDirection = 1;
    } else if (nearLeftEdge && clampedScrollLeft > 0) {
      scrollDirection = -1;
    }
  }

  let edgeDirection: -1 | 0 | 1 = 0;
  if (pointerX >= rect.right - EDGE_BRIDGE_MARGIN_PX) {
    edgeDirection = 1;
  } else if (pointerX <= rect.left + EDGE_BRIDGE_MARGIN_PX) {
    edgeDirection = -1;
  }

  return {
    nearEdge,
    scrollDirection,
    edgeDirection,
    inVerticalCorridor: true,
  };
}
