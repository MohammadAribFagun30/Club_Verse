import React from 'react';
import { EventItem } from '../types';
import { StatusBadge, TypeBadge } from './Badge';
import { Calendar, Check, CheckCircle2, Edit3, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getEventCoverImage } from '../utils/eventCover';

interface EventCardProps {
  event: EventItem;
  onSelect: (event: EventItem) => void;
  onRegister?: (event: EventItem) => void;
  onEdit?: (event: EventItem) => void;
  onApprove?: (event: EventItem) => void;
  onCancel?: (event: EventItem) => void;
  isRegistered?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onSelect,
  onRegister,
  onEdit,
  onApprove,
  onCancel,
  isRegistered = false,
}) => {
  const { isAdmin } = useAuth();
  const { t, isBn } = useLanguage();
  const startDate = new Date(event.startTime);
  const formattedDate = startDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = startDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  // Real-life time check: If event has ended in the real world or is marked COMPLETED, it is closed
  const now = new Date();
  const eventEndTime = new Date(event.endTime || event.startTime);
  const isPast = eventEndTime.getTime() <= now.getTime();
  const isCompleted = event.status === 'COMPLETED';
  const isClosed = isCompleted || isPast || event.status === 'CANCELLED' || event.status === 'REJECTED';
  const effectiveStatus = (event.status === 'APPROVED' && isPast) ? 'COMPLETED' : event.status;
  const canAdminCancel = Boolean(isAdmin && onCancel && !isClosed);
  const coverImage = getEventCoverImage(event);

  return (
    <div className="card-hover-lift bg-[var(--surface)] rounded-[8px] border border-[var(--border)] flex flex-col justify-between overflow-hidden">
      <div>
        {/* Event Cover Thumbnail */}
        <div
          onClick={() => onSelect(event)}
          className="relative h-36 w-full overflow-hidden bg-[var(--surface-alt)] border-b border-[var(--border)] cursor-pointer group"
        >
          <img
            src={coverImage}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
        </div>

        {/* Header & Main Info: Name, Club, Date & Time */}
        <div className="p-5 pb-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <TypeBadge type={event.eventType} />
          <StatusBadge status={effectiveStatus} />
        </div>

        {/* Event Name */}
        <h3
          onClick={() => onSelect(event)}
          className="font-heading font-semibold text-base sm:text-lg text-[var(--text)] hover:text-[var(--primary)] transition-colors cursor-pointer line-clamp-2 leading-snug"
        >
          {event.title}
        </h3>

        {/* Organizing Club Name */}
        <p className="text-xs font-medium text-[var(--primary)] mt-1.5 truncate">
          {event.club?.clubName || t('Campus Club')}
        </p>

        {/* Date & Time */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[var(--border)] text-xs font-mono text-[var(--muted)]">
          <Calendar className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" strokeWidth={1.5} />
          <span className="truncate">{formattedDate} • {formattedTime}</span>
        </div>
        </div>
      </div>

      {/* Admin Quick Approve Banner for Pending Events */}
      {isAdmin && onApprove && event.status === 'PENDING' && !isClosed && (
        <div className="px-5 pb-3">
          <button
            type="button"
            onClick={() => onApprove(event)}
            className="btn-approve-hover w-full text-xs py-1.5 px-3 rounded-[6px] font-medium border border-[var(--status-approved-text)]/35 bg-[var(--status-approved-bg)] text-[var(--status-approved-text)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>{isBn ? 'ইভেন্ট অনুমোদন করুন' : 'Approve Event'}</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div
        className={`px-5 py-3 bg-[var(--surface-alt)]/50 border-t border-[var(--border)] ${canAdminCancel ? 'flex items-center gap-2' : 'grid grid-cols-2 gap-2.5'
          }`}
      >
        <button
          type="button"
          onClick={() => onSelect(event)}
          className={`btn-secondary text-xs py-2 px-2.5 text-center truncate rounded-[6px] ${canAdminCancel ? 'flex-1 min-w-0' : 'w-full'
            }`}
        >
          {t('Details')}
        </button>

        {isClosed ? (
          <button
            type="button"
            disabled
            className="text-xs py-2 px-2.5 w-full text-center truncate rounded-[6px] font-medium bg-[var(--surface-alt)] text-[var(--muted)] border border-[var(--border)] cursor-not-allowed select-none"
          >
            {t('Closed')}
          </button>
        ) : isRegistered ? (
          <div
            className="btn-registered-badge text-xs py-2 px-3 w-full text-center truncate rounded-[6px] font-medium font-mono shadow-xs flex items-center justify-center gap-1 cursor-default select-none"
            title={t('Registered')}
          >
            <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
            <span className="truncate">{t('Registered')}</span>
          </div>
        ) : !isAdmin && onRegister ? (
          <button
            type="button"
            disabled={event.status !== 'APPROVED'}
            onClick={() => onRegister(event)}
            className="btn-primary btn-register-card text-xs py-2 px-3 w-full text-center truncate rounded-[6px] font-medium"
          >
            {t('Register')}
          </button>
        ) : isAdmin ? (
          <button
            type="button"
            onClick={() => (onEdit ? onEdit(event) : onSelect(event))}
            className={`btn-primary text-xs py-2 px-2.5 text-center truncate rounded-[6px] font-medium flex items-center justify-center gap-1.5 cursor-pointer ${canAdminCancel ? 'flex-1 min-w-0' : 'w-full'
              }`}
          >
            <Edit3 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="truncate">{t('Edit', 'Edit')}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(event)}
            className="btn-primary text-xs py-2 px-3 w-full text-center truncate rounded-[6px]"
          >
            {t('View')}
          </button>
        )}

        {canAdminCancel && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(event)}
            className="shrink-0 text-xs py-2 px-2.5 rounded-[6px] font-medium border border-[var(--status-rejected-text)]/35 bg-[var(--status-rejected-bg)]/50 text-[var(--status-rejected-text)] hover:bg-[var(--status-rejected-bg)] flex items-center justify-center gap-1 transition-colors cursor-pointer"
            title={isBn ? 'ইভেন্ট বাতিল করুন' : 'Cancel Event'}
          >
            <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            <span>{isBn ? 'বাতিল' : 'Cancel'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
