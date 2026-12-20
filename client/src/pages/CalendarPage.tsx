import React, { useState, useEffect, useMemo } from 'react';
import { EventItem } from '../types';
import { apiEvents, apiRegistrations } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { EventDetailModal } from '../components/EventDetailModal';
import { TicketPassModal } from '../components/TicketPassModal';
import { getEventCoverImage } from '../utils/eventCover';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check } from 'lucide-react';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TYPE_PILL_STYLES: Record<string, string> = {
  WORKSHOP:
    'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/35 dark:hover:bg-cyan-500/25',
  COMPETITION:
    'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/35 dark:hover:bg-rose-500/25',
  HACKATHON:
    'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/35 dark:hover:bg-amber-500/25',
  SEMINAR:
    'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/35 dark:hover:bg-emerald-500/25',
  SOCIAL:
    'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/35 dark:hover:bg-violet-500/25',
};

const DEFAULT_PILL_STYLE =
  'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:border-[var(--primary)]';

const formatLocalDateKey = (d: Date): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const CalendarPage: React.FC = () => {
  const { isAdmin, isAuthenticated } = useAuth();
  const { t, isBn } = useLanguage();
  const toast = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [registeredEventIds, setRegisteredEventIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());
  const [selectedType, setSelectedType] = useState<string>('ALL');

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [ticketModalData, setTicketModalData] = useState<any | null>(null);

  useEffect(() => {
    loadData();
  }, [isAuthenticated, isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const ev = await apiEvents.getAll();
      setEvents(ev);

      if (isAuthenticated && !isAdmin) {
        try {
          const myRegs = await apiRegistrations.getMyRegistrations();
          setRegisteredEventIds(new Set(myRegs.map((r) => r.eventId)));
        } catch {
          // ignore error
        }
      }
    } catch {
      toast.error('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event: EventItem) => {
    try {
      const reg = await apiRegistrations.register(event.id);
      toast.success(`Registered successfully! Pass #${reg.passNumber} generated.`);
      setRegisteredEventIds((prev) => new Set([...prev, event.id]));
      setSelectedEvent(null);
      setTicketModalData(reg);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    }
  };

  const now = new Date();
  const todayKey = formatLocalDateKey(now);

  // Student panel shows active/upcoming approved events (no completed/past events)
  const visibleEvents = useMemo(() => {
    return events.filter((ev) => {
      const eventEnd = new Date(ev.endTime || ev.startTime);
      const isPast = eventEnd.getTime() <= now.getTime();
      if (ev.status !== 'APPROVED' || isPast) return false;
      if (selectedType !== 'ALL' && ev.eventType !== selectedType) return false;
      return true;
    });
  }, [events, selectedType, now.toDateString()]);

  // Group events by local YYYY-MM-DD start date
  const eventsByDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    const sorted = [...visibleEvents].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
    for (const ev of sorted) {
      const key = formatLocalDateKey(new Date(ev.startTime));
      const existing = map.get(key) || [];
      existing.push(ev);
      map.set(key, existing);
    }
    return map;
  }, [visibleEvents]);

  // Build Monday-first calendar cells for viewYear/viewMonth
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Mon=0 ... Sun=6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells: {
      date: Date;
      dateKey: string;
      dayNum: number;
      inCurrentMonth: boolean;
    }[] = [];

    for (let i = 0; i < totalCells; i++) {
      const d = new Date(viewYear, viewMonth, 1 - startOffset + i);
      cells.push({
        date: d,
        dateKey: formatLocalDateKey(d),
        dayNum: d.getDate(),
        inCurrentMonth: d.getMonth() === viewMonth && d.getFullYear() === viewYear,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const tNow = new Date();
    setViewYear(tNow.getFullYear());
    setViewMonth(tNow.getMonth());
  };

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    isBn ? 'bn-BD' : 'en-US',
    { month: 'long', year: 'numeric' }
  );

  const eventTypes = ['ALL', 'WORKSHOP', 'HACKATHON', 'SEMINAR', 'COMPETITION', 'SOCIAL'];

  // Events in currently viewed month (helpful summary on small mobile screens)
  const monthEventsList = useMemo(() => {
    return visibleEvents
      .filter((ev) => {
        const d = new Date(ev.startTime);
        return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [visibleEvents, viewYear, viewMonth]);

  return (
    <div className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-5">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="font-heading font-semibold text-2xl text-[var(--text)] tracking-tight">
          {t('Event Calendar')}
        </h1>
        <p className="text-xs text-[var(--muted)]">
          {t('Upcoming campus events, technical workshops, and schedules, month by month.')}
        </p>
      </div>

      {/* Controls Bar (Prev / Next / Today / Month Title  +  Type Filter Pills) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-[6px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <button
              type="button"
              onClick={goPrevMonth}
              className="p-1.5 px-2 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer border-r border-[var(--border)]"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              className="p-1.5 px-2 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <button
            type="button"
            onClick={goToday}
            className="px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer"
          >
            {t('Today')}
          </button>

          <h2 className="font-heading font-semibold text-base sm:text-lg text-[var(--text)] ml-1.5">
            {monthLabel}
          </h2>
        </div>

        {/* Category Filter Pills (right side like reference pic) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {eventTypes.map((typeKey) => {
            const active = selectedType === typeKey;
            return (
              <button
                key={typeKey}
                type="button"
                onClick={() => setSelectedType(typeKey)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-contrast)] border-[var(--primary)]'
                    : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)]'
                }`}
              >
                {typeKey === 'ALL' ? t('All') : t(typeKey, typeKey.charAt(0) + typeKey.slice(1).toLowerCase())}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Color Legend Row (matching 1st pic) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['WORKSHOP', 'HACKATHON', 'SEMINAR', 'COMPETITION', 'SOCIAL'] as const).map((typeKey) => (
          <span
            key={typeKey}
            className={`inline-flex items-center px-2.5 py-0.5 rounded-[5px] text-[11px] font-medium border ${
              TYPE_PILL_STYLES[typeKey] || DEFAULT_PILL_STYLE
            }`}
          >
            {typeKey.charAt(0) + typeKey.slice(1).toLowerCase()}
          </span>
        ))}
      </div>

      {/* Calendar Grid Container */}
      <div className="bg-[var(--surface)] rounded-[8px] border border-[var(--border)] overflow-hidden">
        {/* Weekday Header */}
        <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--surface-alt)]/50">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="px-2 sm:px-3 py-2 text-[11px] font-medium text-[var(--muted)] border-r last:border-r-0 border-[var(--border)]"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        {loading ? (
          <div className="grid grid-cols-7">
            {Array.from({ length: 35 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 sm:h-28 border-b border-r border-[var(--border)] bg-[var(--surface)] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {calendarDays.map((cell, idx) => {
              const dayEvents = eventsByDate.get(cell.dateKey) || [];
              const isToday = cell.dateKey === todayKey;
              const isLastRow = idx >= calendarDays.length - 7;
              const isLastCol = (idx + 1) % 7 === 0;

              return (
                <div
                  key={cell.dateKey}
                  className={`min-h-[82px] sm:min-h-[118px] p-1.5 sm:p-2 flex flex-col gap-1.5 transition-colors ${
                    !isLastRow ? 'border-b' : ''
                  } ${!isLastCol ? 'border-r' : ''} border-[var(--border)] ${
                    cell.inCurrentMonth
                      ? 'bg-[var(--surface)]'
                      : 'bg-[var(--surface-alt)]/30 opacity-60'
                  }`}
                >
                  {/* Day Number */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono leading-none ${
                        isToday
                          ? 'w-6 h-6 rounded-full bg-[var(--primary)] text-[var(--primary-contrast)] font-semibold flex items-center justify-center'
                          : cell.inCurrentMonth
                          ? 'text-[var(--text)] font-medium px-1 py-0.5'
                          : 'text-[var(--muted)] px-1 py-0.5'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                  </div>

                  {/* Events on this Date */}
                  <div className="space-y-1 overflow-y-auto max-h-[84px]">
                    {dayEvents.map((ev) => {
                      const pillClass =
                        (ev.eventType ? TYPE_PILL_STYLES[ev.eventType.toUpperCase()] : undefined) ||
                        DEFAULT_PILL_STYLE;
                      const isReg = registeredEventIds.has(ev.id);
                      const timeLabel = new Date(ev.startTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                      });

                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          title={`${ev.title} (${timeLabel})`}
                          className={`w-full text-left px-1.5 sm:px-2 py-1 rounded-[5px] border text-[10px] sm:text-[11px] font-medium leading-tight transition-all cursor-pointer flex items-center justify-between gap-1 ${pillClass}`}
                        >
                          <span className="truncate">{ev.title}</span>
                          {isReg && <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Month Schedule List (Quick readable summary below calendar, especially helpful on mobile) */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <h3 className="font-heading font-semibold text-sm text-[var(--text)] flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[var(--primary)]" strokeWidth={1.75} />
            {monthLabel} — {t('Upcoming Schedule')}
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            {monthEventsList.length} {t('events')}
          </span>
        </div>

        {monthEventsList.length === 0 ? (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[6px] p-6 text-center text-xs text-[var(--muted)] font-mono">
            No upcoming events scheduled in {monthLabel}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {monthEventsList.map((ev) => {
              const d = new Date(ev.startTime);
              const dateText = d.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              });
              const timeText = d.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
              });
              const pillClass =
                (ev.eventType ? TYPE_PILL_STYLES[ev.eventType.toUpperCase()] : undefined) ||
                DEFAULT_PILL_STYLE;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="card-hover-lift text-left bg-[var(--surface)] rounded-[8px] border border-[var(--border)] p-3 flex items-center gap-3.5 cursor-pointer"
                >
                  <div className="w-24 h-16 rounded-[6px] overflow-hidden bg-[var(--surface-alt)] border border-[var(--border)] shrink-0">
                    <img
                      src={getEventCoverImage(ev)}
                      alt={ev.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-[4px] border text-[10px] font-mono uppercase ${pillClass}`}
                      >
                        {ev.eventType}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--muted)] truncate">
                        {dateText} • {timeText}
                      </span>
                    </div>
                    <p className="font-heading font-semibold text-sm text-[var(--text)] truncate">
                      {ev.title}
                    </p>
                    <p className="text-xs text-[var(--primary)] truncate">
                      {ev.club?.clubName || t('Campus Club')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          isRegistered={registeredEventIds.has(selectedEvent.id)}
          onClose={() => setSelectedEvent(null)}
          onRegister={isAdmin ? undefined : handleRegister}
        />
      )}

      {/* Ticket Modal */}
      {ticketModalData && (
        <TicketPassModal
          registration={ticketModalData}
          onClose={() => setTicketModalData(null)}
        />
      )}
    </div>
  );
};
