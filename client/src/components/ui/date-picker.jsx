import { useState, useMemo } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isBefore,
  startOfDay,
  format,
} from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DatePicker({
  value,
  onChange,
  minDate = startOfDay(new Date()),
  placeholder = 'Choose a date',
  className,
}) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(value || new Date()));

  const today = useMemo(() => startOfDay(new Date()), []);
  const minDay = useMemo(() => startOfDay(minDate), [minDate]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const gridStart = startOfWeek(monthStart);
    const gridEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [viewMonth]);

  const canGoPrevMonth = !isBefore(endOfMonth(subMonths(viewMonth, 1)), minDay);

  const handleSelectDay = (day) => {
    if (isBefore(day, minDay)) return;
    onChange(day);
    setOpen(false);
  };

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen && value) {
          setViewMonth(startOfMonth(value));
        }
        setOpen(nextOpen);
      }}
    >
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-xl border border-input bg-background px-3.5 text-xs text-foreground transition-colors hover:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
            className
          )}
        >
          <span className="flex items-center gap-2.5 truncate">
            <CalendarIcon className="h-3.5 w-3.5 text-brand shrink-0" />
            <span className={cn('font-medium', !value && 'text-muted-foreground font-normal')}>
              {value ? format(value, 'EEE, d MMM yyyy') : placeholder}
            </span>
          </span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 shrink-0',
              open && 'rotate-180'
            )}
          />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className="z-50 w-[290px] rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-3.5">
            <button
              type="button"
              disabled={!canGoPrevMonth}
              onClick={() => setViewMonth((prev) => subMonths(prev, 1))}
              aria-label="Previous month"
              className="h-7 w-7 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="font-serif text-base font-medium text-foreground">
              {format(viewMonth, 'MMMM yyyy')}
            </span>

            <button
              type="button"
              onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
              aria-label="Next month"
              className="h-7 w-7 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 mb-1.5">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-medium text-muted-foreground py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const outside = !isSameMonth(day, viewMonth);
              const disabled = isBefore(day, minDay);
              const selected = value ? isSameDay(day, value) : false;
              const isToday = isSameDay(day, today);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectDay(day)}
                  className={cn(
                    'h-8 w-8 mx-auto rounded-lg text-xs flex items-center justify-center transition-colors relative',
                    selected
                      ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                      : disabled
                        ? 'text-muted-foreground/35 cursor-not-allowed'
                        : outside
                          ? 'text-muted-foreground/55 hover:bg-accent hover:text-foreground'
                          : 'text-foreground hover:bg-accent font-medium',
                    isToday && !selected && 'ring-1 ring-brand/60 text-brand font-semibold'
                  )}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export default DatePicker;
