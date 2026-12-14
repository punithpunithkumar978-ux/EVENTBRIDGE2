import React, { useMemo, useState } from 'react';
import { ExternalLink, Lock, Mail, Search, Send, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ROLES } from '../data/roles';
import {
  getOrCreateConversation,
  listOrganizationEvents,
  sendInvitation,
  submitReport,
} from '../services/firestoreService';
import { AppRoute, EventItem, UserPublicProfile } from '../types/domain';

interface ExploreTalentPageProps {
  profiles: UserPublicProfile[];
  initialRole?: string;
  onNavigate: (route: AppRoute) => void;
}

export const ExploreTalentPage: React.FC<ExploreTalentPageProps> = ({
  profiles,
  initialRole = '',
  onNavigate,
}) => {
  const { user, registry, organizationProfile } = useAuth();

  const [nameQuery, setNameQuery] = useState('');
  const [collegeQuery, setCollegeQuery] = useState('');
  const [skillQuery, setSkillQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState(initialRole);
  const [locationQuery, setLocationQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('All');
  const [interestQuery, setInterestQuery] = useState('');
  const [experienceQuery, setExperienceQuery] = useState('');

  const [viewingProfile, setViewingProfile] = useState<UserPublicProfile | null>(null);
  const [invitingTarget, setInvitingTarget] = useState<UserPublicProfile | null>(null);
  const [orgEvents, setOrgEvents] = useState<EventItem[]>([]);
  const [inviteEventId, setInviteEventId] = useState('');
  const [inviteRoleTitle, setInviteRoleTitle] = useState(DEFAULT_ROLES[0].title);
  const [inviteMessage, setInviteMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isOrg = registry?.accountType === 'organization' && Boolean(organizationProfile);

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (!p.visibility.showInDirectory || p.suspended) return false;
      if (
        nameQuery.trim() &&
        !p.displayName.toLowerCase().includes(nameQuery.trim().toLowerCase()) &&
        !p.headline.toLowerCase().includes(nameQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        collegeQuery.trim() &&
        (!p.visibility.showCollege ||
          !(p.college || '').toLowerCase().includes(collegeQuery.trim().toLowerCase()))
      ) {
        return false;
      }
      if (
        skillQuery.trim() &&
        !p.skills.some((s) => s.toLowerCase().includes(skillQuery.trim().toLowerCase()))
      ) {
        return false;
      }
      if (roleFilter && !p.preferredRoles.includes(roleFilter)) {
        return false;
      }
      if (
        locationQuery.trim() &&
        !p.location.toLowerCase().includes(locationQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (availabilityFilter !== 'All' && p.availability !== availabilityFilter) {
        return false;
      }
      if (
        interestQuery.trim() &&
        !p.interests.some((i) => i.toLowerCase().includes(interestQuery.trim().toLowerCase()))
      ) {
        return false;
      }
      if (
        experienceQuery.trim() &&
        (!p.visibility.showExperience ||
          !p.experience.toLowerCase().includes(experienceQuery.trim().toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [
    profiles,
    nameQuery,
    collegeQuery,
    skillQuery,
    roleFilter,
    locationQuery,
    availabilityFilter,
    interestQuery,
    experienceQuery,
  ]);

  const resetFilters = () => {
    setNameQuery('');
    setCollegeQuery('');
    setSkillQuery('');
    setRoleFilter('');
    setLocationQuery('');
    setAvailabilityFilter('All');
    setInterestQuery('');
    setExperienceQuery('');
  };

  const openInviteModal = async (person: UserPublicProfile) => {
    setError('');
    setFeedback('');
    if (!user) {
      onNavigate('login');
      return;
    }
    if (!isOrg || !organizationProfile) {
      setError('Only Organization accounts can send event invitations.');
      return;
    }
    setInvitingTarget(person);
    setInviteRoleTitle(person.preferredRoles[0] || DEFAULT_ROLES[0].title);
    setInviteMessage(
      `Hi ${person.displayName}, we would love to invite you to collaborate with ${organizationProfile.name}.`
    );
    try {
      const evs = await listOrganizationEvents(user.uid);
      setOrgEvents(evs.filter((e) => e.status === 'published'));
    } catch {
      setOrgEvents([]);
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitingTarget || !organizationProfile) return;
    if (!inviteRoleTitle.trim() || !inviteMessage.trim()) {
      setError('Role title and message are required.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const selectedEv = orgEvents.find((ev) => ev.id === inviteEventId);
      await sendInvitation({
        org: organizationProfile,
        recipientUid: invitingTarget.uid,
        recipientName: invitingTarget.displayName,
        roleTitle: inviteRoleTitle,
        message: inviteMessage,
        event: selectedEv,
      });
      setInvitingTarget(null);
      setFeedback(`Invitation sent to ${invitingTarget.displayName}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleStartMessage = async (person: UserPublicProfile) => {
    if (!user) {
      onNavigate('login');
      return;
    }
    setBusy(true);
    try {
      const myName = organizationProfile?.name || user.displayName || user.email || 'Member';
      await getOrCreateConversation({
        uidA: user.uid,
        nameA: myName,
        uidB: person.uid,
        nameB: person.displayName,
        contextType: 'direct',
        contextTitle: `Direct chat with ${person.displayName}`,
      });
      onNavigate('dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <section className="bg-[#BC382A] text-[#FFFFFF] border-y border-[#101010] py-12 sm:py-16 mb-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB52E] mb-2">
            Talent Discovery
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-[clamp(2.5rem,5vw,4.2rem)] leading-[0.95] uppercase text-[#FFFFFF]">
                EXPLORE TALENT & BUILD YOUR CREW
              </h1>
              <p className="text-sm sm:text-base text-[#F1E9D8]/90 max-w-2xl mt-3">
                Organizations can search opt-in individual profiles by skills, preferred role,
                college, experience, location, and availability—and send direct role invitations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(user ? 'dashboard' : 'register')}
              className="px-6 py-3 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#291713] transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Open Dashboard' : 'List Your Profile'}
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex items-start sm:items-center gap-3 bg-[#FFFFFF] border border-[#291713]/20 rounded-xl px-4 py-3 mb-6 text-xs sm:text-sm text-[#252525]">
          <Lock className="w-4 h-4 text-[#BC382A] shrink-0" aria-hidden="true" />
          <span>
            Privacy enforced: Private email addresses and phone numbers are never shown publicly.
            Individuals choose which sections appear in this directory.
          </span>
        </div>

        {feedback && (
          <div className="mb-6 p-4 rounded-xl bg-[#FFFFFF] border border-[#16A34A] text-sm font-medium text-[#16A34A]">
            {feedback}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-[#FFFFFF] border border-[#BC382A] text-sm font-medium text-[#BC382A]">
            {error}
          </div>
        )}

        {/* Filter Grid */}
        <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-5 sm:p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#252525]/60 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="Name or headline..."
                aria-label="Filter by name"
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              />
            </div>

            <input
              type="text"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Skills (e.g. React, AV, Design)..."
              aria-label="Filter by skills"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            >
              <option value="">All Roles</option>
              {DEFAULT_ROLES.map((r) => (
                <option key={r.id} value={r.title}>
                  {r.title}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={collegeQuery}
              onChange={(e) => setCollegeQuery(e.target.value)}
              placeholder="College or university..."
              aria-label="Filter by college"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            />

            <input
              type="text"
              value={experienceQuery}
              onChange={(e) => setExperienceQuery(e.target.value)}
              placeholder="Experience keywords..."
              aria-label="Filter by experience"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            />

            <input
              type="text"
              value={interestQuery}
              onChange={(e) => setInterestQuery(e.target.value)}
              placeholder="Interests (e.g. Hackathons)..."
              aria-label="Filter by interests"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            />

            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Location..."
              aria-label="Filter by location"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            />

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label="Filter by availability"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
            >
              <option value="All">Any Availability</option>
              <option value="Available">Available</option>
              <option value="Open to Invites">Open to Invites</option>
              <option value="Busy">Busy</option>
            </select>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline"
            >
              Reset Talent Filters
            </button>
          </div>
        </div>

        {/* Results */}
        {filteredProfiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((person) => (
              <article
                key={person.uid}
                className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    {person.photoUrl ? (
                      <img
                        src={person.photoUrl}
                        alt={person.displayName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-[#291713]/20"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#F5A623] flex items-center justify-center font-display text-lg text-[#101010]">
                        {person.displayName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="text-xs text-[#252525]/75">
                        <span className="font-semibold text-[#BC382A]">{person.availability}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{person.location}</span>
                      </div>
                      <h2 className="font-display text-2xl uppercase text-[#101010] leading-none">
                        {person.displayName}
                      </h2>
                    </div>
                  </div>

                  {person.headline && (
                    <p className="text-sm font-medium text-[#291713] mb-2">{person.headline}</p>
                  )}
                  {person.visibility.showCollege && person.college && (
                    <p className="text-xs text-[#252525]/80 mb-2">
                      {person.college}
                      {person.course ? ` · ${person.course}` : ''}
                    </p>
                  )}
                  {person.preferredRoles.length > 0 && (
                    <p className="text-xs text-[#252525]/80 mb-2">
                      <span className="font-semibold text-[#101010]">Roles: </span>
                      {person.preferredRoles.join(' · ')}
                    </p>
                  )}
                  {person.skills.length > 0 && (
                    <p className="text-xs text-[#252525]/80">
                      <span className="font-semibold text-[#101010]">Skills: </span>
                      {person.skills.slice(0, 6).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="pt-4 mt-5 border-t border-[#291713]/12 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingProfile(person)}
                    className="text-xs font-bold uppercase tracking-wider text-[#101010] hover:text-[#BC382A]"
                  >
                    View Profile
                  </button>
                  {isOrg && (
                    <button
                      type="button"
                      onClick={() => openInviteModal(person)}
                      className="px-4 py-2 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
                    >
                      Invite
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-10 text-center max-w-3xl mx-auto">
            <Users className="w-8 h-8 text-[#BC382A] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-3xl uppercase text-[#101010] mb-2">
              {profiles.length === 0 ? 'NO PUBLIC TALENT PROFILES YET' : 'NO MATCHING PROFILES'}
            </h2>
            <p className="text-sm sm:text-base text-[#252525] max-w-xl mx-auto mb-6 leading-relaxed">
              {profiles.length === 0
                ? 'Individuals who opt in to public discovery appear here automatically from Cloud Firestore. Create an Individual account to showcase your skills, roles, and portfolio.'
                : 'No profiles matched your current filters. Clear or broaden your search criteria.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="px-6 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
            >
              Create Individual Profile
            </button>
          </div>
        )}
      </div>

      {/* View Full Profile Modal */}
      {viewingProfile && (
        <div
          className="fixed inset-0 z-50 bg-[#101010]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] text-[#101010] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#291713]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A]">
                  {viewingProfile.availability} · {viewingProfile.location}
                </p>
                <h3 className="font-display text-3xl uppercase">{viewingProfile.displayName}</h3>
                {viewingProfile.headline && (
                  <p className="text-sm font-medium text-[#291713]">{viewingProfile.headline}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewingProfile(null)}
                className="p-2 rounded-full hover:bg-[#F1E9D8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {viewingProfile.bio && (
              <p className="text-sm text-[#252525] leading-relaxed mb-4">{viewingProfile.bio}</p>
            )}

            {viewingProfile.visibility.showCollege && viewingProfile.college && (
              <p className="text-xs text-[#252525] mb-3">
                <strong>Education:</strong> {viewingProfile.college}{' '}
                {viewingProfile.course ? `· ${viewingProfile.course}` : ''}{' '}
                {viewingProfile.year ? `(${viewingProfile.year})` : ''}
              </p>
            )}

            {viewingProfile.visibility.showExperience && viewingProfile.experience && (
              <p className="text-xs text-[#252525] mb-3 leading-relaxed">
                <strong>Experience:</strong> {viewingProfile.experience}
              </p>
            )}

            <p className="text-xs text-[#252525] mb-3">
              <strong>Roles:</strong> {viewingProfile.preferredRoles.join(' · ') || 'Flexible'}
            </p>
            <p className="text-xs text-[#252525] mb-4">
              <strong>Skills:</strong> {viewingProfile.skills.join(' · ') || 'General'}
            </p>

            {viewingProfile.visibility.showLinks && (
              <div className="flex flex-wrap gap-3 mb-6 text-xs font-bold">
                {viewingProfile.portfolioUrl && (
                  <a
                    href={viewingProfile.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#BC382A] hover:underline"
                  >
                    Portfolio <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {viewingProfile.linkedinUrl && (
                  <a
                    href={viewingProfile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#BC382A] hover:underline"
                  >
                    LinkedIn <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {viewingProfile.githubUrl && (
                  <a
                    href={viewingProfile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#BC382A] hover:underline"
                  >
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#291713]/15">
              <div className="flex flex-wrap gap-2">
                {isOrg && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewingProfile;
                      setViewingProfile(null);
                      void openInviteModal(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full hover:bg-[#BC382A]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Invite to Role</span>
                  </button>
                )}
                {user && user.uid !== viewingProfile.uid && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStartMessage(viewingProfile)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-[#101010] text-xs font-bold uppercase rounded-full hover:bg-[#F1E9D8]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Message</span>
                  </button>
                )}
              </div>
              {user && user.uid !== viewingProfile.uid && (
                <button
                  type="button"
                  onClick={async () => {
                    await submitReport({
                      reporterUid: user.uid,
                      targetType: 'user',
                      targetId: viewingProfile.uid,
                      targetLabel: viewingProfile.displayName,
                      reason: 'Profile flagged for review from Explore Talent directory.',
                    });
                    setViewingProfile(null);
                    setFeedback('Profile reported for admin review.');
                  }}
                  className="text-xs font-semibold text-[#252525]/65 hover:text-[#BC382A]"
                >
                  Report Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {invitingTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#101010]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSendInvite}
            className="bg-[#FFFFFF] text-[#101010] rounded-2xl max-w-lg w-full p-6 sm:p-8 border border-[#291713] space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A]">
                  Direct Invitation
                </p>
                <h3 className="font-display text-2xl uppercase">
                  INVITE {invitingTarget.displayName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInvitingTarget(null)}
                className="p-2 rounded-full hover:bg-[#F1E9D8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Link to Published Event (Optional)
              </label>
              <select
                value={inviteEventId}
                onChange={(e) => setInviteEventId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              >
                <option value="">General Collaboration / Upcoming Event</option>
                {orgEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.startDate})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Role Title *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={inviteRoleTitle}
                onChange={(e) => setInviteRoleTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Invitation Message *
              </label>
              <textarea
                rows={3}
                required
                maxLength={1200}
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setInvitingTarget(null)}
                className="px-4 py-2 border border-[#101010] text-xs font-bold uppercase rounded-full"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full hover:bg-[#BC382A]"
              >
                {busy ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
