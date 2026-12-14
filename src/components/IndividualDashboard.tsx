import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  Check,
  Compass,
  FileText,
  Mail,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  cancelAttendeeRegistration,
  getOrCreateConversation,
  listUserApplications,
  listUserInvitations,
  listUserRegistrations,
  listUserTeams,
  respondToInvitation,
  withdrawRoleApplication,
} from '../services/firestoreService';
import {
  AppRoute,
  AttendeeRegistration,
  EventItem,
  EventTeam,
  Invitation,
  NotificationItem,
  RoleApplication,
} from '../types/domain';
import { MessagingPanel } from './MessagingPanel';
import { NotificationsPanel } from './NotificationsPanel';
import { IndividualProfileForm } from './ProfileSetupForm';

type IndTab =
  | 'overview'
  | 'registrations'
  | 'applications'
  | 'invitations'
  | 'teams'
  | 'saved'
  | 'messages'
  | 'notifications'
  | 'profile';

interface IndividualDashboardProps {
  events: EventItem[];
  notifications: NotificationItem[];
  onNavigate: (route: AppRoute) => void;
  onSelectEvent: (event: EventItem) => void;
  onOpenAdmin?: () => void;
}

export const IndividualDashboard: React.FC<IndividualDashboardProps> = ({
  events,
  notifications,
  onNavigate,
  onSelectEvent,
  onOpenAdmin,
}) => {
  const { user, individualProfile, individualPrivate, isAdmin } = useAuth();
  const [tab, setTab] = useState<IndTab>(individualProfile ? 'overview' : 'profile');
  const [registrations, setRegistrations] = useState<AttendeeRegistration[]>([]);
  const [applications, setApplications] = useState<RoleApplication[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [teams, setTeams] = useState<EventTeam[]>([]);
  const [activeConvId, setActiveConvId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [regs, apps, invs, tms] = await Promise.all([
        listUserRegistrations(user.uid),
        listUserApplications(user.uid),
        listUserInvitations(user.uid),
        listUserTeams(user.uid),
      ]);
      setRegistrations(regs);
      setApplications(apps);
      setInvitations(invs);
      setTeams(tms);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [user?.uid]);

  const completionPct = useMemo(() => {
    if (!individualProfile) return 0;
    const checks = [
      Boolean(individualProfile.displayName),
      Boolean(individualProfile.headline),
      Boolean(individualProfile.bio),
      Boolean(individualProfile.location),
      Boolean(individualProfile.college),
      individualProfile.skills.length > 0,
      individualProfile.preferredRoles.length > 0,
      individualProfile.preferredCategories.length > 0,
      Boolean(individualProfile.experience),
      Boolean(individualProfile.portfolioUrl || individualProfile.githubUrl || individualProfile.linkedinUrl),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [individualProfile]);

  const recommendedEvents = useMemo(() => {
    if (!individualProfile) return events.slice(0, 3);
    return events
      .filter(
        (ev) =>
          individualProfile.preferredCategories.includes(ev.category) ||
          ev.requiredSkills.some((s) =>
            individualProfile.skills.some((us) => us.toLowerCase() === s.toLowerCase())
          )
      )
      .slice(0, 4);
  }, [events, individualProfile]);

  const savedEvents = useMemo(() => {
    const ids = new Set(individualPrivate?.savedEventIds || []);
    return events.filter((ev) => ids.has(ev.id));
  }, [events, individualPrivate]);

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  if (!user) return null;

  const navItems: { id: IndTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: Compass },
    { id: 'registrations', label: `Registrations (${registrations.length})`, icon: Calendar },
    { id: 'applications', label: `Applications (${applications.length})`, icon: FileText },
    { id: 'invitations', label: `Invitations (${invitations.filter((i) => i.status === 'Pending').length})`, icon: Mail },
    { id: 'teams', label: `My Event Teams (${teams.length})`, icon: Users },
    { id: 'saved', label: `Saved Events (${savedEvents.length})`, icon: Bookmark },
    { id: 'messages', label: 'Messages', icon: Mail },
    { id: 'notifications', label: `Notifications (${unreadNotifs})`, icon: Bell },
    { id: 'profile', label: 'Edit Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A]">
              Individual Workspace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl uppercase">
              {individualProfile?.displayName || user.email}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#BC382A] text-white text-xs font-bold uppercase tracking-wider rounded-full"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Moderation</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A]"
            >
              Discover Events
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#FFFFFF] border border-[#BC382A] rounded-xl text-sm text-[#BC382A]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-[#101010] text-[#F1E9D8] rounded-2xl p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-left ${
                    active
                      ? 'bg-[#F5A623] text-[#101010]'
                      : 'text-[#F1E9D8]/85 hover:bg-[#252525]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">
            {!individualProfile && tab !== 'profile' && (
              <div className="bg-[#FFB52E] border border-[#101010] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl uppercase">COMPLETE YOUR PROFILE</h2>
                  <p className="text-sm text-[#291713]">
                    Set up your skills, preferred roles, and visibility so organizations can find
                    you and you can apply for team roles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('profile')}
                  className="px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full shrink-0"
                >
                  Set Up Profile
                </button>
              </div>
            )}

            {tab === 'overview' && (
              <div className="space-y-6">
                {/* Summary Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">
                      Profile Completion
                    </p>
                    <p className="font-display text-3xl text-[#101010] tabular-nums mt-1">
                      {completionPct}%
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">
                      Upcoming Passes
                    </p>
                    <p className="font-display text-3xl text-[#101010] tabular-nums mt-1">
                      {registrations.filter((r) => r.status === 'Confirmed').length}
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">
                      Active Applications
                    </p>
                    <p className="font-display text-3xl text-[#BC382A] tabular-nums mt-1">
                      {applications.filter((a) => ['Pending', 'Under Review', 'Shortlisted'].includes(a.status)).length}
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">
                      Accepted Teams
                    </p>
                    <p className="font-display text-3xl text-[#101010] tabular-nums mt-1">
                      {teams.length}
                    </p>
                  </div>
                </div>

                {/* Recommended Events */}
                <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-2xl uppercase">RECOMMENDED EVENTS</h2>
                    <button
                      type="button"
                      onClick={() => onNavigate('discover')}
                      className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  {recommendedEvents.length === 0 ? (
                    <p className="text-sm text-[#252525]/75">
                      No matching published events right now. Update your preferred categories or
                      check Discover Events.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#291713]/10">
                      {recommendedEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#BC382A]">
                              {ev.category} · {ev.startDate}
                            </p>
                            <p className="font-bold text-base">{ev.title}</p>
                            <p className="text-xs text-[#252525]/75">
                              {ev.organizationName} · {ev.location}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectEvent(ev)}
                            className="px-4 py-2 bg-[#F1E9D8] hover:bg-[#F5A623] text-xs font-bold uppercase rounded-full shrink-0"
                          >
                            Open Event
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'registrations' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">MY ATTENDEE REGISTRATIONS</h2>
                {loading ? (
                  <p className="text-sm text-[#252525]/70">Loading registrations...</p>
                ) : registrations.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    You have not registered as an attendee for any events yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {registrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-bold text-sm">{reg.eventTitle}</p>
                          <p className="text-xs text-[#252525]/75 font-mono tabular-nums">
                            Status: {reg.status} · Registered {reg.registeredAt.slice(0, 10)}
                          </p>
                        </div>
                        {reg.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await cancelAttendeeRegistration(reg.id);
                              await loadData();
                            }}
                            className="text-xs font-bold uppercase text-[#BC382A] hover:underline"
                          >
                            Cancel Registration
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'applications' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">MY TEAM ROLE APPLICATIONS</h2>
                {loading ? (
                  <p className="text-sm text-[#252525]/70">Loading applications...</p>
                ) : applications.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    You have not applied to any event-team roles yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        className="py-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-bold uppercase text-[#BC382A]">
                            {app.status}
                          </p>
                          <p className="font-bold text-base">
                            {app.roleTitle} — {app.eventTitle}
                          </p>
                          <p className="text-xs text-[#252525]/70 font-mono tabular-nums">
                            Submitted {app.createdAt.slice(0, 10)}
                          </p>
                        </div>
                        {['Pending', 'Under Review', 'Shortlisted'].includes(app.status) && (
                          <button
                            type="button"
                            onClick={async () => {
                              await withdrawRoleApplication(app.id);
                              await loadData();
                            }}
                            className="px-4 py-1.5 border border-[#BC382A] text-[#BC382A] text-xs font-bold uppercase rounded-full hover:bg-[#BC382A] hover:text-white transition-colors"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'invitations' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">DIRECT INVITATIONS</h2>
                {invitations.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    No invitations received yet. Keep your public profile updated in Explore
                    Talent.
                  </p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {invitations.map((inv) => (
                      <div key={inv.id} className="py-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold uppercase text-[#BC382A]">
                              {inv.status}
                            </p>
                            <p className="font-bold text-base">
                              {inv.roleTitle} at {inv.organizationName}
                            </p>
                            {inv.eventTitle && (
                              <p className="text-xs text-[#252525]/80">Event: {inv.eventTitle}</p>
                            )}
                          </div>
                          {inv.status === 'Pending' && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await respondToInvitation(inv, 'Accepted');
                                  await loadData();
                                }}
                                className="inline-flex items-center gap-1 px-4 py-1.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full hover:bg-[#16A34A]"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept</span>
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await respondToInvitation(inv, 'Declined');
                                  await loadData();
                                }}
                                className="px-4 py-1.5 border border-[#291713]/30 text-xs font-bold uppercase rounded-full hover:bg-[#F1E9D8]"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-[#252525]">{inv.message}</p>
                        <button
                          type="button"
                          onClick={async () => {
                            const conv = await getOrCreateConversation({
                              uidA: user.uid,
                              nameA: individualProfile?.displayName || user.email || 'Individual',
                              uidB: inv.ownerUid,
                              nameB: inv.organizationName,
                              contextType: 'invitation',
                              contextTitle: `${inv.roleTitle} Invitation`,
                            });
                            setActiveConvId(conv.id);
                            setTab('messages');
                          }}
                          className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline"
                        >
                          Message {inv.organizationName} →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'teams' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">MY ACCEPTED EVENT TEAMS</h2>
                {teams.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    When an organization accepts your role application or you accept an event
                    invitation, your team assignment appears here.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {teams.map((tm) => {
                      const ev = events.find((e) => e.id === tm.eventId);
                      const myRole = tm.members.find((m) => m.uid === user.uid);
                      return (
                        <div
                          key={tm.id}
                          className="p-4 bg-[#F1E9D8]/50 border border-[#291713]/15 rounded-xl flex flex-wrap items-center justify-between gap-4"
                        >
                          <div>
                            <p className="text-xs font-bold uppercase text-[#BC382A]">
                              {myRole?.roleTitle || 'Team Member'} · {myRole?.status || 'Active'}
                            </p>
                            <p className="font-bold text-base">
                              {ev?.title || tm.eventId}
                            </p>
                            <p className="text-xs text-[#252525]/75 font-mono tabular-nums">
                              {tm.members.length} team member(s)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              const conv = await getOrCreateConversation({
                                uidA: user.uid,
                                nameA: individualProfile?.displayName || 'Team Member',
                                uidB: tm.ownerUid,
                                nameB: ev?.organizationName || 'Organizer',
                                contextType: 'event',
                                contextTitle: ev?.title || 'Event Team',
                              });
                              setActiveConvId(conv.id);
                              setTab('messages');
                            }}
                            className="px-4 py-2 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full"
                          >
                            Message Organizer
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'saved' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">SAVED EVENTS</h2>
                {savedEvents.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    Save events while browsing Discover Events to keep track of deadlines here.
                  </p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {savedEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="py-3.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-bold text-sm">{ev.title}</p>
                          <p className="text-xs text-[#252525]/75">
                            {ev.organizationName} · {ev.startDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectEvent(ev)}
                          className="text-xs font-bold uppercase text-[#BC382A] hover:underline"
                        >
                          View →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'messages' && (
              <MessagingPanel
                currentUid={user.uid}
                currentName={individualProfile?.displayName || user.email || 'User'}
                initialConversationId={activeConvId}
              />
            )}

            {tab === 'notifications' && <NotificationsPanel notifications={notifications} />}

            {tab === 'profile' && (
              <IndividualProfileForm
                onSaved={() => {
                  void loadData();
                  setTab('overview');
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
