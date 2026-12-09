// Pure calendar geometry for the schedule grid. Rendering and pointer
// handling live in the components; everything here is deterministic math
// over study blocks ({ dayIdx, start, end } in fractional hours) so drag,
// resize, and lane layout stay unit-testable without a DOM.

export const CALENDAR_START_HOUR = 8;
export const CALENDAR_END_HOUR = 19;
export const CALENDAR_DAY_COUNT = 5;
export const HOUR_HEIGHT_PX = 56;
export const TIME_SNAP_HOURS = 0.5;
export const MIN_BLOCK_HOURS = TIME_SNAP_HOURS;

const DEFAULTS = {
  startHour: CALENDAR_START_HOUR,
  endHour: CALENDAR_END_HOUR,
  dayCount: CALENDAR_DAY_COUNT,
  hourHeightPx: HOUR_HEIGHT_PX,
};

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function resolveBounds(options = {}) {
  const startHour = isFiniteNumber(options.startHour)
    ? options.startHour
    : DEFAULTS.startHour;
  const endHour = isFiniteNumber(options.endHour)
    ? options.endHour
    : DEFAULTS.endHour;
  const dayCount = isFiniteNumber(options.dayCount)
    ? options.dayCount
    : DEFAULTS.dayCount;
  const hourHeightPx =
    isFiniteNumber(options.hourHeightPx) && options.hourHeightPx > 0
      ? options.hourHeightPx
      : DEFAULTS.hourHeightPx;
  return {
    startHour,
    endHour: Math.max(startHour + MIN_BLOCK_HOURS, endHour),
    dayCount,
    hourHeightPx,
  };
}

/** Snap an hour value to the nearest half hour. */
export function snapHours(value) {
  if (!isFiniteNumber(value)) return CALENDAR_START_HOUR;
  return Math.round(value / TIME_SNAP_HOURS) * TIME_SNAP_HOURS;
}

/** Floor an hour value to the start of the half-hour bucket containing it. */
export function floorToSnapHours(value) {
  if (!isFiniteNumber(value)) return CALENDAR_START_HOUR;
  return Math.floor(value / TIME_SNAP_HOURS) * TIME_SNAP_HOURS;
}

export function clampDayIndex(dayIdx, options) {
  const { dayCount } = resolveBounds(options);
  if (!isFiniteNumber(dayIdx)) return 0;
  return Math.min(dayCount - 1, Math.max(0, Math.trunc(dayIdx)));
}

export function clampHour(value, options) {
  const { startHour, endHour } = resolveBounds(options);
  if (!isFiniteNumber(value)) return startHour;
  return Math.min(endHour, Math.max(startHour, value));
}

/**
 * Move a block to a new day/start, preserving its duration and keeping the
 * whole block inside the visible week and day. Returns a new block.
 */
export function moveBlock(block, target, options) {
  const { startHour, endHour } = resolveBounds(options);
  // Clamp to the visible window too: a legacy oversized block must not push
  // the start before the day begins.
  const duration = Math.min(
    endHour - startHour,
    Math.max(
      MIN_BLOCK_HOURS,
      snapHours((block?.end ?? startHour + 1) - (block?.start ?? startHour)),
    ),
  );
  const latestStart = endHour - duration;
  const start = Math.min(
    latestStart,
    Math.max(startHour, snapHours(target?.start ?? block?.start ?? startHour)),
  );
  return {
    ...block,
    dayIdx: clampDayIndex(target?.dayIdx ?? block?.dayIdx, options),
    start,
    end: start + duration,
  };
}

/**
 * Resize one edge of a block (`edge: 'start' | 'end'`) to an hour value,
 * keeping at least MIN_BLOCK_HOURS of duration inside the day.
 */
export function resizeBlock(block, edge, hours, options) {
  const { startHour, endHour } = resolveBounds(options);
  // Clamp the untouched edge first so an out-of-window legacy block cannot
  // be resized into an inverted range.
  const currentStart = clampHour(snapHours(block?.start ?? startHour), options);
  const currentEnd = Math.max(
    currentStart + MIN_BLOCK_HOURS,
    clampHour(snapHours(block?.end ?? startHour + 1), options),
  );
  const target = clampHour(snapHours(hours), options);

  if (edge === 'start') {
    const start = Math.max(startHour, Math.min(target, currentEnd - MIN_BLOCK_HOURS));
    return { ...block, start };
  }
  const end = Math.min(endHour, Math.max(target, currentStart + MIN_BLOCK_HOURS));
  return { ...block, end };
}

/** Normalize a dragged range so start < end with the minimum duration. */
export function normalizeRange(startHours, endHours, options) {
  const { endHour } = resolveBounds(options);
  const first = clampHour(floorToSnapHours(startHours), options);
  const second = clampHour(floorToSnapHours(endHours), options);
  // A range anchored in the last bucket starts at endHour - snap, never at
  // endHour itself (zero duration).
  const start = Math.min(Math.min(first, second), endHour - MIN_BLOCK_HOURS);
  const naturalEnd = Math.max(first, second) + TIME_SNAP_HOURS;
  return {
    start,
    end: resizeBlock({ start, end: naturalEnd }, 'end', naturalEnd, options)
      .end,
  };
}

/** Hour bucket at a pixel offset below the top of the day body. */
export function hourAtOffsetY(offsetY, options) {
  const { startHour, endHour, hourHeightPx } = resolveBounds(options);
  if (!isFiniteNumber(offsetY)) return startHour;
  const hour = floorToSnapHours(startHour + offsetY / hourHeightPx);
  return Math.min(endHour - TIME_SNAP_HOURS, Math.max(startHour, hour));
}

/**
 * Day index at a pixel offset from the inline-start edge of the days row.
 * In RTL the first day sits on the right, so offsets are mirrored.
 */
export function dayIndexAtOffsetX(offsetX, columnWidthPx, options = {}) {
  const { dayCount } = resolveBounds(options);
  if (
    !isFiniteNumber(offsetX) ||
    !isFiniteNumber(columnWidthPx) ||
    columnWidthPx <= 0
  )
    return 0;
  // RTL: day 0 is the rightmost column, so count columns from the physical
  // left edge and mirror the index. (Mirroring the offset then flooring
  // misplaces exact column boundaries by one.)
  const columnFromLeft = Math.floor(offsetX / columnWidthPx);
  const dayIdx = options.isRtl ? dayCount - 1 - columnFromLeft : columnFromLeft;
  return clampDayIndex(dayIdx, options);
}

export function blocksOverlap(first, second) {
  if (!first || !second || first.dayIdx !== second.dayIdx) return false;
  return first.start < second.end && second.start < first.end;
}

function isSameSlotPlacement(first, second) {
  return (
    first.dayIdx === second.dayIdx &&
    first.start === second.start &&
    first.end === second.end
  );
}

/**
 * Assign side-by-side lanes to overlapping blocks of a single day.
 * Returns a Map of block id -> { lane, laneCount } so the renderer can
 * shrink each block to its lane instead of stacking them exactly on top
 * of each other. Blocks that overlap nothing get laneCount 1 (full width).
 */
export function computeBlockLanes(blocks = []) {
  const lanes = new Map();
  const sorted = [...blocks]
    .filter((block) => block && block.id != null)
    .sort((a, b) => a.start - b.start || b.end - a.end);

  let cluster = [];
  let clusterEnd = -Infinity;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const laneEnds = [];
    const assignments = [];
    for (const block of cluster) {
      let lane = laneEnds.findIndex((laneEnd) => laneEnd <= block.start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(block.end);
      } else {
        laneEnds[lane] = block.end;
      }
      assignments.push({ id: block.id, lane });
    }
    for (const assignment of assignments) {
      lanes.set(assignment.id, {
        lane: assignment.lane,
        laneCount: laneEnds.length,
      });
    }
    cluster = [];
    clusterEnd = -Infinity;
  };

  for (const block of sorted) {
    if (cluster.length > 0 && block.start >= clusterEnd) flushCluster();
    cluster.push(block);
    clusterEnd = Math.max(clusterEnd, block.end);
  }
  flushCluster();
  return lanes;
}

/** Current time as a fractional hour when inside the visible day, else null. */
export function currentHourWithinCalendar(now = new Date(), options) {
  const { startHour, endHour } = resolveBounds(options);
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) return null;
  const hour = now.getHours() + now.getMinutes() / 60;
  return hour >= startHour && hour <= endHour ? hour : null;
}

export function hasSlotChanged(original, next) {
  if (!original || !next) return false;
  return !isSameSlotPlacement(original, next);
}
