import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { apiFeedback } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { X, Star, ShieldCheck } from 'lucide-react';

interface FeedbackModalProps {
  eventId: number | null;
  eventTitle: string;
  onClose: () => void;
  onSuccess: (submittedEventId: number) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  eventId,
  eventTitle,
  onClose,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comments, setComments] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const toast = useToast();
  const { isBn } = useLanguage();

  React.useEffect(() => {
    if (!eventId) return;
    // Lock background page scroll while feedback modal is open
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
  }, [eventId, onClose]);

  if (!eventId || typeof document === 'undefined') return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFeedback.submit({
        eventId,
        rating,
        comments: comments.trim() ? comments.trim() : undefined,
      });
      toast.success(isBn ? 'ধন্যবাদ! আপনার ফিডব্যাক বেনামীভাবে রেকর্ড করা হয়েছে।' : 'Thank you! Your feedback has been recorded anonymously.');
      onSuccess(eventId);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const ratingLabel = (r: number) => {
    switch (r) {
      case 5: return 'Outstanding (5/5)';
      case 4: return 'Very Good (4/5)';
      case 3: return 'Average / Fair (3/5)';
      case 2: return 'Needs Improvement (2/5)';
      case 1: return 'Poor Experience (1/5)';
      default: return '';
    }
  };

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
        className="relative bg-[var(--surface)] rounded-[10px] max-w-md w-full max-h-[92vh] overflow-y-auto overscroll-contain border border-[var(--border)] text-[var(--text)] cursor-default shadow-2xl"
      >
        <div className="p-5 border-b border-[var(--border)] relative bg-[var(--surface-alt)]">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-7 h-7 rounded-[4px] bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-1.5 mb-1 text-[var(--primary)] text-[10px] font-mono uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
            100% Anonymous Feedback Protocol
          </div>
          <h3 className="font-heading font-semibold text-base text-[var(--text)]">{eventTitle}</h3>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Your review contributes 30% to the organizing club's annual score.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Star Rating Selector */}
          <div className="text-center space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] block">
              Rate Your Experience
            </label>
            <div className="flex items-center justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const activeValue = hoverRating || rating;
                const filled = activeValue >= star;
                return (
                  <button
                    type="button"
                    key={star}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors duration-150 ${
                        filled
                          ? 'fill-[#D97706] text-[#D97706] dark:fill-[#F59E0B] dark:text-[#F59E0B]'
                          : 'text-[#C8C8C8] dark:text-[#334155]'
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-mono font-medium text-[#B45309] dark:text-[#FBBF24] block">
              {ratingLabel(hoverRating || rating)}
            </span>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-xs font-medium text-[var(--text)] mb-1">
              Constructive Comments / Key Takeaways
            </label>
            <textarea
              rows={3}
              placeholder="What went well? Any suggestions for future sessions?"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)] font-sans"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary text-xs py-1.5 px-4 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Anonymous Review'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
