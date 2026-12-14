import React, { useState } from 'react';
import { Building2, Check, ClipboardList, Plus, ShieldCheck, Users } from 'lucide-react';
import { DEFAULT_ROLES, ORGANIZATION_TYPES } from '../data/roles';
import { AppRoute } from '../types/domain';
import { EditorialImage } from './EditorialGraphics';

interface ForOrganizationsPageProps {
  onNavigate: (route: AppRoute) => void;
}

interface RoleDraft {
  id: string;
  title: string;
  openings: number;
  skills: string;
  question: string;
}

export const ForOrganizationsPage: React.FC<ForOrganizationsPageProps> = ({ onNavigate }) => {
  const [roleDrafts, setRoleDrafts] = useState<RoleDraft[]>([
    {
      id: 'draft-1',
      title: 'Technical Mentor',
      openings: 4,
      skills: 'System Architecture, Full-Stack Debugging',
      question: 'Share one hackathon or workshop project you mentored or shipped.',
    },
  ]);
  const [newTitle, setNewTitle] = useState('');
  const [newOpenings, setNewOpenings] = useState(2);
  const [newSkills, setNewSkills] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [formError, setFormError] = useState('');

  const handleAddDraftRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError('Enter a role title to preview a custom event role.');
      return;
    }
    setFormError('');
    setRoleDrafts((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}`,
        title: newTitle.trim(),
        openings: Math.max(1, newOpenings),
        skills: newSkills.trim() || 'Communication, Event Execution',
        question: newQuestion.trim() || 'Why are you interested in this team role?',
      },
    ]);
    setNewTitle('');
    setNewOpenings(2);
    setNewSkills('');
    setNewQuestion('');
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F1E9D8] pt-24 sm:pt-28 pb-20">
      {/* Hero */}
      <section className="py-12 sm:py-16 border-b border-[#F1E9D8]/12">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5A623] mb-3">
              For Organizations & Event Organizers
            </p>
            <h1
              className="font-display text-[clamp(2.6rem,5.2vw,4.4rem)] leading-[0.94] uppercase text-[#FFFFFF] mb-5"
              style={{ textWrap: 'balance' }}
            >
              PUBLISH EVENTS. RECRUIT TEAMS. RUN THE FLOOR.
            </h1>
            <p className="text-base text-[#F1E9D8]/80 leading-relaxed max-w-2xl mb-7">
              Designed for {ORGANIZATION_TYPES.join(', ')} teams. Manage public event publishing,
              attendee registration, custom role applications, direct talent invitations, and
              accepted team rosters in one dedicated organization account.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="px-7 py-3.5 bg-[#F5A623] text-[#101010] text-xs sm:text-sm font-bold uppercase tracking-wider rounded-full hover:bg-[#FFB52E] transition-colors whitespace-nowrap"
              >
                Create Organization Account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="px-7 py-3.5 border border-[#F1E9D8]/30 text-[#F1E9D8] text-xs sm:text-sm font-bold uppercase tracking-wider rounded-full hover:bg-[#252525] transition-colors whitespace-nowrap"
              >
                Organization Sign In
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full bg-[#291713] p-3 rounded-2xl border border-[#F1E9D8]/12">
              <EditorialImage
                src="/src/assets/images/org_studio_stage_1796969995685.jpg"
                alt="Event studio workstation showing blueprints, schedule sheets, and stage passes"
                fallbackTitle="ORGANIZER WORKSPACE"
                fallbackVariant="dark"
                className="w-full h-full min-h-[260px] object-cover rounded-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Organization Capabilities */}
      <section className="py-16 border-b border-[#F1E9D8]/12 bg-[#252525]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t-2 border-[#F5A623] pt-5">
              <ClipboardList className="w-5 h-5 text-[#FFB52E] mb-3" aria-hidden="true" />
              <h2 className="font-display text-2xl uppercase text-[#FFFFFF] mb-2">
                STRUCTURED PUBLISHING
              </h2>
              <p className="text-sm text-[#F1E9D8]/80 leading-relaxed">
                Keep events in draft while finalizing venues and deadlines, publish to live
                discovery when ready, and unpublish or close registrations at any time.
              </p>
            </div>
            <div className="border-t-2 border-[#BC382A] pt-5">
              <Users className="w-5 h-5 text-[#FFB52E] mb-3" aria-hidden="true" />
              <h2 className="font-display text-2xl uppercase text-[#FFFFFF] mb-2">
                CUSTOM ROLE BUILDER
              </h2>
              <p className="text-sm text-[#F1E9D8]/80 leading-relaxed">
                Start from 8 built-in event roles or define custom roles with dedicated skill
                requirements, opening counts, deadlines, and screening questions.
              </p>
            </div>
            <div className="border-t-2 border-[#F1E9D8] pt-5">
              <ShieldCheck className="w-5 h-5 text-[#FFB52E] mb-3" aria-hidden="true" />
              <h2 className="font-display text-2xl uppercase text-[#FFFFFF] mb-2">
                VERIFIED TRUST & TEAMS
              </h2>
              <p className="text-sm text-[#F1E9D8]/80 leading-relaxed">
                Request official organization verification, track application stages from Pending to
                Accepted, and assign accepted applicants directly into event teams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Custom Role Blueprint Sandbox */}
      <section className="py-16 bg-[#F1E9D8] text-[#101010]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-2">
              Event Publishing Blueprint
            </p>
            <h2 className="font-display text-[clamp(2rem,4vw,3.1rem)] leading-[0.98] uppercase text-[#101010]">
              TRY COMPOSING A CUSTOM EVENT ROLE
            </h2>
            <p className="text-sm sm:text-base text-[#252525] mt-2">
              Preview how organizers attach custom team roles and screening questions to any event.
              Once signed in to your Organization Dashboard, roles save directly to Firestore.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleAddDraftRole}
              className="lg:col-span-5 bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101010] mb-1.5">
                  Role Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Stage Production Lead"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {DEFAULT_ROLES.slice(0, 4).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setNewTitle(r.title)}
                      className="text-xs px-2.5 py-1 bg-[#F1E9D8] rounded-md hover:bg-[#F5A623] transition-colors"
                    >
                      + {r.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101010] mb-1.5">
                    Openings
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={newOpenings}
                    onChange={(e) => setNewOpenings(Number(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101010] mb-1.5">
                    Required Skills
                  </label>
                  <input
                    type="text"
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    placeholder="AV Routing, Scheduling"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101010] mb-1.5">
                  Application Screening Question
                </label>
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Describe a live event or team you have coordinated."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
                />
              </div>

              {formError && <p className="text-xs font-semibold text-[#BC382A]">{formError}</p>}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Role to Blueprint</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {roleDrafts.map((role) => (
                <div
                  key={role.id}
                  className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6"
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#BC382A]" aria-hidden="true" />
                      <h3 className="font-display text-2xl uppercase text-[#101010]">
                        {role.title}
                      </h3>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#291713]">
                      {role.openings} {role.openings === 1 ? 'Opening' : 'Openings'}
                    </span>
                  </div>
                  <p className="text-xs text-[#252525]/80 mb-3">
                    <span className="font-semibold text-[#101010]">Required Skills: </span>
                    {role.skills}
                  </p>
                  <div className="flex items-start gap-2 text-xs text-[#252525] pt-3 border-t border-[#291713]/10">
                    <Check className="w-4 h-4 text-[#BC382A] shrink-0" />
                    <span>
                      <strong className="text-[#101010]">Screening Prompt:</strong> {role.question}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
