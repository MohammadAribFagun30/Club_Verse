import React, { useState, useEffect } from 'react';
import { EventItem, Club, Department } from '../types';
import { apiEvents, apiClubs, apiDepartments, apiRegistrations } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { EventCard } from '../components/EventCard';
import { EventDetailModal } from '../components/EventDetailModal';
import { TicketPassModal } from '../components/TicketPassModal';
import { EditEventModal } from '../components/EditEventModal';
import { CancelEventModal } from '../components/CancelEventModal';
import { SearchAutocomplete } from '../components/SearchAutocomplete';
import { Calendar, CheckCircle2, X } from 'lucide-react';

export const EventsPage: React.FC = () => {
  const { isAdmin, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [registeredEventIds, setRegisteredEventIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'UPCOMING' | 'COMPLETED'>('ALL');

  // Search & Filter states
  const [search, setSearch] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedClub, setSelectedClub] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Modals
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [cancellingEvent, setCancellingEvent] = useState<EventItem | null>(null);
  const [ticketModalData, setTicketModalData] = useState<any | null>(null);

  useEffect(() => {
    loadData();
  }, [isAuthenticated, isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ev, cl, dp] = await Promise.all([
        apiEvents.getAll(),
        apiClubs.getAll(),
        apiDepartments.getAll(),
      ]);
      setEvents(ev);
      setClubs(cl);
      setDepartments(dp);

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

  const handleApproveEvent = async (event: EventItem) => {
    try {
      await apiEvents.updateStatus(event.id, 'APPROVED');
      toast.success(`"${event.title}" approved!`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to approve event');
    }
  };

  const matchesCommonFilters = (ev: EventItem) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = ev.title.toLowerCase().includes(q);
      const matchDesc = ev.description?.toLowerCase().includes(q);
      const matchClub = (ev.club?.clubName || '').toLowerCase().includes(q);
      const matchSpeaker = (ev.workshop?.speakerName || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchClub && !matchSpeaker) return false;
    }

    if (selectedType !== 'ALL' && ev.eventType !== selectedType) {
      return false;
    }

    if (selectedDepartment) {
      const club = clubs.find((c) => c.id === ev.clubId);
      const evDeptId = ev.club?.departmentId || club?.departmentId;
      if (String(evDeptId) !== selectedDepartment) {
        return false;
      }
    }

    if (selectedClub && String(ev.clubId) !== selectedClub) {
      return false;
    }

    return true;
  };

  const now = new Date();

  // Upcoming & Ongoing events (never includes COMPLETED or past events)
  const upcomingEvents = events
    .filter((ev) => {
      if (!matchesCommonFilters(ev)) return false;

      const eventEnd = new Date(ev.endTime || ev.startTime);
      const isPast = eventEnd.getTime() <= now.getTime();
      if (ev.status === 'COMPLETED' || isPast) return false;

      if (selectedStatus !== 'ALL') {
        return ev.status === selectedStatus;
      }

      return ev.status === 'APPROVED';
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  // Completed / finished events (Admin only)
  const pastEvents = events
    .filter((ev) => {
      if (!matchesCommonFilters(ev)) return false;

      const eventEnd = new Date(ev.endTime || ev.startTime);
      const isPast = eventEnd.getTime() <= now.getTime();
      return ev.status === 'COMPLETED' || isPast;
    })
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  const availableClubs = selectedDepartment
    ? clubs.filter((c) => String(c.departmentId) === selectedDepartment)
    : clubs;

  const searchableEvents = events.filter((ev) => {
    const eventEnd = new Date(ev.endTime || ev.startTime);
    const isPast = eventEnd.getTime() <= now.getTime();
    if (!isAdmin) {
      return ev.status === 'APPROVED' && !isPast;
    }
    if (activeTab === 'COMPLETED') {
      return ev.status === 'COMPLETED' || isPast;
    }
    return ev.status !== 'COMPLETED' && ev.status !== 'CANCELLED' && ev.status !== 'REJECTED' && !isPast;
  });

  const searchableClubs = clubs.filter((c) => searchableEvents.some((ev) => ev.clubId === c.id));

  const eventTypes = ['ALL', 'WORKSHOP', 'HACKATHON', 'SEMINAR', 'COMPETITION', 'SOCIAL'];
  const hasActiveFilters = Boolean(
    search || selectedType !== 'ALL' || selectedDepartment || selectedClub || selectedStatus !== 'ALL'
  );

  const resetFilters = () => {
    setSearch('');
    setSelectedType('ALL');
    setSelectedDepartment('');
    setSelectedClub('');
    setSelectedStatus('ALL');
  };

  return (
    <div className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <div className="border-b border-[var(--border)] pb-3">
        <h1 className="font-heading font-semibold text-2xl text-[var(--text)] tracking-tight">
          {t('Events & Workshops')}
        </h1>
      </div>

      {/* Tabs / Filter Pills (Admin only) */}
      {isAdmin && (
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
            {t('All Events')} ({upcomingEvents.length + pastEvents.length})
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
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-[var(--surface)] p-4 rounded-[6px] border border-[var(--border)] shadow-sm space-y-3 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Search Keywords */}
          <div className="relative sm:col-span-2 lg:col-span-2">
            <label className="block text-[11px] font-medium text-[var(--text)] mb-1">
              {t('Search Keywords')}
            </label>
            <SearchAutocomplete
              value={search}
              onChange={setSearch}
              clubs={searchableClubs}
              events={searchableEvents}
              placeholder={t('Search by title, speaker, keyword...')}
            />
          </div>

          {/* Academic Department */}
          <div>
            <label className="block text-[11px] font-medium text-[var(--text)] mb-1">
              {t('Academic Department')}
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value);
                setSelectedClub('');
              }}
              className="w-full px-2.5 py-1.5 text-xs text-[var(--text)]"
            >
              <option value="">{t('All Departments')}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.departmentName}
                </option>
              ))}
            </select>
          </div>

          {/* Organizing Club */}
          <div>
            <label className="block text-[11px] font-medium text-[var(--text)] mb-1">
              {t('Organizing Club')}
            </label>
            <select
              value={selectedClub}
              onChange={(e) => setSelectedClub(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs text-[var(--text)]"
            >
              <option value="">{t('All Clubs')}</option>
              {availableClubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.clubName}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-[11px] font-medium text-[var(--text)] mb-1">
              {t('Status')}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs text-[var(--text)]"
            >
              <option value="ALL">{t('All Status')}</option>
              <option value="APPROVED">{t('Approved')}</option>
              <option value="PENDING">{t('Pending')}</option>
            </select>
          </div>
        </div>

        {/* Type Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)]">
          <span className="text-[11px] font-mono text-[var(--muted)] mr-1">
            Type:
          </span>

          {eventTypes.map((typeName) => (
            <button
              key={typeName}
              type="button"
              onClick={() => setSelectedType(typeName)}
              className={`px-2.5 py-1 rounded-[4px] text-xs font-mono transition-colors cursor-pointer ${
                selectedType === typeName
                  ? 'bg-[var(--primary)] text-[var(--primary-contrast)] font-medium'
                  : 'bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)]'
              }`}
            >
              {typeName}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#9B3A2D] hover:underline ml-auto flex items-center gap-1 font-mono cursor-pointer"
            >
              <X className="w-3 h-3" strokeWidth={1.5} /> {t('Reset Filters')}
            </button>
          )}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-[var(--surface)] border border-[var(--border)] rounded-[6px] animate-pulse" />
          ))}
        </div>
      ) : (isAdmin ? upcomingEvents.length + pastEvents.length === 0 : upcomingEvents.length === 0) ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[6px] p-10 text-center space-y-2">
          <Calendar className="w-8 h-8 text-[var(--muted)] mx-auto" strokeWidth={1.5} />
          <h3 className="font-heading font-semibold text-base text-[var(--text)]">No campus events match your criteria</h3>
          <p className="text-xs text-[var(--muted)] max-w-sm mx-auto">
            Try adjusting your search terms, club selections, or filters.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Section 1: Upcoming & Ongoing Events */}
          {(!isAdmin || activeTab === 'ALL' || activeTab === 'UPCOMING') && (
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
                      onApprove={isAdmin ? handleApproveEvent : undefined}
                      onCancel={isAdmin ? setCancellingEvent : undefined}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Section 2: Completed / Finished Events (Admin only) */}
          {isAdmin && (activeTab === 'ALL' || activeTab === 'COMPLETED') && (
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
                      onApprove={isAdmin ? handleApproveEvent : undefined}
                      onCancel={isAdmin ? setCancellingEvent : undefined}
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
          onApprove={isAdmin ? handleApproveEvent : undefined}
        />
      )}

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSuccess={loadData}
        />
      )}

      {cancellingEvent && (
        <CancelEventModal
          event={cancellingEvent}
          onClose={() => setCancellingEvent(null)}
          onSuccess={(deletedId) => {
            setEvents((prev) => prev.filter((ev) => ev.id !== deletedId));
            loadData();
          }}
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
