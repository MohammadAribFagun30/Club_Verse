import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { EventItem, Club, Venue } from '../types';
import { apiClubs, apiVenues, apiEvents } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { X, Mic, Edit3, Trash2, Calendar, MapPin, Building2 } from 'lucide-react';

interface EditEventModalProps {
  event: EventItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const formatLocalDate = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatLocalTime = (d: Date) => {
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const EditEventModal: React.FC<EditEventModalProps> = ({ event, onClose, onSuccess }) => {
  const { t, isBn } = useLanguage();
  const toast = useToast();

  React.useEffect(() => {
    if (!event) return;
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

  const [clubs, setClubs] = useState<Club[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  const [form, setForm] = useState({
    clubId: '',
    venueId: '',
    title: '',
    description: '',
    eventType: 'WORKSHOP',
    startDate: '',
    startTime: '10:00',
    endDate: '',
    endTime: '14:00',
    speakerName: '',
    speakerBio: '',
    prerequisites: '',
  });

  useEffect(() => {
    apiClubs.getAll().then(setClubs).catch(() => {});
    apiVenues.getAll().then(setVenues).catch(() => {});
  }, []);

  useEffect(() => {
    if (event) {
      const s = new Date(event.startTime);
      const e = new Date(event.endTime || event.startTime);

      const sDate = !isNaN(s.getTime()) ? formatLocalDate(s) : '';
      const sTime = !isNaN(s.getTime()) ? formatLocalTime(s) : '10:00';

      const eDate = !isNaN(e.getTime()) ? formatLocalDate(e) : '';
      const eTime = !isNaN(e.getTime()) ? formatLocalTime(e) : '14:00';

      setForm({
        clubId: event.clubId ? String(event.clubId) : '',
        venueId: event.venueId ? String(event.venueId) : '',
        title: event.title || '',
        description: event.description || '',
        eventType: event.eventType || 'WORKSHOP',
        startDate: sDate,
        startTime: sTime,
        endDate: eDate,
        endTime: eTime,
        speakerName: event.workshop?.speakerName || '',
        speakerBio: event.workshop?.speakerBio || '',
        prerequisites: event.workshop?.prerequisites || '',
      });
    }
  }, [event]);

  if (!event || typeof document === 'undefined') return null;

  const isWorkshop = form.eventType === 'WORKSHOP';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clubId || !form.title || !form.startDate) {
      toast.error(isBn ? 'সব প্রয়োজনীয় তথ্য পূরণ করুন' : 'Please fill in all required fields.');
      return;
    }

    let start = new Date(`${form.startDate}T${form.startTime}:00`);
    const endDateStr = form.endDate || form.startDate;
    let end = new Date(`${endDateStr}T${form.endTime}:00`);

    if (isNaN(start.getTime())) {
      start = new Date(event.startTime);
    }
    if (isNaN(end.getTime())) {
      end = new Date(event.endTime || event.startTime);
    }

    // Auto-fix if end is before or equal to start (e.g. 8:00 PM to 12:30 AM next day)
    if (end <= start) {
      const nextDay = new Date(start);
      nextDay.setDate(nextDay.getDate() + 1);
      const nextDayStr = formatLocalDate(nextDay);
      const adjustedEnd = new Date(`${nextDayStr}T${form.endTime}:00`);
      if (adjustedEnd > start) {
        end = adjustedEnd;
      } else {
        end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
      }
    }

    setSubmitting(true);
    try {
      const payload: any = {
        clubId: Number(form.clubId),
        venueId: form.venueId ? Number(form.venueId) : null,
        title: form.title.trim(),
        description: form.description?.trim() || undefined,
        eventType: form.eventType,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      };

      if (isWorkshop && form.speakerName.trim()) {
        payload.workshop = {
          speakerName: form.speakerName.trim(),
          speakerBio: form.speakerBio?.trim() || undefined,
          prerequisites: form.prerequisites?.trim() || undefined,
        };
      }

      await apiEvents.update(event.id, payload);
      toast.success(isBn ? 'ইভেন্ট সফলভাবে আপডেট করা হয়েছে!' : 'Event updated successfully!');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err?.message || (isBn ? 'ইভেন্ট আপডেট করতে সমস্যা হয়েছে' : 'Failed to update event.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(isBn ? 'আপনি কি নিশ্চিত যে এই ইভেন্টটি মুছে ফেলতে চান?' : 'Are you sure you want to delete this event?')) {
      return;
    }

    setDeleting(true);
    try {
      await apiEvents.delete(event.id);
      toast.success(isBn ? 'ইভেন্ট সফলভাবে মুছে ফেলা হয়েছে' : 'Event deleted successfully.');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err?.message || (isBn ? 'ইভেন্ট মুছতে সমস্যা হয়েছে' : 'Failed to delete event.'));
    } finally {
      setDeleting(false);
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
        className="relative bg-[var(--surface)] rounded-[10px] max-w-xl w-full border border-[var(--border)] overflow-hidden text-[var(--text)] cursor-default shadow-2xl"
      >
        {/* Header */}
        <div className="bg-[var(--surface-alt)] p-4 sm:p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[6px] bg-[var(--primary)] text-[var(--primary-contrast)] flex items-center justify-center">
              <Edit3 className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-base sm:text-lg text-[var(--text)]">
                {isBn ? 'ইভেন্ট সম্পাদনা ও আপডেট' : 'Edit & Update Event'}
              </h3>
              <p className="text-xs text-[var(--muted)] font-mono">
                ID: #{event.id} • {event.club?.clubName || 'Campus Club'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[4px] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-[var(--text)] mb-1">
              {isBn ? 'ইভেন্টের নাম *' : 'Event Title *'}
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px] focus:outline-none focus:border-[var(--primary)]"
              placeholder="e.g. Modern Web Development Workshop"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-[var(--text)] mb-1">
              {isBn ? 'ইভেন্টের বিবরণ' : 'Description'}
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px] focus:outline-none focus:border-[var(--primary)] resize-none"
              placeholder={isBn ? 'ইভেন্ট সম্পর্কে সংক্ষেপে লিখুন...' : 'Details about the event, objectives, and agenda...'}
            />
          </div>

          {/* Event Type & Organizing Club */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text)] mb-1">
                {isBn ? 'ইভেন্টের ধরন' : 'Event Type'}
              </label>
              <select
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px]"
              >
                <option value="WORKSHOP">Workshop</option>
                <option value="HACKATHON">Hackathon</option>
                <option value="SEMINAR">Seminar</option>
                <option value="COMPETITION">Competition</option>
                <option value="SOCIAL">Social / Networking</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text)] mb-1 flex items-center gap-1">
                <Building2 className="w-3 h-3 text-[var(--muted)]" />
                {isBn ? 'আয়োজক ক্লাব *' : 'Organizing Club *'}
              </label>
              <select
                required
                value={form.clubId}
                onChange={(e) => setForm({ ...form, clubId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px]"
              >
                <option value="">{isBn ? 'ক্লাব নির্বাচন করুন' : 'Select Club'}</option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.clubName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Venue Selection */}
          <div>
            <label className="block text-xs font-medium text-[var(--text)] mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[var(--muted)]" />
              {isBn ? 'ভেন্যু / অডিটোরিয়াম' : 'Campus Venue'}
            </label>
            <select
              value={form.venueId}
              onChange={(e) => setForm({ ...form, venueId: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px]"
            >
              <option value="">{isBn ? 'ভেন্যু নির্ধারণ করুন (ঐচ্ছিক)' : 'Select Venue (Optional)'}</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.venueName} (Cap: {v.capacity})
                </option>
              ))}
            </select>
          </div>

          {/* Start Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text)] mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[var(--muted)]" />
                {isBn ? 'শুরুর তারিখ *' : 'Start Date *'}
              </label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px] font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text)] mb-1">
                {isBn ? 'শুরুর সময়' : 'Start Time'}
              </label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px] font-mono"
              />
            </div>
          </div>

          {/* End Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text)] mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[var(--muted)]" />
                {isBn ? 'সমাপ্তির তারিখ *' : 'End Date *'}
              </label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px] font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text)] mb-1">
                {isBn ? 'সমাপ্তির সময়' : 'End Time'}
              </label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px] font-mono"
              />
            </div>
          </div>

          {/* Workshop Details if applicable */}
          {isWorkshop && (
            <div className="p-3 bg-[var(--surface-alt)] rounded-[6px] border border-[var(--border)] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text)]">
                <Mic className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>{isBn ? 'ওয়ার্কশপ ও স্পিকার তথ্য' : 'Workshop & Speaker Info'}</span>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[var(--muted)] mb-1">
                  {isBn ? 'স্পিকারের নাম' : 'Speaker Name'}
                </label>
                <input
                  type="text"
                  value={form.speakerName}
                  onChange={(e) => setForm({ ...form, speakerName: e.target.value })}
                  placeholder="e.g. John Doe, Senior Architect"
                  className="w-full px-3 py-1.5 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[var(--muted)] mb-1">
                  {isBn ? 'স্পিকারের পরিচিতি' : 'Speaker Bio'}
                </label>
                <input
                  type="text"
                  value={form.speakerBio}
                  onChange={(e) => setForm({ ...form, speakerBio: e.target.value })}
                  placeholder="e.g. 10+ yrs in Cloud Computing"
                  className="w-full px-3 py-1.5 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[var(--muted)] mb-1">
                  {isBn ? 'পূর্বশর্ত / রিকোয়ারমেন্টস' : 'Prerequisites'}
                </label>
                <input
                  type="text"
                  value={form.prerequisites}
                  onChange={(e) => setForm({ ...form, prerequisites: e.target.value })}
                  placeholder="e.g. Bring laptop with Node.js installed"
                  className="w-full px-3 py-1.5 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-[4px]"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={deleting || submitting}
              onClick={handleDelete}
              className="text-xs px-3 py-2 rounded-[4px] border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{isBn ? 'মুছে ফেলুন' : 'Delete'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary text-xs py-2 px-3.5"
              >
                {t('Cancel')}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary text-xs py-2 px-4 disabled:opacity-60 flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{submitting ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'আপডেট করুন' : 'Save Changes')}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
