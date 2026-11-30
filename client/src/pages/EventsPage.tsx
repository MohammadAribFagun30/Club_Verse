import React, { useState, useEffect } from 'react';
import { EventItem } from '../types';
import { apiEvents, apiRegistrations } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { EventCard } from '../components/EventCard';
import { EventDetailModal } from '../components/EventDetailModal';
import { TicketPassModal } from '../components/TicketPassModal';
import { EditEventModal } from '../components/EditEventModal';
import { Calendar, CheckCircle2 } from 'lucide-react';

export const EventsPage: React.FC = () => {
  const { isAdmin, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [registeredEventIds, setRegisteredEventIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'UPCOMING' | 'COMPLETED'>('ALL');

  // Modals
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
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
      toast.error('Failed to load events data');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event: EventItem) => {
    try {
      const reg = await apiRegistrations.register(event.id);
      toast.success(`Registered successfully! Pass #${reg.passNumber} generated.`);
      setRegisteredEventIds((prev) => new Set([...prev, event.id]));
      setTicketModalData(reg);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    }
  };

  const now = new Date();

  // Upcoming & Ongoing events (APPROVED and not ended yet)
  const upcomingEvents = events.filter((ev) => {
    const eventEnd = new Date(ev.endTime || ev.startTime);
    const isPast = eventEnd.getTime() <= now.getTime();
    return ev.status === 'APPROVED' && !isPast;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  // Completed / finished events (COMPLETED or endTime in the past)
  const pastEvents = events.filter((ev) => {
    const eventEnd = new Date(ev.endTime || ev.startTime);
    const isPast = eventEnd.getTime() <= now.getTime();
    return ev.status === 'COMPLETED' || isPast;
  }).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  return (
    <div className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <div className="border-b border-[var(--border)] pb-3">
        <h1 className="font-heading font-semibold text-2xl text-[var(--text)] tracking-tight">
          {t('Events & Workshops')}
        </h1>
      </div>

      {/* Tabs / Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('ALL')}
          className={`px-3 py-1.5 rounded-[4px] text-xs font-mono transition-colors cursor-pointer ${
            activeTab === 'ALL'
              ? 'bg-[var(--text)] text-[var(--surface)] font-medium'
              : 'bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)]'
          }`}
        >
          {t('All Events')} ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('UPCOMING')}
          className={`px-3 py-1.5 rounded-[4px] text-xs font-mono transition-colors cursor-pointer ${
            activeTab === 'UPCOMING'
              ? 'bg-[var(--text)] text-[var(--surface)] font-medium'
              : 'bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)]'
          }`}
        >
          {t('Upcoming & Ongoing')} ({upcomingEvents.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('COMPLETED')}
          className={`px-3 py-1.5 rounded-[4px] text-xs font-mono transition-colors cursor-pointer ${
            activeTab === 'COMPLETED'
              ? 'bg-[var(--text)] text-[var(--surface)] font-medium'
              : 'bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)]'
          }`}
        >
          {t('Completed Events')} ({pastEvents.length})
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-[var(--surface)] border border-[var(--border)] rounded-[6px] animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[6px] p-10 text-center space-y-2">
          <Calendar className="w-8 h-8 text-[var(--muted)] mx-auto" strokeWidth={1.5} />
          <h3 className="font-heading font-semibold text-base text-[var(--text)]">No campus events found</h3>
          <p className="text-xs text-[var(--muted)] max-w-sm mx-auto">
            Events and workshops will be displayed here once scheduled.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Section 1: Upcoming & Ongoing Events */}
          {(activeTab === 'ALL' || activeTab === 'UPCOMING') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                <div>
                  <h2 className="font-heading font-semibold text-xl text-[var(--text)] tracking-tight">
                    {t('Upcoming & Ongoing Events')}
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {t('Active campus events and technical workshops')}
                  </p>
                </div>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-[4px] bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--text)]">
                  {upcomingEvents.length} {t('Active')}
                </span>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--muted)] font-mono bg-[var(--surface)] border border-[var(--border)] rounded-[6px]">
                  No upcoming events scheduled right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                  {upcomingEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      isRegistered={registeredEventIds.has(event.id)}
                      onSelect={setSelectedEvent}
                      onRegister={isAdmin ? undefined : handleRegister}
                      onEdit={isAdmin ? setEditingEvent : undefined}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Section 2: Completed / Finished Events (আলাদা সেকশন) */}
          {(activeTab === 'ALL' || activeTab === 'COMPLETED') && (
            <section className="space-y-4 pt-4 border-t border-[var(--border)]">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.5} />
                    <h2 className="font-heading font-semibold text-xl text-[var(--text)] tracking-tight">
                      {t('Completed Events')}
                    </h2>
                  </div>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {t('Events that have concluded')}
                  </p>
                </div>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-[4px] bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--muted)]">
                  {pastEvents.length} {t('Completed')}
                </span>
              </div>

              {pastEvents.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--muted)] font-mono bg-[var(--surface)] border border-[var(--border)] rounded-[6px]">
                  No completed events found.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                  {pastEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      isRegistered={registeredEventIds.has(event.id)}
                      onSelect={setSelectedEvent}
                      onRegister={isAdmin ? undefined : handleRegister}
                      onEdit={isAdmin ? setEditingEvent : undefined}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Modals */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          isRegistered={registeredEventIds.has(selectedEvent.id)}
          onClose={() => setSelectedEvent(null)}
          onRegister={isAdmin ? undefined : handleRegister}
          onEdit={isAdmin ? setEditingEvent : undefined}
        />
      )}

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSuccess={loadData}
        />
      )}

      {ticketModalData && (
        <TicketPassModal
          registration={ticketModalData}
          onClose={() => setTicketModalData(null)}
        />
      )}
    </div>
  );
};
