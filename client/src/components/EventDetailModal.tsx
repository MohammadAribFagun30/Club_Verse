import React from 'react';
import { createPortal } from 'react-dom';
import { EventItem } from '../types';
import { StatusBadge, TypeBadge } from './Badge';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getEventCoverImage } from '../utils/eventCover';
import {
  X,
  Calendar,
  MapPin,
  Users,
  Mic,
  Ticket,
  Star,
  Check,
  CheckCircle2,
  Edit3
} from 'lucide-react';

interface EventDetailModalProps {
  event: EventItem | null;
  onClose: () => void;
  onRegister?: (event: EventItem) => void;
  onEdit?: (event: EventItem) => void;
  onApprove?: (event: EventItem) => void;
  isRegistered?: boolean;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  onClose,
  onRegister,
  onEdit,
  onApprove,
  isRegistered = false,
}) => {
  const { isAdmin } = useAuth();
  const { t, isBn } = useLanguage();

  React.useEffect(() => {
    if (!event) return;
    // Lock background page scroll while event modal is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [event, onClose]);

  if (!event || typeof document === 'undefined') return null;

  const startDate = new Date(event.startTime);
  const endDate = new Date(event.endTime);

  const formattedDate = startDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedTime = `${startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  // Real-life time check: If event has ended in the real world or is marked COMPLETED, it is closed
  const now = new Date();
  const eventEndTime = new Date(event.endTime || event.startTime);
  const isPast = eventEndTime.getTime() <= now.getTime();
  const isCompleted = event.status === 'COMPLETED' || isPast;
  const isApproved = event.status === 'APPROVED' && !isPast;
  const effectiveStatus = (event.status === 'APPROVED' && isPast) ? 'COMPLETED' : event.status;
  const coverImage = getEventCoverImage(event);

  return createPortal(
    <div
      onClick={onClose}
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md cursor-pointer select-none overscroll-contain"
      style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--surface)] text-[var(--text)] rounded-[10px] max-w-2xl w-full border border-[var(--border)] overflow-hidden cursor-default shadow-2xl"
      >
        {/* Cover Image Banner */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-[var(--surface-alt)] border-b border-[var(--border)]">
          <img
            src={coverImage}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        </div>

        {/* Header bar */}
        <div className="bg-[var(--surface-alt)] p-5 border-b border-[var(--border)] relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-[4px] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <TypeBadge type={event.eventType} />
            <StatusBadge status={effectiveStatus} />
          </div>

          <h2 className="text-xl font-heading font-semibold text-[var(--text)] leading-snug">{event.title}</h2>
          <p className="text-[var(--muted)] text-xs mt-1">
            Organized by <span className="font-medium text-[var(--text)]">{event.club?.clubName}</span>
          </p>
        </div>

        {/* Content body */}
        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Key details bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[var(--surface-alt)] p-3 rounded-[6px] border border-[var(--border)] text-xs">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[var(--primary)] shrink-0" strokeWidth={1.5} />
              <div>
                <span className="block font-medium text-[var(--text)] font-mono">{formattedDate}</span>
                <span className="text-[var(--muted)] text-[11px] font-mono">{formattedTime}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[var(--primary)] shrink-0" strokeWidth={1.5} />
              <div>
                <span className="block font-medium text-[var(--text)]">{event.venue?.venueName || 'Campus Venue'}</span>
                <span className="text-[var(--muted)] text-[11px]">{event.venue?.location || 'Main Campus'}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] mb-1.5">About This Event</h4>
            <p className="text-[var(--text)] text-sm leading-relaxed whitespace-pre-line">
              {event.description || 'Join this campus event to connect with peers, enhance your skills, and participate in campus activities.'}
            </p>
          </div>

          {/* Workshop Details if available */}
          {event.workshop && (
            <div className="p-3.5 bg-[var(--surface-alt)] rounded-[6px] border border-[var(--border)] space-y-2">
              <div className="flex items-center gap-2 text-[var(--text)] font-medium text-xs font-heading">
                <Mic className="w-3.5 h-3.5 text-[var(--primary)]" strokeWidth={1.5} />
                Featured Speaker & Syllabus
              </div>

              <div className="text-xs space-y-1">
                <p className="text-[var(--text)]">
                  <span className="text-[var(--muted)]">Speaker: </span>
                  <span className="font-medium">{event.workshop.speakerName}</span>
                </p>
                {event.workshop.speakerBio && (
                  <p className="text-[var(--muted)] text-[11px]">
                    <span>Bio: </span>
                    {event.workshop.speakerBio}
                  </p>
                )}
                {event.workshop.prerequisites && (
                  <p className="text-[var(--text)] bg-[var(--surface)] p-2 rounded-[4px] border border-[var(--border)] text-[11px] mt-1.5">
                    <span className="font-medium">Prerequisites: </span>
                    {event.workshop.prerequisites}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Venue & Capacity specs */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[var(--surface-alt)] rounded-[6px] border border-[var(--border)] text-xs">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.5} />
              <span className="text-[var(--muted)]">Registered:</span>
              <strong className="text-[var(--text)] font-mono">{event._count?.registrations ?? 0} attendees</strong>
            </div>

            {event.venue?.capacity && (
              <div className="text-[var(--muted)]">
                Venue Seating: <strong className="text-[var(--text)] font-mono">{event.venue.capacity} seats</strong>
              </div>
            )}

            {event.averageRating && (
              <div className="flex items-center gap-1 text-[var(--text)] font-mono text-[11px] bg-[var(--surface)] px-2 py-0.5 rounded-[4px] border border-[var(--border)]">
                <Star className="w-3 h-3 text-[var(--highlight)] fill-current" strokeWidth={1.5} />
                <span>{event.averageRating} average rating</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal footer actions */}
        <div className="p-4 bg-[var(--surface-alt)] border-t border-[var(--border)] flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            {t('Close')}
          </button>

          {isAdmin && (onEdit || onApprove) ? (
            <div className="flex items-center gap-2">
              {event.status === 'PENDING' && !isPast && onApprove && (
                <button
                  type="button"
                  onClick={() => {
                    onApprove(event);
                    onClose();
                  }}
                  className="btn-approve-hover flex items-center gap-1.5 text-xs py-2 px-3.5 rounded-[4px] font-medium border border-[var(--status-approved-text)]/35 bg-[var(--status-approved-bg)] text-[var(--status-approved-text)] cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{isBn ? 'অনুমোদন করুন' : 'Approve'}</span>
                </button>
              )}
              {onEdit && (
                <button
                  onClick={() => {
                    onClose();
                    onEdit(event);
                  }}
                  className="btn-primary flex items-center gap-1.5 text-xs py-2 px-3.5"
                >
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{t('Edit Event', 'Edit Event')}</span>
                </button>
              )}
            </div>
          ) : isCompleted ? (
            <span className="px-3.5 py-1.5 rounded-[4px] bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)] text-xs font-mono font-medium select-none">
              {t('Closed')}
            </span>
          ) : isRegistered ? (
            <div className="btn-registered-badge flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] text-xs font-mono font-medium shadow-xs select-none">
              <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} />
              <span>{t('Registered')}</span>
            </div>
          ) : !isAdmin && isApproved && onRegister ? (
            <button
              onClick={() => {
                onRegister(event);
                onClose();
              }}
              className="btn-primary btn-register-card flex items-center gap-2"
            >
              <Ticket className="w-3.5 h-3.5" strokeWidth={1.5} />
              {t('Get Digital Entry Pass', 'Get Digital Entry Pass')}
            </button>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
};
