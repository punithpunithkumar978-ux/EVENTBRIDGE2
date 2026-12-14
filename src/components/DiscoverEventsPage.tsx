import React, { useMemo, useState } from 'react';
import { Calendar, Filter, MapPin, Search, ShieldCheck } from 'lucide-react';
import { DEFAULT_ROLES, EVENT_CATEGORIES } from '../data/roles';
import { AppRoute, EventFormat, EventItem } from '../types/domain';
import { EditorialImage } from './EditorialGraphics';

interface DiscoverEventsPageProps {
  events: EventItem[];
  initialCategory?: string;
  initialRole?: string;
  onNavigate: (route: AppRoute) => void;
  onSelectEvent: (event: EventItem) => void;
}

export const DiscoverEventsPage: React.FC<DiscoverEventsPageProps> = ({
  events,
  initialCategory = 'All',
  initialRole = '',
  onNavigate,
  onSelectEvent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [selectedFormat, setSelectedFormat] = useState<'all' | EventFormat>('all');
  const [locationQuery, setLocationQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState(initialRole);
  const [upcomingOnly, setUpcomingOnly] = useState(false);

  const filteredEvents = useMemo(() => {
    const nowIso = new Date().toISOString().slice(0, 10);
    return events.filter((ev) => {
      if (ev.status !== 'published') return false;
      if (
        searchQuery.trim() &&
        !ev.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
        !ev.organizationName.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (selectedCategory !== 'All' && ev.category !== selectedCategory) return false;
      if (selectedFormat !== 'all' && ev.format !== selectedFormat) return false;
      if (
        locationQuery.trim() &&
        !ev.location.toLowerCase().includes(locationQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (roleFilter) {
        const matchesSkill = ev.requiredSkills.some((s) =>
          s.toLowerCase().includes(roleFilter.toLowerCase())
        );
        const matchesDesc = ev.description.toLowerCase().includes(roleFilter.toLowerCase());
        if (!matchesSkill && !matchesDesc) return false;
      }
      if (upcomingOnly && ev.startDate < nowIso) return false;
      return true;
    });
  }, [events, searchQuery, selectedCategory, selectedFormat, locationQuery, roleFilter, upcomingOnly]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedFormat('all');
    setLocationQuery('');
    setRoleFilter('');
    setUpcomingOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <section className="bg-[#F5A623] border-y border-[#101010] py-12 sm:py-16 mb-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#291713] mb-2">
            Event Directory
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-[clamp(2.5rem,5vw,4.2rem)] leading-[0.95] uppercase text-[#101010]">
                DISCOVER EVENTS & TEAM OPENINGS
              </h1>
              <p className="text-sm sm:text-base text-[#291713] max-w-2xl mt-3 font-medium">
                Filter live published events across colleges, startups, NGOs, and tech communities.
                Register as an attendee or apply directly for an event-team role.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('organizations')}
              className="px-6 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors whitespace-nowrap shrink-0"
            >
              Publish an Event
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Search & Filter Toolbar */}
        <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-5 sm:p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-5">
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-[#252525]/60 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by event name or organizer..."
                aria-label="Search events by name or organizer"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              />
            </div>

            <div className="md:col-span-3 relative">
              <MapPin
                className="w-4 h-4 text-[#252525]/60 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="City, campus, or region..."
                aria-label="Filter by location"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value as 'all' | EventFormat)}
                aria-label="Filter by event format"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              >
                <option value="all">All Formats</option>
                <option value="offline">In-Person / Offline</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by event role"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              >
                <option value="">Any Role</option>
                {DEFAULT_ROLES.map((r) => (
                  <option key={r.id} value={r.title}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#291713]/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#291713] mr-1">
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                Categories:
              </span>
              {['All', ...EVENT_CATEGORIES].map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#101010] text-[#FFB52E]'
                        : 'bg-[#F1E9D8] text-[#101010] hover:bg-[#F5A623]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#101010] cursor-pointer">
                <input
                  type="checkbox"
                  checked={upcomingOnly}
                  onChange={(e) => setUpcomingOnly(e.target.checked)}
                  className="accent-[#BC382A] w-4 h-4"
                />
                <span>Upcoming events only</span>
              </label>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline whitespace-nowrap"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => (
              <article
                key={ev.id}
                className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#101010] transition-colors"
              >
                <div>
                  <div className="h-44 bg-[#291713]">
                    <EditorialImage
                      src={ev.coverImageUrl || ''}
                      alt={ev.title}
                      fallbackTitle={ev.category}
                      fallbackVariant="dark"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[#252525]/80 mb-2">
                      <span className="font-semibold text-[#BC382A]">{ev.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize">{ev.format}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{ev.startDate}</span>
                    </div>
                    <h2 className="font-display text-2xl uppercase text-[#101010] mb-2">
                      {ev.title}
                    </h2>
                    <p className="text-sm text-[#252525] line-clamp-2 mb-3">{ev.description}</p>
                    <p className="text-xs text-[#252525]/80 flex items-center gap-1.5 flex-wrap">
                      <span>{ev.organizationName}</span>
                      {ev.organizationVerified && (
                        <ShieldCheck
                          className="w-3.5 h-3.5 text-[#16A34A]"
                          aria-label="Verified Organization"
                        />
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{ev.location}</span>
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-[#291713]/12 flex items-center justify-between">
                  <span className="text-xs font-mono tabular-nums font-semibold text-[#101010]">
                    {ev.totalOpenings} Openings · {ev.registrationOpen ? 'Open' : 'Reg Closed'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline"
                  >
                    Event Details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-10 text-center max-w-3xl mx-auto">
            <Calendar className="w-8 h-8 text-[#BC382A] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-3xl uppercase text-[#101010] mb-2">
              {events.length === 0 ? 'NO PUBLISHED EVENTS IN DIRECTORY YET' : 'NO MATCHING EVENTS'}
            </h2>
            <p className="text-sm sm:text-base text-[#252525] max-w-xl mx-auto mb-6 leading-relaxed">
              {events.length === 0
                ? 'Published events from registered organizations appear here live from Cloud Firestore once published. Switch to an Organization account to post the first event.'
                : 'No published events match your active filters. Adjust your category, format, role, or location filters to view more opportunities.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {events.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-5 py-2.5 border border-[#101010] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#F1E9D8]"
                >
                  Clear All Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="px-6 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
              >
                Create Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
