import React from 'react';
import { formatHour } from '@/shared/utils/dates';
import { CALENDAR_START_HOUR, HOUR_HEIGHT_PX } from '../utils/calendar-layout';

const RESIZE_EDGES = [
  {
    edge: 'start',
    className: 'cal-event-edge cal-event-edge-top',
  },
  {
    edge: 'end',
    className: 'cal-event-edge cal-event-edge-bottom',
  },
];

/**
 * One study block on the calendar.
 *
 * Pointer interaction is owned by ScheduleView (it needs the grid geometry);
 * this component only renders the block, its drag grip, and its resize edges,
 * and forwards intents: `onPointerDownBlock(event, block, mode, fromGrip)`
 * where mode is 'move' | 'start' | 'end'.
 */
export default function StudyBlock({
  block,
  lane,
  laneCount,
  isDragging,
  dragHint,
  resizeStartLabel,
  resizeEndLabel,
  moveLabel,
  onPointerDownBlock,
  onBlockActivate,
  onBlockKeyDown,
}) {
  const top = (block.start - CALENDAR_START_HOUR) * HOUR_HEIGHT_PX;
  const height = Math.max(26, (block.end - block.start) * HOUR_HEIGHT_PX - 2);
  const laneStyle =
    laneCount > 1
      ? {
          insetInlineStart: `calc(${(lane / laneCount) * 100}% + 3px)`,
          insetInlineEnd: `calc(${((laneCount - lane - 1) / laneCount) * 100}% + 4px)`,
        }
      : undefined;
  const edgeLabels = { start: resizeStartLabel, end: resizeEndLabel };

  return (
    <div
      role="button"
      tabIndex={0}
      data-block-id={block.id}
      className={`cal-event ev-${block.color}${isDragging ? ' is-dragging' : ''}`}
      style={{ top: `${top}px`, height: `${height}px`, ...laneStyle }}
      title={dragHint}
      aria-label={`${block.title}, ${formatHour(block.start)} – ${formatHour(block.end)}`}
      onPointerDown={(event) => onPointerDownBlock(event, block, 'move', false)}
      onClick={(event) => {
        event.stopPropagation();
        onBlockActivate(block);
      }}
      onKeyDown={(event) => onBlockKeyDown(event, block)}
    >
      <span className="cal-event-bar" aria-hidden="true" />
      {RESIZE_EDGES.map(({ edge, className }) => (
        /* Pointer-only resize handle: no button role (it lives inside the
           block's own button; keyboard resize is Alt+Arrow on the block). */
        <span
          key={edge}
          className={className}
          title={edgeLabels[edge]}
          data-resize-edge={edge}
          onPointerDown={(event) =>
            onPointerDownBlock(event, block, edge, false)
          }
          onClick={(event) => {
            event.stopPropagation();
            onBlockActivate(block);
          }}
        >
          <i className="cal-event-edge-pill" aria-hidden="true" />
        </span>
      ))}
      <span
        className="cal-event-grip"
        title={moveLabel}
        aria-hidden="true"
        onPointerDown={(event) =>
          onPointerDownBlock(event, block, 'move', true)
        }
        onClick={(event) => {
          event.stopPropagation();
          onBlockActivate(block);
        }}
      >
        <i className="cal-event-grip-dots" aria-hidden="true" />
      </span>
      <span className="cal-event-text block min-w-0">
        <span className="block font-heading truncate text-[11.5px]">
          {block.title}
        </span>
        <bdi className="mono-num block whitespace-nowrap overflow-hidden text-[10px] opacity-80">
          {formatHour(block.start)} – {formatHour(block.end)}
        </bdi>
      </span>
    </div>
  );
}
