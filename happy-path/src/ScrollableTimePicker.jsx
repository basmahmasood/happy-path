import React, { useRef, useEffect } from 'react';

export default function ScrollableTimePicker({ selectedDate, selectedTime, onDateChange, onTimeChange }) {
  const ITEM_HEIGHT = 56;
  const CONTAINER_HEIGHT = 200;
  const PADDING = (CONTAINER_HEIGHT - ITEM_HEIGHT) / 2; // 72px

  // Generate days for the next 14 days
  const generateDays = () => {
    const days = [];
    const startDate = new Date(2026, 4, 8); // May 8, 2026
    for (let i = 0; i < 14; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const days = generateDays();
  const hours = Array.from({ length: 12 }, (_, i) => {
    const hour = i === 0 ? 12 : i;
    return hour.toString().padStart(2, '0');
  });
  const minutes = ['00', '15', '30', '45'];
  const periods = ['AM', 'PM'];

  // Refs for scroll containers
  const dayScrollRef = useRef(null);
  const hourScrollRef = useRef(null);
  const minuteScrollRef = useRef(null);
  const periodScrollRef = useRef(null);

  // Parse selectedDate and selectedTime to get indices
  const getDayIndex = () => {
    return days.findIndex(d => d.toISOString().split('T')[0] === selectedDate);
  };

  const getTimeIndices = () => {
    if (!selectedTime) return { hourIdx: 0, minuteIdx: 0, periodIdx: 0 };

    const parts = selectedTime.split(' ');
    if (parts.length !== 2) return { hourIdx: 0, minuteIdx: 0, periodIdx: 0 };

    const [time, period] = parts;
    const [hourStr, minuteStr] = time.split(':');
    const hourNum = parseInt(hourStr);
    const minNum = parseInt(minuteStr);

    const hourIdx = hours.findIndex(h => parseInt(h) === hourNum);
    const minuteIdx = minutes.findIndex(m => m === minNum.toString().padStart(2, '0'));
    const periodIdx = periods.indexOf(period);

    return {
      hourIdx: hourIdx !== -1 ? hourIdx : 0,
      minuteIdx: minuteIdx !== -1 ? minuteIdx : 0,
      periodIdx: periodIdx !== -1 ? periodIdx : 0,
    };
  };

  const dayIndex = getDayIndex();
  const { hourIdx, minuteIdx, periodIdx } = getTimeIndices();

  // Scroll to center position for an index
  const scrollToCenter = (ref, index) => {
    if (!ref.current) return;
    // The selected item should appear at the vertical center of the container
    // With padding, item N starts at: PADDING + N * ITEM_HEIGHT
    // Item center is at: PADDING + N * ITEM_HEIGHT + ITEM_HEIGHT / 2
    // For it to appear at viewport center (CONTAINER_HEIGHT / 2):
    // scrollTop = PADDING + N * ITEM_HEIGHT + ITEM_HEIGHT / 2 - CONTAINER_HEIGHT / 2
    // Which simplifies to: scrollTop = N * ITEM_HEIGHT
    const scrollTop = index * ITEM_HEIGHT;
    ref.current.scrollTop = scrollTop;
  };

  // Scroll selected items into view on mount and when they change
  useEffect(() => {
    if (dayIndex !== -1) {
      scrollToCenter(dayScrollRef, dayIndex);
    }
  }, [dayIndex]);

  useEffect(() => {
    scrollToCenter(hourScrollRef, hourIdx);
  }, [hourIdx]);

  useEffect(() => {
    scrollToCenter(minuteScrollRef, minuteIdx);
  }, [minuteIdx]);

  useEffect(() => {
    scrollToCenter(periodScrollRef, periodIdx);
  }, [periodIdx]);

  const handleDaySelect = (index) => {
    onDateChange(days[index].toISOString().split('T')[0]);
    scrollToCenter(dayScrollRef, index);
  };

  const handleTimeSelect = (newHourIdx, newMinuteIdx, newPeriodIdx) => {
    const hour = parseInt(hours[newHourIdx]);
    const minute = minutes[newMinuteIdx];
    const period = periods[newPeriodIdx];
    const timeStr = `${hour.toString().padStart(2, '0')}:${minute} ${period}`;
    onTimeChange(timeStr);

    // Scroll all to center
    scrollToCenter(hourScrollRef, newHourIdx);
    scrollToCenter(minuteScrollRef, newMinuteIdx);
    scrollToCenter(periodScrollRef, newPeriodIdx);
  };

  // Style definitions
  const containerStyle = {
    display: 'flex',
    height: `${CONTAINER_HEIGHT}px`,
    gap: '0px',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    padding: '0 8px',
  };

  const columnStyle = {
    flex: 1,
    height: `${CONTAINER_HEIGHT}px`,
    overflowY: 'scroll',
    overflowX: 'visible',
    scrollBehavior: 'smooth',
    scrollSnapType: 'y mandatory',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    paddingTop: `${PADDING}px`,
    paddingBottom: `${PADDING}px`,
  };

  const itemButtonStyle = (isSelected, columnType) => {
    let borderRadius = 0;
    let padding = '0 12px';

    if (isSelected) {
      if (columnType === 'day') {
        borderRadius = '240px 0 0 240px';
        padding = '0 8px';
      } else if (columnType === 'period') {
        borderRadius = '0 240px 240px 0';
        padding = '0 8px';
      } else {
        padding = '0 16px';
      }
    }

    return {
      padding: padding,
      fontSize: isSelected ? 18 : 14,
      fontWeight: isSelected ? 700 : 500,
      color: isSelected ? '#FF7EC8' : '#CCCCCC',
      textAlign: 'center',
      border: 'none',
      background: isSelected ? 'linear-gradient(135deg, rgba(255, 126, 200, 0.45) 0%, rgba(216, 163, 255, 0.45) 100%)' : 'transparent',
      borderRadius: borderRadius,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      scrollSnapAlign: 'center',
      scrollSnapStop: 'always',
      height: `${ITEM_HEIGHT}px`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      margin: isSelected ? '0 -4px' : '0',
    };
  };

  return (
    <>
      <style>{`
        .scroll-picker-column::-webkit-scrollbar {
          display: none;
        }
        .scroll-picker-column {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div style={containerStyle}>
        {/* Day Column */}
        <div style={columnStyle} className="scroll-picker-column" ref={dayScrollRef}>
          {days.map((day, idx) => {
            const dayName = day.toLocaleDateString('default', { weekday: 'short' });
            const dayNum = day.getDate();
            const isSelected = dayIndex === idx;
            return (
              <button
                key={idx}
                onClick={() => handleDaySelect(idx)}
                style={itemButtonStyle(isSelected, 'day')}
              >
                <div>
                  <div style={{ fontSize: isSelected ? 13 : 11, lineHeight: '1.1', marginBottom: '2px' }}>{dayName}</div>
                  <div style={{ fontSize: isSelected ? 18 : 16, fontWeight: 700, lineHeight: '1' }}>
                    {dayNum}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Hour Column */}
        <div style={columnStyle} className="scroll-picker-column" ref={hourScrollRef}>
          {hours.map((hour, idx) => {
            const isSelected = hourIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => handleTimeSelect(idx, minuteIdx, periodIdx)}
                style={itemButtonStyle(isSelected, 'hour')}
              >
                {hour}
              </button>
            );
          })}
        </div>

        {/* Minute Column */}
        <div style={columnStyle} className="scroll-picker-column" ref={minuteScrollRef}>
          {minutes.map((minute, idx) => {
            const isSelected = minuteIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => handleTimeSelect(hourIdx, idx, periodIdx)}
                style={itemButtonStyle(isSelected, 'minute')}
              >
                {minute}
              </button>
            );
          })}
        </div>

        {/* Period Column (AM/PM) */}
        <div style={columnStyle} className="scroll-picker-column" ref={periodScrollRef}>
          {periods.map((period, idx) => {
            const isSelected = periodIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => handleTimeSelect(hourIdx, minuteIdx, idx)}
                style={itemButtonStyle(isSelected, 'period')}
              >
                {period}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
