import { describe, expect, test } from 'bun:test';
import {
  blocksOverlap,
  computeBlockLanes,
  currentHourWithinCalendar,
  dayIndexAtOffsetX,
  hasSlotChanged,
  hourAtOffsetY,
  moveBlock,
  normalizeRange,
  resizeBlock,
  snapHours,
} from './calendar-layout';

const sampleBlock = { id: 'a', dayIdx: 1, start: 10, end: 11.5 };

describe('calendar-layout snapping and clamping', () => {
  test('snaps to the nearest half hour and tolerates invalid input', () => {
    expect(snapHours(10.24)).toBe(10);
    expect(snapHours(10.26)).toBe(10.5);
    expect(snapHours(undefined)).toBe(8);
  });

  test('maps a pixel offset to the half-hour bucket under the pointer', () => {
    // 56px per hour, day starts at 08:00.
    expect(hourAtOffsetY(0)).toBe(8);
    expect(hourAtOffsetY(27)).toBe(8);
    expect(hourAtOffsetY(28)).toBe(8.5);
    expect(hourAtOffsetY(56)).toBe(9);
    expect(hourAtOffsetY(-40)).toBe(8);
    expect(hourAtOffsetY(56 * 40)).toBe(18.5);
  });

  test('maps pixel offsets to days, mirrored in RTL', () => {
    expect(dayIndexAtOffsetX(0, 120)).toBe(0);
    expect(dayIndexAtOffsetX(119, 120)).toBe(0);
    expect(dayIndexAtOffsetX(120, 120)).toBe(1);
    expect(dayIndexAtOffsetX(9999, 120)).toBe(4);
    expect(dayIndexAtOffsetX(0, 120, { isRtl: true })).toBe(4);
    expect(dayIndexAtOffsetX(599, 120, { isRtl: true })).toBe(0);
    // Exact column boundaries map to the column physically under the pointer.
    expect(dayIndexAtOffsetX(120, 120, { isRtl: true })).toBe(3);
    expect(dayIndexAtOffsetX(480, 120, { isRtl: true })).toBe(0);
    expect(dayIndexAtOffsetX(100, 0)).toBe(0);
  });
});

describe('calendar-layout move and resize', () => {
  test('moves a block preserving duration', () => {
    expect(moveBlock(sampleBlock, { dayIdx: 3, start: 13 })).toMatchObject({
      dayIdx: 3,
      start: 13,
      end: 14.5,
    });
  });

  test('clamps moves inside the week and the visible day', () => {
    expect(moveBlock(sampleBlock, { dayIdx: 9, start: 18.5 })).toMatchObject({
      dayIdx: 4,
      start: 17.5,
      end: 19,
    });
    expect(moveBlock(sampleBlock, { dayIdx: -3, start: 6 })).toMatchObject({
      dayIdx: 0,
      start: 8,
      end: 9.5,
    });
  });

  test('resizes the end edge with a minimum duration', () => {
    expect(resizeBlock(sampleBlock, 'end', 12)).toMatchObject({
      start: 10,
      end: 12,
    });
    expect(resizeBlock(sampleBlock, 'end', 10)).toMatchObject({ end: 10.5 });
    expect(resizeBlock(sampleBlock, 'end', 99)).toMatchObject({ end: 19 });
  });

  test('resizes the start edge with a minimum duration', () => {
    expect(resizeBlock(sampleBlock, 'start', 9)).toMatchObject({
      start: 9,
      end: 11.5,
    });
    expect(resizeBlock(sampleBlock, 'start', 11.5)).toMatchObject({
      start: 11,
    });
    expect(resizeBlock(sampleBlock, 'start', 1)).toMatchObject({ start: 8 });
  });

  test('normalizes a dragged creation range in either direction', () => {
    expect(normalizeRange(10, 12)).toEqual({ start: 10, end: 12.5 });
    expect(normalizeRange(12, 10)).toEqual({ start: 10, end: 12.5 });
    expect(normalizeRange(10.4, 10.4)).toEqual({ start: 10, end: 10.5 });
    expect(normalizeRange(19, 19)).toEqual({ start: 18.5, end: 19 });
  });

  test('clamps an oversized legacy block into the visible window on move', () => {
    const huge = { id: 'h', dayIdx: 2, start: 2, end: 30 };
    expect(moveBlock(huge, { dayIdx: 2, start: 12 })).toMatchObject({ start: 8, end: 19 });
  });

  test('detects placement changes for commit/undo decisions', () => {
    expect(hasSlotChanged(sampleBlock, { ...sampleBlock })).toBe(false);
    expect(hasSlotChanged(sampleBlock, { ...sampleBlock, start: 10.5 })).toBe(
      true,
    );
  });
});

describe('calendar-layout lanes and now-line', () => {
  test('detects overlaps only within the same day', () => {
    expect(
      blocksOverlap(sampleBlock, { ...sampleBlock, id: 'b', start: 11 }),
    ).toBe(true);
    expect(
      blocksOverlap(sampleBlock, { ...sampleBlock, id: 'b', dayIdx: 2 }),
    ).toBe(false);
    expect(
      blocksOverlap(sampleBlock, { ...sampleBlock, id: 'b', start: 11.5 }),
    ).toBe(false);
  });

  test('gives non-overlapping blocks the full width', () => {
    const lanes = computeBlockLanes([
      sampleBlock,
      { ...sampleBlock, id: 'b', start: 13, end: 14 },
    ]);
    expect(lanes.get('a')).toEqual({ lane: 0, laneCount: 1 });
    expect(lanes.get('b')).toEqual({ lane: 0, laneCount: 1 });
  });

  test('places overlapping blocks side by side and reuses freed lanes', () => {
    const lanes = computeBlockLanes([
      { id: 'a', start: 9, end: 12 },
      { id: 'b', start: 10, end: 11 },
      { id: 'c', start: 11, end: 13 },
    ]);
    expect(lanes.get('a').laneCount).toBe(2);
    expect(lanes.get('b').lane).not.toBe(lanes.get('a').lane);
    expect(lanes.get('c').lane).toBe(lanes.get('b').lane);
  });

  test('returns the current hour only inside the visible day', () => {
    expect(currentHourWithinCalendar(new Date(2026, 11, 8, 10, 30))).toBe(10.5);
    expect(currentHourWithinCalendar(new Date(2026, 11, 8, 7, 0))).toBeNull();
    expect(currentHourWithinCalendar(new Date(2026, 11, 8, 20, 0))).toBeNull();
  });
});
