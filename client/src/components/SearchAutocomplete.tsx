import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Building2, Calendar, Mic, Search, X } from 'lucide-react';
import { Club, EventItem } from '../types';
import { useLanguage } from '../context/LanguageContext';

export interface SearchSuggestion {
  id: string;
  kind: 'CLUB' | 'EVENT' | 'SPEAKER';
  label: string;
  sublabel?: string;
  value: string;
}

interface SearchAutocompleteProps {
  value: string;
  onChange: (nextValue: string) => void;
  clubs: Club[];
  events: EventItem[];
  placeholder?: string;
}

const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const scoreMatch = (label: string, query: string, sublabel = ''): number => {
  const l = label.toLowerCase();
  const q = query.toLowerCase();
  if (l.startsWith(q)) return 0;
  if (new RegExp(`(?:^|\\s|\\(|-|/)${escapeRegExp(q)}`, 'i').test(label)) return 1;
  if (l.includes(q)) return 2;
  if (sublabel.toLowerCase().includes(q)) return 3;
  return 99;
};

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  value,
  onChange,
  clubs,
  events,
  placeholder,
}) => {
  const { isBn } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = value.trim();

  const suggestions = useMemo<SearchSuggestion[]>(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    const candidates: Array<SearchSuggestion & { score: number; order: number }> = [];
    const seen = new Set<string>();

    // 1. Clubs (prioritized for club search autocomplete)
    clubs.forEach((club) => {
      const dept = club.department?.departmentName || '';
      const score = scoreMatch(club.clubName, q, dept);
      if (score < 99) {
        const key = `CLUB:${club.clubName.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push({
            id: `club-${club.id}`,
            kind: 'CLUB',
            label: club.clubName,
            sublabel: dept || undefined,
            value: club.clubName,
            score,
            order: 0,
          });
        }
      }
    });

    // 2. Events & Workshops
    events.forEach((ev) => {
      const clubName = ev.club?.clubName || '';
      const eventMeta = [clubName, ev.eventType].filter(Boolean).join(' · ');
      const score = scoreMatch(ev.title, q, eventMeta);
      if (score < 99) {
        const key = `EVENT:${ev.title.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push({
            id: `event-${ev.id}`,
            kind: 'EVENT',
            label: ev.title,
            sublabel: eventMeta || undefined,
            value: ev.title,
            score,
            order: 1,
          });
        }
      }

      // 3. Speakers
      const speaker = ev.workshop?.speakerName?.trim();
      if (speaker) {
        const spScore = scoreMatch(speaker, q, ev.title);
        if (spScore < 99) {
          const spKey = `SPEAKER:${speaker.toLowerCase()}`;
          if (!seen.has(spKey)) {
            seen.add(spKey);
            candidates.push({
              id: `speaker-${ev.id}-${speaker}`,
              kind: 'SPEAKER',
              label: speaker,
              sublabel: ev.title,
              value: speaker,
              score: spScore,
              order: 2,
            });
          }
        }
      }
    });

    return candidates
      .sort((a, b) => a.score - b.score || a.order - b.order || a.label.localeCompare(b.label))
      .slice(0, 8);
  }, [query, clubs, events]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const showDropdown = isOpen && query.length > 0 && suggestions.length > 0;

  const selectSuggestion = (item: SearchSuggestion) => {
    onChange(item.value);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) {
      if (e.key === 'Escape') setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const renderHighlightedText = (text: string) => {
    if (!query) return text;
    const matchIndex = text.toLowerCase().indexOf(query.toLowerCase());
    if (matchIndex === -1) return text;
    const before = text.slice(0, matchIndex);
    const match = text.slice(matchIndex, matchIndex + query.length);
    const after = text.slice(matchIndex + query.length);
    return (
      <>
        {before}
        <mark className="bg-transparent text-[var(--primary)] font-semibold">{match}</mark>
        {after}
      </>
    );
  };

  const getKindBadge = (kind: SearchSuggestion['kind']) => {
    if (kind === 'CLUB') return isBn ? 'ক্লাব' : 'Club';
    if (kind === 'SPEAKER') return isBn ? 'বক্তা' : 'Speaker';
    return isBn ? 'ইভেন্ট' : 'Event';
  };

  const renderKindIcon = (kind: SearchSuggestion['kind']) => {
    if (kind === 'CLUB') return <Building2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" strokeWidth={1.6} />;
    if (kind === 'SPEAKER') return <Mic className="w-3.5 h-3.5 text-[var(--highlight)] shrink-0" strokeWidth={1.6} />;
    return <Calendar className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" strokeWidth={1.6} />;
  };

  return (
    <div ref={containerRef} className="relative">
      <Search
        className="w-3.5 h-3.5 text-[var(--muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
        strokeWidth={1.5}
      />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={showDropdown}
        aria-autocomplete="list"
        aria-controls={showDropdown ? listboxId : undefined}
        aria-activedescendant={
          showDropdown && activeIndex >= 0 && suggestions[activeIndex]
            ? `${listboxId}-opt-${activeIndex}`
            : undefined
        }
        placeholder={placeholder}
        value={value}
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className="w-full pl-8 pr-7 py-1.5 text-xs font-sans text-[var(--text)] placeholder:text-[var(--muted)]"
        autoComplete="off"
      />
      {value && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onChange('');
            setIsOpen(false);
            setActiveIndex(-1);
            inputRef.current?.focus();
          }}
          aria-label={isBn ? 'অনুসন্ধান মুছুন' : 'Clear search'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-[4px] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" strokeWidth={1.75} />
        </button>
      )}

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.22)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.65)] overflow-hidden"
        >
          <div className="max-h-64 overflow-y-auto py-1 divide-y divide-[var(--border)]/40">
            {suggestions.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  id={`${listboxId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectSuggestion(item);
                  }}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--surface-alt)] text-[var(--text)]'
                      : 'hover:bg-[var(--surface-alt)]/70 text-[var(--text)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-[6px] bg-[var(--surface-alt)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      {renderKindIcon(item.kind)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text)] truncate leading-snug">
                        {renderHighlightedText(item.label)}
                      </p>
                      {item.sublabel && (
                        <p className="text-[10px] font-mono text-[var(--muted)] truncate mt-0.5">
                          {item.sublabel}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-[4px] border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)]">
                    {getKindBadge(item.kind)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="px-3 py-1.5 bg-[var(--surface-alt)]/70 border-t border-[var(--border)] flex items-center justify-between text-[10px] font-mono text-[var(--muted)]">
            <span>
              {suggestions.length} {isBn ? 'টি সাজেশন' : suggestions.length === 1 ? 'suggestion' : 'suggestions'}
            </span>
            <span className="hidden sm:inline">↑↓ {isBn ? 'নির্বাচন' : 'navigate'} · Enter · Esc</span>
          </div>
        </div>
      )}
    </div>
  );
};
