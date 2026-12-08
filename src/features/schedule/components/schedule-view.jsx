import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatHour, getWeekDays } from '@/shared/utils/dates';
import { translateTerm } from '@/shared/utils/helpers';
import StudyBlock from './study-block';
import {
  CALENDAR_DAY_COUNT,
  CALENDAR_END_HOUR,
  CALENDAR_START_HOUR,
  HOUR_HEIGHT_PX,
  TIME_SNAP_HOURS,
  computeBlockLanes,
  currentHourWithinCalendar,
  dayIndexAtOffsetX,
  hasSlotChanged,
  hourAtOffsetY,
  moveBlock,
  normalizeRange,
  resizeBlock,
} from '../utils/calendar-layout';

// Pixels a pointer must travel before a press becomes a drag instead of a
// tap. Below this, the press opens the editor (existing click behaviour).
const DRAG_ACTIVATION_DISTANCE_PX = 6;
// Distance from a scroll-container edge that triggers edge auto-scrolling
// while dragging, and how far each pointermove scrolls.
const AUTO_SCROLL_EDGE_PX = 56;
const AUTO_SCROLL_STEP_PX = 18;

export default function ScheduleView() {
  const { state, setState, t, isRtl } = useLibrary();
  const { openModal, showToast } = useUI();
  const [weekOffset, setWeekOffset] = useState(0);
  const [dragPreview, setDragPreview] = useState(null);
  const [createPreview, setCreatePreview] = useState(null);
  const [nowHour, setNowHour] = useState(() =>
    currentHourWithinCalendar(new Date()),
  );

  const scrollRef = useRef(null);
  const daysRef = useRef(null);
  const todayHeadRef = useRef(null);
  const activeDragCleanupRef = useRef(null);
  const suppressClickRef = useRef(false);

  const { weekKey, weekNum, monthTitle, days } = getWeekDays(
    weekOffset,
    state.lang,
  );
  const totalH = CALENDAR_END_HOUR - CALENDAR_START_HOUR;

  // Refresh the now-line once a minute while the schedule is open.
  useEffect(() => {
    const timer = setInterval(
      () => setNowHour(currentHourWithinCalendar(new Date())),
      60000,
    );
    return () => clearInterval(timer);
  }, []);

  // Never leave window listeners behind if the view unmounts mid-drag.
  useEffect(() => () => activeDragCleanupRef.current?.(), []);

  // On narrow screens only some days fit; bring today into view.
  useEffect(() => {
    todayHeadRef.current?.scrollIntoView({ block: 'nearest', inline: 'start' });
  }, [weekKey]);

  // Show events matching this week (or legacy events without weekKey on current week)
  const weekEvents = useMemo(
    () =>
      state.schedule.filter((ev) =>
        ev.weekKey ? ev.weekKey === weekKey : weekOffset === 0,
      ),
    [state.schedule, weekKey, weekOffset],
  );

  const displayedEvents = useMemo(
    () =>
      weekEvents.map((ev) =>
        dragPreview && ev.id === dragPreview.id
          ? { ...ev, ...dragPreview }
          : ev,
      ),
    [weekEvents, dragPreview],
  );

  const lanesByBlockId = useMemo(() => {
    const lanes = new Map();
    for (let dayIdx = 0; dayIdx < CALENDAR_DAY_COUNT; dayIdx += 1) {
      const dayBlocks = displayedEvents.filter((ev) => ev.dayIdx === dayIdx);
      for (const [blockId, lane] of computeBlockLanes(dayBlocks))
        lanes.set(blockId, lane);
    }
    return lanes;
  }, [displayedEvents]);

  function slotFromClient(clientX, clientY) {
    const daysRect = daysRef.current?.getBoundingClientRect();
    if (!daysRect || daysRect.width === 0) return null;
    const columnWidth = daysRect.width / CALENDAR_DAY_COUNT;
    return {
      dayIdx: dayIndexAtOffsetX(clientX - daysRect.left, columnWidth, {
        isRtl,
      }),
      hour: hourAtOffsetY(clientY - daysRect.top),
    };
  }

  function autoScroll(clientX, clientY) {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const rect = scroller.getBoundingClientRect();
    let deltaX = 0;
    let deltaY = 0;
    if (clientY < rect.top + AUTO_SCROLL_EDGE_PX) deltaY = -AUTO_SCROLL_STEP_PX;
    if (clientY > rect.bottom - AUTO_SCROLL_EDGE_PX)
      deltaY = AUTO_SCROLL_STEP_PX;
    // Later days live to the right in LTR and to the left in RTL.
    if (clientX > rect.right - AUTO_SCROLL_EDGE_PX)
      deltaX = (isRtl ? -1 : 1) * AUTO_SCROLL_STEP_PX;
    if (clientX < rect.left + AUTO_SCROLL_EDGE_PX)
      deltaX = (isRtl ? 1 : -1) * AUTO_SCROLL_STEP_PX;
    if (deltaX !== 0 || deltaY !== 0)
      scroller.scrollBy({ left: deltaX, top: deltaY });
  }

  function commitBlockChange(original, next) {
    if (!hasSlotChanged(original, next)) return;
    const wasResized = next.end - next.start !== original.end - original.start;
    setState((prev) => ({
      ...prev,
      schedule: prev.schedule.map((ev) =>
        ev.id === original.id
          ? {
              ...ev,
              weekKey: ev.weekKey || weekKey,
              dayIdx: next.dayIdx,
              start: next.start,
              end: next.end,
            }
          : ev,
      ),
    }));
    showToast(
      wasResized ? t('toastBlockUpdated') : t('toastBlockMoved'),
      () => {
        setState((prev) => ({
          ...prev,
          schedule: prev.schedule.map((ev) =>
            ev.id === original.id ? { ...original, weekKey: ev.weekKey } : ev,
          ),
        }));
        showToast(t('toastBlockRestored'));
      },
    );
  }

  // Runs move/end callbacks on window listeners so a drag keeps working
  // when the pointer leaves the block (or the grid). Returns the cleanup.
  function beginWindowDrag(onPointerMove, onDragEnd) {
    activeDragCleanupRef.current?.();
    const handleMove = (event) => onPointerMove(event);
    const handleEnd = (event) => {
      cleanup();
      onDragEnd(event);
    };
    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      if (activeDragCleanupRef.current === cleanup)
        activeDragCleanupRef.current = null;
    };
    activeDragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
  }

  function handleBlockPointerDown(event, block, mode, fromGrip) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    // On touch, the block body must stay scrollable: a plain touch there is
    // a tap (edit) or a scroll. Touch drags start from the grip or edges,
    // which carry touch-action: none. Mouse and pen drag anywhere.
    if (mode === 'move' && !fromGrip && event.pointerType === 'touch') return;

    const anchorSlot = slotFromClient(event.clientX, event.clientY);
    if (!anchorSlot) return;
    event.stopPropagation();

    const drag = {
      pointerId: event.pointerId,
      mode,
      original: block,
      startX: event.clientX,
      startY: event.clientY,
      grabHourOffset: anchorSlot.hour - block.start,
      activated: false,
      next: block,
    };

    beginWindowDrag(
      (moveEvent) => {
        if (moveEvent.pointerId !== drag.pointerId) return;
        const travelled = Math.hypot(
          moveEvent.clientX - drag.startX,
          moveEvent.clientY - drag.startY,
        );
        if (!drag.activated && travelled < DRAG_ACTIVATION_DISTANCE_PX) return;
        drag.activated = true;
        autoScroll(moveEvent.clientX, moveEvent.clientY);
        const slot = slotFromClient(moveEvent.clientX, moveEvent.clientY);
        if (!slot) return;

        let next;
        if (mode === 'move') {
          next = moveBlock(drag.original, {
            dayIdx: slot.dayIdx,
            start: slot.hour - drag.grabHourOffset,
          });
        } else if (mode === 'start') {
          next = {
            ...resizeBlock(drag.original, 'start', slot.hour),
            dayIdx: drag.original.dayIdx,
          };
        } else {
          next = {
            ...resizeBlock(drag.original, 'end', slot.hour + TIME_SNAP_HOURS),
            dayIdx: drag.original.dayIdx,
          };
        }
        drag.next = next;
        if (hasSlotChanged(drag.original, next)) {
          setDragPreview({
            id: next.id,
            dayIdx: next.dayIdx,
            start: next.start,
            end: next.end,
          });
        }
      },
      (endEvent) => {
        setDragPreview(null);
        if (!drag.activated || endEvent.type === 'pointercancel') return;
        suppressClickRef.current = true;
        commitBlockChange(drag.original, drag.next);
      },
    );
  }

  function handleDayPointerDown(event, dayIdx) {
    // Drag-to-create is a mouse/pen gesture; touch keeps tap-to-create so
    // scrolling the grid with a finger never spawns a block by accident.
    if (
      event.pointerType === 'touch' ||
      (event.pointerType === 'mouse' && event.button !== 0)
    )
      return;
    const anchorSlot = slotFromClient(event.clientX, event.clientY);
    if (!anchorSlot) return;

    const drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      activated: false,
      range: null,
    };

    beginWindowDrag(
      (moveEvent) => {
        if (moveEvent.pointerId !== drag.pointerId) return;
        const travelled = Math.hypot(
          moveEvent.clientX - drag.startX,
          moveEvent.clientY - drag.startY,
        );
        if (!drag.activated && travelled < DRAG_ACTIVATION_DISTANCE_PX) return;
        drag.activated = true;
        autoScroll(moveEvent.clientX, moveEvent.clientY);
        const slot = slotFromClient(moveEvent.clientX, moveEvent.clientY);
        if (!slot) return;
        drag.range = normalizeRange(anchorSlot.hour, slot.hour);
        setCreatePreview({ dayIdx, ...drag.range });
      },
      (endEvent) => {
        setCreatePreview(null);
        if (!drag.activated || endEvent.type === 'pointercancel' || !drag.range)
          return;
        suppressClickRef.current = true;
        openModal('studyBlock', {
          weekKey,
          defaultDayIdx: dayIdx,
          defaultStart: drag.range.start,
          defaultEnd: drag.range.end,
        });
      },
    );
  }

  function handleBlockActivate(block) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    openModal('studyBlock', { block, weekKey });
  }

  function handleBlockKeyDown(event, block) {
    const step = event.shiftKey ? 1 : TIME_SNAP_HOURS;
    let next = null;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleBlockActivate(block);
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      next = event.altKey
        ? resizeBlock(block, 'end', block.end + direction * step)
        : moveBlock(block, {
            dayIdx: block.dayIdx,
            start: block.start + direction * step,
          });
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      // Arrows follow the visual direction: left moves a day left on screen.
      const visualDirection = event.key === 'ArrowLeft' ? -1 : 1;
      const dayDirection = isRtl ? -visualDirection : visualDirection;
      next = moveBlock(block, {
        dayIdx: block.dayIdx + dayDirection,
        start: block.start,
      });
    }
    if (!next) return;
    event.preventDefault();
    commitBlockChange(block, next);
  }

  function openCreateModal(dayIdx, start) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    openModal('studyBlock', {
      weekKey,
      defaultDayIdx: dayIdx,
      defaultStart: start,
    });
  }

  return (
    <div id="view-schedule" className="flex flex-col h-full">
      <div className="px-5 pt-4 pb-2 flex items-end justify-between gap-2 shrink-0 flex-wrap">
        <div>
          <div
            className="text-[11px] font-heading"
            style={{ color: 'var(--text-muted)' }}
          >
            {t('week')} <bdi className="num">{weekNum}</bdi> ·{' '}
            {translateTerm(state.term, t)}
          </div>
          <h1 className="hero-display-title text-[22px] mt-0.5">
            {monthTitle}
          </h1>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            className="icon-btn"
            title={t('tipPreviousWeek')}
          >
            <i className="hgi hgi-stroke hgi-arrow-left-01 ico-sm rtl-flip" />
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className="toolbar-pill h-[28px] text-[11.5px]"
          >
            {t('today')}
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w + 1)}
            className="icon-btn"
            title={t('tipNextWeek')}
          >
            <i className="hgi hgi-stroke hgi-arrow-right-01 ico-sm rtl-flip" />
          </button>
          <button
            type="button"
            onClick={() =>
              openModal('studyBlock', {
                weekKey,
                defaultDayIdx: 0,
                defaultStart: 9,
              })
            }
            className="toolbar-pill btn-primary"
          >
            <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
            <span className="hide-sm">{t('addStudyBlock')}</span>
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="cal-grid-scroll scroll-smooth-area">
        <div className="cal-head">
          <div
            className="time-gutter ps-3 text-[10px] font-heading"
            style={{ color: 'var(--text-muted)' }}
          >
            {t('localTime')}
          </div>
          <div className="flex flex-1 min-w-0">
            {days.map((d) => (
              <div
                key={d.iso}
                ref={d.today ? todayHeadRef : undefined}
                className="day-head flex-1 min-w-[120px] flex items-center justify-center gap-1.5 text-[12px]"
              >
                <span className={d.today ? 'font-heading' : 'opacity-75'}>
                  {d.name}
                </span>
                {d.today ? (
                  <bdi className="num w-[21px] h-[21px] rounded-full bg-[#f23843] text-white text-[11px] font-heading flex items-center justify-center">
                    {d.num}
                  </bdi>
                ) : (
                  <bdi className="num" style={{ color: 'var(--text-muted)' }}>
                    {d.num}
                  </bdi>
                )}
              </div>
            ))}
          </div>
        </div>

        <div
          className="flex relative"
          style={{ height: `${totalH * HOUR_HEIGHT_PX}px` }}
        >
          <div className="time-gutter cal-body-gutter relative">
            {Array.from({ length: totalH - 1 }, (_, i) => (
              <bdi
                key={i}
                className="mono-num absolute end-2.5 text-[10px] -translate-y-1/2"
                style={{
                  top: `${(i + 1) * HOUR_HEIGHT_PX}px`,
                  color: 'var(--text-muted)',
                }}
              >
                {formatHour(CALENDAR_START_HOUR + i + 1)}
              </bdi>
            ))}
          </div>
          <div ref={daysRef} className="flex flex-1 min-w-0 relative">
            {days.map((d, dIdx) => (
              <div
                key={d.iso}
                className="day-col"
                onPointerDown={(event) => handleDayPointerDown(event, dIdx)}
              >
                {Array.from({ length: totalH }, (_, hi) => (
                  <div
                    key={hi}
                    className="hour-row hover:bg-black/[0.018]"
                    onClick={() =>
                      openCreateModal(dIdx, CALENDAR_START_HOUR + hi)
                    }
                  />
                ))}
                {d.today && nowHour !== null && (
                  <div
                    className="cal-now-line"
                    style={{
                      top: `${(nowHour - CALENDAR_START_HOUR) * HOUR_HEIGHT_PX}px`,
                    }}
                    aria-hidden="true"
                  >
                    <span className="cal-now-dot" />
                  </div>
                )}
                {createPreview && createPreview.dayIdx === dIdx && (
                  <div
                    className="cal-create-preview"
                    style={{
                      top: `${(createPreview.start - CALENDAR_START_HOUR) * HOUR_HEIGHT_PX}px`,
                      height: `${Math.max(26, (createPreview.end - createPreview.start) * HOUR_HEIGHT_PX - 2)}px`,
                    }}
                    aria-hidden="true"
                  />
                )}
                {displayedEvents
                  .filter((ev) => ev.dayIdx === dIdx)
                  .map((ev) => {
                    const lane = lanesByBlockId.get(ev.id) || {
                      lane: 0,
                      laneCount: 1,
                    };
                    return (
                      <StudyBlock
                        key={ev.id}
                        block={ev}
                        lane={lane.lane}
                        laneCount={lane.laneCount}
                        isDragging={dragPreview?.id === ev.id}
                        dragHint={t('tipDragBlock')}
                        resizeStartLabel={t('resizeBlockStart')}
                        resizeEndLabel={t('resizeBlockEnd')}
                        moveLabel={t('dragBlock')}
                        onPointerDownBlock={handleBlockPointerDown}
                        onBlockActivate={handleBlockActivate}
                        onBlockKeyDown={handleBlockKeyDown}
                      />
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
