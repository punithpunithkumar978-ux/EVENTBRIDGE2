import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  Layers,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { DEFAULT_ROLES, EVENT_CATEGORIES } from '../data/roles';
import { AppRoute, EventItem, OrganizationProfile, UserPublicProfile } from '../types/domain';
import { EditorialImage, InkUnderline, RegistrationMark } from './EditorialGraphics';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectRoleFilter: (roleTitle: string) => void;
  onSelectCategoryFilter: (category: string) => void;
  onSelectEvent: (event: EventItem) => void;
  events: EventItem[];
  talentProfiles: UserPublicProfile[];
  featuredOrgs: OrganizationProfile[];
  dataReady: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectRoleFilter,
  onSelectCategoryFilter,
  onSelectEvent,
  events,
  talentProfiles,
  featuredOrgs,
  dataReady,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(DEFAULT_ROLES[0].id);
  const activeRole = DEFAULT_ROLES.find((r) => r.id === selectedRoleId) || DEFAULT_ROLES[0];

  const matchingEventsCount = events.filter((ev) =>
    ev.requiredSkills.some((s) =>
      activeRole.skills.some((rs) => rs.toLowerCase() === s.toLowerCase())
    )
  ).length;

  const matchingTalentCount = talentProfiles.filter((tp) =>
    tp.preferredRoles.includes(activeRole.title)
  ).length;

  return (
    <div>
      {/* 2–5. HERO SECTION */}
      <section className="relative bg-[#F5A623] text-[#101010] pt-28 sm:pt-32 pb-16 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 eb-halftone-dark opacity-45 pointer-events-none" />
        <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#291713] mb-6">
            <RegistrationMark className="w-4 h-4 text-[#BC382A]" />
            <span>THE PEOPLE BEHIND EVERY GREAT EVENT.</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <h1
                  className="font-display text-[clamp(3.1rem,6.5vw,5.4rem)] leading-[0.94] uppercase text-[#101010] mb-6"
                  style={{ textWrap: 'balance' }}
                >
                  FIND YOUR PEOPLE. BUILD BIGGER EVENTS.
                </h1>
                <InkUnderline className="w-48 h-3.5 mb-7" color="#BC382A" />
                <p className="text-base sm:text-lg text-[#291713] leading-relaxed max-w-xl mb-8 font-medium">
                  EVENTBRIDGE connects individuals with colleges, startups, NGOs, clubs, and
                  organizers—bringing attendee discovery, event-team recruitment, and direct
                  collaboration into one unified platform.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#101010] text-[#F1E9D8] font-bold text-sm uppercase tracking-wider rounded-full hover:bg-[#291713] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Events</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('organizations')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#FFB52E] text-[#101010] border-2 border-[#101010] font-bold text-sm uppercase tracking-wider rounded-full hover:bg-[#F1E9D8] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Post an Event</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full bg-[#291713] p-2.5 sm:p-3 rounded-2xl shadow-[0_22px_50px_rgba(41,23,19,0.28)]">
                <EditorialImage
                  src="/src/assets/images/hero_editorial_stage_1796969994692.jpg"
                  alt="Editorial illustration of event organizers, speakers, stage riggers, and technical mentors building a live event together"
                  fallbackTitle="EVENTBRIDGE STAGE"
                  fallbackVariant="dark"
                  className="w-full h-full min-h-[260px] lg:min-h-[380px] object-cover rounded-xl"
                />
                <div className="mt-3 px-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F1E9D8]/85">
                  <span className="font-semibold uppercase tracking-wider text-[#FFB52E]">
                    Attendees · Crew · Mentors · Speakers
                  </span>
                  <span className="font-mono text-[#F1E9D8]/70">
                    Two Account Flows · One Event Ecosystem
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ABOUT EVENTBRIDGE */}
      <section className="bg-[#F1E9D8] text-[#101010] py-16 sm:py-24 border-b border-[#291713]/15 eb-grain">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5 flex">
              <div className="w-full bg-[#291713] p-2.5 rounded-2xl">
                <EditorialImage
                  src="/src/assets/images/about_community_craft_1796969995897.jpg"
                  alt="Volunteers, lighting crew, and workshop leads preparing a sunlit community hall"
                  fallbackTitle="COMMUNITY CRAFT"
                  fallbackVariant="cream"
                  className="w-full h-full min-h-[280px] object-cover rounded-xl"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-3">
                01. About EVENTBRIDGE
              </p>
              <h2
                className="font-display text-[clamp(2.2rem,4.4vw,3.5rem)] leading-[0.98] uppercase text-[#101010] mb-5"
                style={{ textWrap: 'balance' }}
              >
                GREAT EVENTS ARE BUILT BY VISIBLE TEAMS, NOT LAST-MINUTE SPREADSHEETS.
              </h2>
              <p className="text-base text-[#252525] leading-relaxed mb-6">
                Behind every memorable hackathon, university summit, startup demo day, or NGO
                workshop stands a crew of coordinators, mentors, speakers, and volunteers. Yet
                attendee ticketing and team recruitment usually live in disconnected forms.
              </p>
              <p className="text-base text-[#252525] leading-relaxed mb-8">
                EVENTBRIDGE separates attendee registration from event-team recruitment while giving
                individuals rich skill profiles and giving organizations structured tools to publish
                openings, review applicants, invite collaborators, and run their event teams.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#291713]/15">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#101010] mb-1.5">
                    For Individuals
                  </h3>
                  <p className="text-sm text-[#252525]/85 leading-relaxed">
                    Discover events, register as an attendee, or apply for crew and speaker roles
                    using your public portfolio and skill profile.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#101010] mb-1.5">
                    For Organizations
                  </h3>
                  <p className="text-sm text-[#252525]/85 leading-relaxed">
                    Publish events with custom roles, screen applications, invite verified talent,
                    and assemble dedicated event teams.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LIVE EVENT DISCOVERY */}
      <section className="bg-[#FFFFFF] text-[#101010] py-16 sm:py-24 border-b border-[#291713]/15">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-2">
                02. Live Event Discovery
              </p>
              <h2 className="font-display text-[clamp(2.2rem,4.2vw,3.4rem)] leading-[0.98] uppercase text-[#101010]">
                UPCOMING EVENTS & OPEN TEAM ROLES
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101010] border-b-2 border-[#BC382A] pb-1 hover:text-[#BC382A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Browse Full Directory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-10">
            {EVENT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => {
                  onSelectCategoryFilter(category);
                  onNavigate('discover');
                }}
                className="px-4 py-2 text-xs font-semibold uppercase tracking-wide bg-[#F1E9D8] text-[#101010] rounded-lg border border-[#291713]/15 hover:bg-[#F5A623] hover:border-[#101010] transition-colors whitespace-nowrap shrink-0"
              >
                {category}
              </button>
            ))}
          </div>

          {events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.slice(0, 6).map((ev) => (
                <article
                  key={ev.id}
                  className="bg-[#F1E9D8]/50 border border-[#291713]/15 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#101010] transition-colors"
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
                      <div className="text-xs text-[#252525]/75 mb-2 flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[#BC382A]">{ev.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{ev.format}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{ev.startDate}</span>
                      </div>
                      <h3 className="font-display text-2xl uppercase leading-tight text-[#101010] mb-2">
                        {ev.title}
                      </h3>
                      <p className="text-sm text-[#252525] line-clamp-2 mb-3">{ev.description}</p>
                      <div className="text-xs text-[#252525]/80 flex items-center gap-1.5 flex-wrap">
                        <span>{ev.organizationName}</span>
                        {ev.organizationVerified && (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{ev.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-[#291713]/12 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                    <span className="font-mono tabular-nums text-[#291713]">
                      {ev.totalOpenings} Role Openings
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectEvent(ev)}
                      className="text-[#BC382A] hover:underline"
                    >
                      View Event →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-[#F1E9D8] border border-[#291713]/20 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BC382A] mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>{dataReady ? 'Published Events Feed' : 'Connecting Live Feed'}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl uppercase text-[#101010] mb-2">
                  NO PUBLISHED EVENTS YET
                </h3>
                <p className="text-sm sm:text-base text-[#252525] leading-relaxed">
                  Real events published by organizations appear here automatically from Cloud
                  Firestore. Be the first organization to publish an event or explore the
                  directory filters.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('organizations')}
                  className="px-5 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors whitespace-nowrap"
                >
                  Publish First Event
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="px-5 py-3 border border-[#101010] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFFFFF] transition-colors whitespace-nowrap"
                >
                  Open Event Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. INTERACTIVE ROLE SELECTOR */}
      <section className="relative bg-[#BC382A] text-[#FFFFFF] py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0 eb-halftone-light opacity-25 pointer-events-none" />
        <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB52E] mb-2">
              03. Interactive Role Selector
            </p>
            <h2
              className="font-display text-[clamp(2.3rem,4.5vw,3.6rem)] leading-[0.96] uppercase text-[#FFFFFF] mb-4"
              style={{ textWrap: 'balance' }}
            >
              CHOOSE HOW YOU SHOW UP BEHIND THE SCENES.
            </h2>
            <p className="text-base text-[#F1E9D8]/90 leading-relaxed">
              Select a role to inspect its core responsibilities, in-demand skills, and live
              matches across events and talent. Organizations can also define custom roles when
              publishing events.
            </p>
          </div>

          <div role="tablist" aria-label="Default Event Roles" className="flex flex-wrap gap-2.5 mb-10">
            {DEFAULT_ROLES.map((role) => {
              const selected = role.id === activeRole.id;
              return (
                <button
                  key={role.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wide transition-all whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#101010] text-[#FFB52E] shadow-lg'
                      : 'bg-[#291713]/45 text-[#FFFFFF] border border-[#FFFFFF]/25 hover:bg-[#101010]/70'
                  }`}
                >
                  {role.title}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={activeRole.title}
            className="bg-[#101010] text-[#F1E9D8] rounded-2xl p-6 sm:p-10 border border-[#291713] shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB52E] mb-2">
                  {activeRole.kicker}
                </div>
                <h3 className="font-display text-3xl sm:text-4xl uppercase text-[#FFFFFF] mb-4">
                  {activeRole.title}
                </h3>
                <p className="text-base text-[#F1E9D8]/85 leading-relaxed mb-6 max-w-2xl">
                  {activeRole.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#F1E9D8]/12">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F5A623] mb-3">
                      Core Responsibilities
                    </h4>
                    <ul className="space-y-2.5">
                      {activeRole.responsibilities.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#F1E9D8]/85 leading-relaxed"
                        >
                          <Check className="w-4 h-4 text-[#FFB52E] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F5A623] mb-3">
                      Key Skills & Event Formats
                    </h4>
                    <p className="text-sm text-[#F1E9D8]/90 mb-4 leading-relaxed">
                      <span className="text-[#F1E9D8]/60">Skills: </span>
                      {activeRole.skills.join(' · ')}
                    </p>
                    <p className="text-sm text-[#F1E9D8]/90 mb-6 leading-relaxed">
                      <span className="text-[#F1E9D8]/60">Common Formats: </span>
                      {activeRole.typicalEvents.join(' · ')}
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRoleFilter(activeRole.title);
                          onNavigate('discover');
                        }}
                        className="px-4 py-2.5 bg-[#F5A623] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFB52E] transition-colors whitespace-nowrap"
                      >
                        Find {activeRole.title} Events ({matchingEventsCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRoleFilter(activeRole.title);
                          onNavigate('talent');
                        }}
                        className="px-4 py-2.5 border border-[#F1E9D8]/30 text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#252525] transition-colors whitespace-nowrap"
                      >
                        Browse {activeRole.title} Talent ({matchingTalentCount})
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="bg-[#252525] p-2 rounded-xl border border-[#F1E9D8]/10">
                  <EditorialImage
                    src="/src/assets/images/role_spotlight_graphic_1796969996589.jpg"
                    alt="Geometric editorial print graphic representing event teamwork and spotlight roles"
                    fallbackTitle={activeRole.title}
                    fallbackVariant="red"
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                </div>
                <p className="text-xs text-[#F1E9D8]/70 leading-relaxed">
                  Individuals can select multiple roles in their profile. Organizations can add any
                  of these 8 defaults or create custom roles per event.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. HOW IT WORKS */}
      <section className="bg-[#F1E9D8] text-[#101010] py-16 sm:py-24 border-b border-[#291713]/15">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-2">
              04. How It Works
            </p>
            <h2 className="font-display text-[clamp(2.2rem,4.2vw,3.4rem)] leading-[0.98] uppercase text-[#101010]">
              FOUR CLEAR STEPS FROM PROFILE TO STAGE DAY.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: '01.',
                icon: UserPlus,
                title: 'Choose Your Account Track',
                body: 'Register an Individual account with skills, portfolio links, and preferred roles—or create an Organization account for your college, startup, NGO, or club.',
              },
              {
                step: '02.',
                icon: Compass,
                title: 'Discover or Publish',
                body: 'Individuals filter upcoming online and offline events. Organizations publish structured event pages with attendee registration and custom team roles.',
              },
              {
                step: '03.',
                icon: Layers,
                title: 'Apply, Invite & Review',
                body: 'Attendee signups stay separate from team role applications. Organizers shortlist, accept, or invite talent directly with transparent status tracking.',
              },
              {
                step: '04.',
                icon: Users,
                title: 'Assemble & Coordinate',
                body: 'Accepted members join dedicated event teams with direct participant messaging, role assignment tracking, and real-time notifications.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="pt-6 border-t-2 border-[#101010] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-display text-4xl text-[#BC382A] tabular-nums">
                        {item.step}
                      </span>
                      <Icon className="w-5 h-5 text-[#291713]" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-[#101010] mb-2.5">{item.title}</h3>
                    <p className="text-sm text-[#252525] leading-relaxed">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FOR ORGANIZATIONS */}
      <section className="bg-[#101010] text-[#F1E9D8] py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5A623] mb-3">
                  05. For Organizations & Event Organizers
                </p>
                <h2
                  className="font-display text-[clamp(2.3rem,4.5vw,3.6rem)] leading-[0.96] uppercase text-[#FFFFFF] mb-6"
                  style={{ textWrap: 'balance' }}
                >
                  RECRUIT YOUR CREW WITH THE SAME RIGOR AS YOUR PROGRAM.
                </h2>
                <p className="text-base text-[#F1E9D8]/80 leading-relaxed mb-8">
                  Built for colleges, universities, startups, companies, NGOs, student clubs,
                  communities, and event management teams. Publish events, define custom role
                  questions, invite vetted talent, and manage accepted teams in one workspace.
                </p>

                <div className="space-y-4 mb-8 border-t border-[#F1E9D8]/12 pt-6">
                  {[
                    'Publish draft or live events with custom team roles and application questions',
                    'Keep attendee registration counts separate from crew application pipelines',
                    'Search public talent profiles by skills, college, experience, and availability',
                    'Move candidates through Pending, Under Review, Shortlisted, and Accepted states',
                  ].map((point) => (
                    <div key={point} className="flex items-start gap-3 text-sm text-[#F1E9D8]/90">
                      <Check className="w-4 h-4 text-[#FFB52E] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('organizations')}
                  className="px-6 py-3.5 bg-[#F5A623] text-[#101010] font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full hover:bg-[#FFB52E] transition-colors whitespace-nowrap"
                >
                  Explore Organization Tools
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="px-6 py-3.5 border border-[#F1E9D8]/30 text-[#F1E9D8] font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full hover:bg-[#252525] transition-colors whitespace-nowrap"
                >
                  Register Organization
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full bg-[#291713] p-3 rounded-2xl border border-[#F1E9D8]/10">
                <EditorialImage
                  src="/src/assets/images/org_studio_stage_1796969995685.jpg"
                  alt="Event director studio workstation with stage blueprints, schedule boards, backstage passes, and camera equipment"
                  fallbackTitle="ORGANIZATION STUDIO"
                  fallbackVariant="dark"
                  className="w-full h-full min-h-[280px] object-cover rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. TALENT DISCOVERY PREVIEW */}
      <section className="bg-[#F1E9D8] text-[#101010] py-16 sm:py-24 border-b border-[#291713]/15">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-2">
                06. Talent Discovery Preview
              </p>
              <h2 className="font-display text-[clamp(2.2rem,4.2vw,3.3rem)] leading-[0.98] uppercase text-[#101010]">
                PUBLIC PROFILES BUILT FOR COLLABORATION
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('talent')}
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#101010] border-b-2 border-[#BC382A] pb-1 hover:text-[#BC382A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Talent Directory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {talentProfiles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {talentProfiles.slice(0, 3).map((person) => (
                <div
                  key={person.uid}
                  className="bg-[#FFFFFF] border border-[#291713]/15 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-[#BC382A] font-semibold mb-1">
                      {person.availability} · {person.location}
                    </div>
                    <h3 className="font-display text-2xl uppercase text-[#101010] mb-1">
                      {person.displayName}
                    </h3>
                    <p className="text-sm text-[#252525]/85 mb-4">{person.headline}</p>
                    <p className="text-xs text-[#252525]/75 mb-4">
                      {person.skills.slice(0, 4).join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('talent')}
                    className="text-xs font-bold uppercase tracking-wider text-[#101010] hover:text-[#BC382A] text-left"
                  >
                    View Profile →
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FFFFFF] border border-[#291713]/15 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h3 className="font-display text-2xl sm:text-3xl uppercase text-[#101010] mb-2">
                  OPT-IN PUBLIC TALENT PROFILES
                </h3>
                <p className="text-sm sm:text-base text-[#252525] leading-relaxed">
                  Individuals control exactly which profile details are visible in Explore Talent.
                  Private email addresses and phone numbers are never exposed publicly. Create your
                  individual profile to appear in live directory searches.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="px-6 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors whitespace-nowrap shrink-0"
              >
                Create Your Profile
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 12. FEATURED ORGANIZATIONS */}
      <section className="bg-[#FFFFFF] text-[#101010] py-16 sm:py-20 border-b border-[#291713]/15">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-2">
                07. Featured Organizations
              </p>
              <h2 className="font-display text-[clamp(2.1rem,4vw,3.1rem)] leading-[0.98] uppercase text-[#101010]">
                VERIFIED HOSTS & ORGANIZERS
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#252525]/80 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#BC382A]" />
              <span>Verification badges appear only after completed admin verification</span>
            </div>
          </div>

          {featuredOrgs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredOrgs.map((org) => (
                <div
                  key={org.id}
                  className="bg-[#F1E9D8]/50 border border-[#291713]/15 rounded-xl p-6"
                >
                  <div className="text-xs text-[#252525]/75 mb-1 flex items-center gap-1.5">
                    <span>{org.type} · {org.location}</span>
                    {org.verified && <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />}
                  </div>
                  <h3 className="font-display text-2xl uppercase text-[#101010] mb-2">
                    {org.name}
                  </h3>
                  <p className="text-sm text-[#252525] line-clamp-2">{org.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-[#291713]/20 rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-[#F1E9D8]/40">
              <div>
                <h3 className="font-display text-2xl uppercase text-[#101010] mb-1.5">
                  NO VERIFIED ORGANIZATIONS FEATURED YET
                </h3>
                <p className="text-sm text-[#252525] max-w-2xl leading-relaxed">
                  To preserve trust, EVENTBRIDGE never displays fabricated partner logos or
                  unverified badges. Once an organization completes verification through the admin
                  review workflow, it appears here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('organizations')}
                className="px-5 py-2.5 border border-[#101010] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#101010] hover:text-[#F1E9D8] transition-colors whitespace-nowrap shrink-0"
              >
                Host With Us
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 13. FINAL CTA */}
      <section className="bg-[#FFB52E] text-[#101010] py-16 sm:py-24 relative overflow-hidden">
        <div className="absolute inset-0 eb-halftone-dark opacity-35 pointer-events-none" />
        <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#291713] mb-3">
            Ready to Build?
          </p>
          <h2
            className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.95] uppercase text-[#101010] max-w-4xl mx-auto mb-6"
            style={{ textWrap: 'balance' }}
          >
            EVERY GREAT STAGE STARTS WITH THE RIGHT TEAM.
          </h2>
          <p className="text-base sm:text-lg text-[#291713] max-w-2xl mx-auto mb-8 font-medium">
            Join EVENTBRIDGE as an individual contributor or register your organization to start
            publishing events and recruiting your next team.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="px-8 py-4 bg-[#101010] text-[#F1E9D8] font-bold text-sm uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors whitespace-nowrap"
            >
              Get Started Now
            </button>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="px-8 py-4 bg-[#F1E9D8] text-[#101010] border-2 border-[#101010] font-bold text-sm uppercase tracking-wider rounded-full hover:bg-[#FFFFFF] transition-colors whitespace-nowrap"
            >
              Explore Events
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
