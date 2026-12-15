import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { EventItem } from '../types';
import { apiEvents } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

interface CancelEventModalProps {
  event: EventItem;
  onClose: () => void;
  onSuccess: (deletedEventId: number) => void;
}

export const CancelEventModal: React.FC<CancelEventModalProps> = ({
  event,
  onClose,
  onSuccess,
}) => {
  const { isBn } = useLanguage();
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, deleting]);

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await apiEvents.delete(event.id);
      toast.success(
        isBn
          ? 'ইভেন্টটি সফলভাবে বাতিল ও ডিলিট করা হয়েছে।'
          : 'Event cancelled and removed successfully.'
      );
      onSuccess(event.id);
      onClose();
    } catch (err: any) {
      toast.error(
        err?.message ||
          (isBn ? 'ইভেন্ট ডিলিট করা যায়নি।' : 'Failed to remove event.')
      );
    } finally {
      setDeleting(false);
    }
  };

  const formattedDate = new Date(event.startTime).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onClick={() => !deleting && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative bg-[var(--surface)] rounded-[10px] max-w-md w-full border border-[var(--border)] overflow-hidden text-[var(--text)] shadow-2xl"
      >
        <div className="bg-[var(--surface-alt)] p-4 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[6px] bg-[var(--status-rejected-bg)] text-[var(--status-rejected-text)] border border-[var(--status-rejected-text)]/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-base text-[var(--text)]">
                {isBn ? 'ইভেন্ট বাতিল ও ডিলিট' : 'Cancel & Delete Event'}
              </h3>
              <p className="text-[11px] font-mono text-[var(--muted)]">
                {isBn ? 'নিশ্চিতকরণ প্রয়োজন' : 'Confirmation required'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="p-1.5 rounded-[4px] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
            {isBn
              ? 'আপনি কি নিশ্চিতভাবে এই ইভেন্টটি ডিলিট করে বাতিল করতে চান?'
              : 'Are you sure you want to delete and cancel this event?'}
          </p>

          <div className="p-3 rounded-[6px] bg-[var(--surface-alt)] border border-[var(--border)] space-y-1">
            <p className="font-heading font-semibold text-sm text-[var(--text)] leading-snug">
              {event.title}
            </p>
            <p className="text-[11px] font-mono text-[var(--muted)]">
              {event.club?.clubName || 'Campus Club'} · {formattedDate}
            </p>
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {isBn
              ? 'কনফার্ম করলে ইভেন্টটি স্থায়ীভাবে মুছে যাবে এবং তালিকা থেকে সরিয়ে ফেলা হবে।'
              : 'Confirming will permanently remove this event and its associated registrations from the system.'}
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              disabled={deleting}
              onClick={onClose}
              className="btn-secondary text-xs py-2 px-4 rounded-[6px] cursor-pointer disabled:opacity-50"
            >
              {isBn ? 'না, রাখুন' : 'Keep Event'}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="text-xs py-2 px-4 rounded-[6px] font-medium bg-[#DC2626] hover:bg-[#B91C1C] text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>
                {deleting
                  ? isBn
                    ? 'মুছে ফেলা হচ্ছে...'
                    : 'Removing...'
                  : isBn
                    ? 'কনফার্ম ও ডিলিট'
                    : 'Confirm & Delete'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
