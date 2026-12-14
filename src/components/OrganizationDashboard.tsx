import React, { useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  Compass,
  FileText,
  Mail,
  Plus,
  Send,
  Shield,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getOrCreateConversation,
  listOrganizationEvents,
  listOrganizationTeams,
  listOrgApplications,
  listOrgInvitations,
  listOrgRegistrations,
  listOrgVerificationRequests,
  submitVerificationRequest,
  updateEventPublicationStatus,
  updateRoleApplicationStatus,
  updateTeamMemberStatus,
} from '../services/firestoreService';
import {
  AppRoute,
  AttendeeRegistration,
  EventItem,
  EventTeam,
  Invitation,
  NotificationItem,
  RoleApplication,
  VerificationRequest,
} from '../types/domain';
import { EventPublisherModal } from './EventPublisherModal';
import { MessagingPanel } from './MessagingPanel';
import { NotificationsPanel } from './NotificationsPanel';
import { OrganizationProfileForm } from './ProfileSetupForm';

type OrgTab =
  | 'overview'
  | 'events'
  | 'applications'
  | 'attendees'
  | 'invitations'
  | 'teams'
  | 'messages'
  | 'notifications'
  | 'profile';

interface OrganizationDashboardProps {
  notifications: NotificationItem[];
  onNavigate: (route: AppRoute) => void;
  onRefreshPublicEvents: () => void;
  onOpenAdmin?: () => void;
}

export const OrganizationDashboard: React.FC<OrganizationDashboardProps> = ({
  notifications,
  onNavigate,
  onRefreshPublicEvents,
  onOpenAdmin,
}) => {
  const { user, organizationProfile, isAdmin } = useAuth();
  const [tab, setTab] = useState<OrgTab>(organizationProfile ? 'overview' : 'profile');
  const [orgEvents, setOrgEvents] = useState<EventItem[]>([]);
  const [applications, setApplications] = useState<RoleApplication[]>([]);
  const [registrations, setRegistrations] = useState<AttendeeRegistration[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [teams, setTeams] = useState<EventTeam[]>([]);
  const [verificationReqs, setVerificationReqs] = useState<VerificationRequest[]>([]);

  const [publisherOpen, setPublisherOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [activeConvId, setActiveConvId] = useState('');

  const [verDomain, setVerDomain] = useState('');
  const [verNotes, setVerNotes] = useState('');
  const [appFilterEvent, setAppFilterEvent] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [evs, apps, regs, invs, tms, vreqs] = await Promise.all([
        listOrganizationEvents(user.uid),
        listOrgApplications(user.uid),
        listOrgRegistrations(user.uid),
        listOrgInvitations(user.uid),
        listOrganizationTeams(user.uid),
        listOrgVerificationRequests(user.uid),
      ]);
      setOrgEvents(evs);
      setApplications(apps);
      setRegistrations(regs);
      setInvitations(invs);
      setTeams(tms);
      setVerificationReqs(vreqs);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [user?.uid]);

  if (!user) return null;

  const publishedEvents = orgEvents.filter((e) => e.status === 'published');
  const draftEvents = orgEvents.filter((e) => e.status === 'draft');
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const filteredApps =
    appFilterEvent === 'all'
      ? applications
      : applications.filter((a) => a.eventId === appFilterEvent);

  const navItems: { id: OrgTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: Compass },
    { id: 'events', label: `Events (${orgEvents.length})`, icon: Calendar },
    { id: 'applications', label: `Applications (${applications.length})`, icon: FileText },
    { id: 'attendees', label: `Attendees (${registrations.length})`, icon: Users },
    { id: 'invitations', label: `Invitations (${invitations.length})`, icon: Send },
    { id: 'teams', label: `Event Teams (${teams.length})`, icon: Users },
    { id: 'messages', label: 'Messages', icon: Mail },
    { id: 'notifications', label: `Notifications (${unreadNotifs})`, icon: Bell },
    { id: 'profile', label: 'Org Profile & Verify', icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A]">
              Organization Workspace
            </p>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl sm:text-4xl uppercase">
                {organizationProfile?.name || 'Complete Organization Setup'}
              </h1>
              {organizationProfile?.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                  <ShieldCheck className="w-4 h-4" />
                  Verified
                </span>
              )}
            </div>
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
              onClick={() => onNavigate('talent')}
              className="px-5 py-2.5 border border-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFFFFF]"
            >
              Explore Talent
            </button>
            {organizationProfile && (
              <button
                type="button"
                onClick={() => {
                  setEditingEvent(null);
                  setPublisherOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] hover:text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Event</span>
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div className="mb-6 p-4 bg-[#FFFFFF] border border-[#16A34A] rounded-xl text-sm text-[#16A34A]">
            {feedback}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-[#FFFFFF] border border-[#BC382A] rounded-xl text-sm text-[#BC382A]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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

          <div className="lg:col-span-9 space-y-6">
            {!organizationProfile && tab !== 'profile' && (
              <div className="bg-[#FFB52E] border border-[#101010] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl uppercase">SET UP YOUR ORGANIZATION</h2>
                  <p className="text-sm text-[#291713]">
                    Create your organization record first before publishing events or inviting talent.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('profile')}
                  className="px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full shrink-0"
                >
                  Create Organization
                </button>
              </div>
            )}

            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">Published</p>
                    <p className="font-display text-3xl tabular-nums mt-1">
                      {publishedEvents.length}
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">Drafts</p>
                    <p className="font-display text-3xl tabular-nums mt-1">
                      {draftEvents.length}
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">
                      Role Applicants
                    </p>
                    <p className="font-display text-3xl text-[#BC382A] tabular-nums mt-1">
                      {applications.length}
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wider text-[#252525]/70">
                      Attendees
                    </p>
                    <p className="font-display text-3xl tabular-nums mt-1">
                      {registrations.filter((r) => r.status === 'Confirmed').length}
                    </p>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                  <h2 className="font-display text-2xl uppercase mb-3">RECENT APPLICATIONS</h2>
                  {applications.length === 0 ? (
                    <p className="text-sm text-[#252525]/75">
                      Applications for your event roles will appear here.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#291713]/10">
                      {applications.slice(0, 5).map((app) => (
                        <div
                          key={app.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-bold text-sm">
                              {app.applicantName} → {app.roleTitle}
                            </p>
                            <p className="text-xs text-[#252525]/75">
                              {app.eventTitle} · {app.status}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setTab('applications')}
                            className="text-xs font-bold uppercase text-[#BC382A] hover:underline"
                          >
                            Review →
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'events' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <h2 className="font-display text-2xl uppercase">PUBLISHED & DRAFT EVENTS</h2>
                  {organizationProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEvent(null);
                        setPublisherOpen(true);
                      }}
                      className="px-4 py-2 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase rounded-full"
                    >
                      + New Event
                    </button>
                  )}
                </div>

                {loading ? (
                  <p className="text-sm text-[#252525]/70">Loading events...</p>
                ) : orgEvents.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    No events created yet. Publish your first event to start recruiting attendees
                    and crew.
                  </p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {orgEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs font-bold uppercase text-[#BC382A]">
                            {ev.status} · {ev.category} · {ev.startDate}
                          </p>
                          <p className="font-display text-2xl uppercase">{ev.title}</p>
                          <p className="text-xs text-[#252525]/75 font-mono tabular-nums">
                            {ev.rolesCount} Roles · {ev.totalOpenings} Openings ·{' '}
                            {ev.registrationOpen ? 'Registrations Open' : 'Registrations Closed'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(ev);
                              setPublisherOpen(true);
                            }}
                            className="px-3.5 py-1.5 border border-[#101010] text-xs font-bold uppercase rounded-full hover:bg-[#F1E9D8]"
                          >
                            Edit
                          </button>
                          {ev.status === 'draft' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateEventPublicationStatus(ev.id, 'published', true);
                                await loadData();
                                onRefreshPublicEvents();
                              }}
                              className="px-3.5 py-1.5 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase rounded-full"
                            >
                              Publish
                            </button>
                          )}
                          {ev.status === 'published' && (
                            <>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateEventPublicationStatus(ev.id, 'draft', false);
                                  await loadData();
                                  onRefreshPublicEvents();
                                }}
                                className="px-3.5 py-1.5 border border-[#291713]/30 text-xs font-bold uppercase rounded-full"
                              >
                                Unpublish
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateEventPublicationStatus(ev.id, 'closed', false);
                                  await loadData();
                                  onRefreshPublicEvents();
                                }}
                                className="px-3.5 py-1.5 border border-[#BC382A] text-[#BC382A] text-xs font-bold uppercase rounded-full"
                              >
                                Close
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'applications' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl uppercase">ROLE APPLICATIONS</h2>
                  <select
                    value={appFilterEvent}
                    onChange={(e) => setAppFilterEvent(e.target.value)}
                    className="px-3 py-2 text-xs bg-[#F1E9D8]/50 border border-[#291713]/20 rounded-xl"
                  >
                    <option value="all">All Events</option>
                    {orgEvents.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredApps.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">No applications match this filter.</p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {filteredApps.map((app) => (
                      <div key={app.id} className="py-4 space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase text-[#BC382A]">
                              {app.status} · {app.eventTitle}
                            </p>
                            <p className="font-bold text-base">
                              {app.applicantName} — {app.roleTitle}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {['Pending', 'Under Review', 'Shortlisted'].includes(app.status) && (
                              <>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await updateRoleApplicationStatus(app, user.uid, 'Under Review');
                                    await loadData();
                                  }}
                                  className="px-3 py-1.5 border border-[#101010] text-[11px] font-bold uppercase rounded-full"
                                >
                                  Review
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await updateRoleApplicationStatus(app, user.uid, 'Shortlisted');
                                    await loadData();
                                  }}
                                  className="px-3 py-1.5 bg-[#F5A623] text-[#101010] text-[11px] font-bold uppercase rounded-full"
                                >
                                  Shortlist
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await updateRoleApplicationStatus(app, user.uid, 'Accepted');
                                    await loadData();
                                    setFeedback(`${app.applicantName} accepted and added to event team.`);
                                  }}
                                  className="px-3 py-1.5 bg-[#101010] text-[#FFB52E] text-[11px] font-bold uppercase rounded-full"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await updateRoleApplicationStatus(app, user.uid, 'Rejected');
                                    await loadData();
                                  }}
                                  className="px-3 py-1.5 border border-[#BC382A] text-[#BC382A] text-[11px] font-bold uppercase rounded-full"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                const conv = await getOrCreateConversation({
                                  uidA: user.uid,
                                  nameA: organizationProfile?.name || 'Organizer',
                                  uidB: app.applicantUid,
                                  nameB: app.applicantName,
                                  contextType: 'application',
                                  contextTitle: `${app.roleTitle} — ${app.eventTitle}`,
                                });
                                setActiveConvId(conv.id);
                                setTab('messages');
                              }}
                              className="px-3 py-1.5 bg-[#F1E9D8] text-[#101010] text-[11px] font-bold uppercase rounded-full"
                            >
                              Message
                            </button>
                          </div>
                        </div>

                        {Object.entries(app.answers).map(([q, ans]) => (
                          <div key={q} className="text-xs text-[#252525] bg-[#F1E9D8]/40 p-2.5 rounded-lg">
                            <p className="font-bold text-[#101010]">{q}</p>
                            <p className="mt-0.5">{ans}</p>
                          </div>
                        ))}
                        {app.note && (
                          <p className="text-xs text-[#252525]/85">
                            <strong>Note:</strong> {app.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'attendees' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">ATTENDEE REGISTRATIONS</h2>
                {registrations.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">No attendee registrations yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#291713]/15 text-xs uppercase tracking-wider text-[#252525]/70">
                          <th className="py-2.5 pr-4">Attendee</th>
                          <th className="py-2.5 pr-4">Event</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5">Registered</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#291713]/10">
                        {registrations.map((r) => (
                          <tr key={r.id}>
                            <td className="py-3 pr-4 font-semibold">{r.userName}</td>
                            <td className="py-3 pr-4">{r.eventTitle}</td>
                            <td className="py-3 pr-4">{r.status}</td>
                            <td className="py-3 font-mono tabular-nums text-xs">
                              {r.registeredAt.slice(0, 10)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'invitations' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h2 className="font-display text-2xl uppercase">INVITATIONS SENT</h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('talent')}
                    className="px-4 py-2 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase rounded-full"
                  >
                    Find Talent to Invite
                  </button>
                </div>
                {invitations.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    Browse Explore Talent to invite individuals directly to roles.
                  </p>
                ) : (
                  <div className="divide-y divide-[#291713]/10">
                    {invitations.map((inv) => (
                      <div key={inv.id} className="py-3.5 flex flex-wrap justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm">
                            {inv.recipientName} — {inv.roleTitle}
                          </p>
                          <p className="text-xs text-[#252525]/75">
                            {inv.eventTitle || 'General Role'} · Status: {inv.status}
                          </p>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-[#252525]/60">
                          {inv.createdAt.slice(0, 10)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'teams' && (
              <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6 space-y-5">
                <h2 className="font-display text-2xl uppercase">EVENT TEAM MANAGEMENT</h2>
                {teams.length === 0 ? (
                  <p className="text-sm text-[#252525]/75">
                    Event teams populate automatically when you accept role applicants or when
                    invited members accept event invitations.
                  </p>
                ) : (
                  teams.map((tm) => {
                    const ev = orgEvents.find((e) => e.id === tm.eventId);
                    return (
                      <div
                        key={tm.id}
                        className="p-5 bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl space-y-3"
                      >
                        <h3 className="font-display text-2xl uppercase">
                          {ev?.title || tm.eventId}
                        </h3>
                        <div className="divide-y divide-[#291713]/10">
                          {tm.members.map((m) => (
                            <div
                              key={`${m.uid}_${m.roleId}`}
                              className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                            >
                              <div>
                                <p className="font-bold text-sm">{m.name}</p>
                                <p className="text-xs text-[#252525]/75">
                                  {m.roleTitle} · {m.status}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await updateTeamMemberStatus(
                                      tm,
                                      m.uid,
                                      m.roleId,
                                      m.status === 'Active' ? 'Stepped Down' : 'Active'
                                    );
                                    await loadData();
                                  }}
                                  className="px-3 py-1 border border-[#101010] text-[11px] font-bold uppercase rounded-full"
                                >
                                  {m.status === 'Active' ? 'Mark Stepped Down' : 'Reactivate'}
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const conv = await getOrCreateConversation({
                                      uidA: user.uid,
                                      nameA: organizationProfile?.name || 'Organizer',
                                      uidB: m.uid,
                                      nameB: m.name,
                                      contextType: 'event',
                                      contextTitle: ev?.title || 'Event Team',
                                    });
                                    setActiveConvId(conv.id);
                                    setTab('messages');
                                  }}
                                  className="px-3 py-1 bg-[#101010] text-[#F1E9D8] text-[11px] font-bold uppercase rounded-full"
                                >
                                  Chat
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'messages' && (
              <MessagingPanel
                currentUid={user.uid}
                currentName={organizationProfile?.name || user.email || 'Organization'}
                initialConversationId={activeConvId}
              />
            )}

            {tab === 'notifications' && <NotificationsPanel notifications={notifications} />}

            {tab === 'profile' && (
              <div className="space-y-6">
                <OrganizationProfileForm
                  onSaved={() => {
                    void loadData();
                    onRefreshPublicEvents();
                  }}
                />

                {organizationProfile && !organizationProfile.verified && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!verDomain.trim()) return;
                      await submitVerificationRequest({
                        org: organizationProfile,
                        officialDomain: verDomain,
                        notes: verNotes,
                      });
                      setVerDomain('');
                      setVerNotes('');
                      await loadData();
                      setFeedback('Verification request submitted for administrator review.');
                    }}
                    className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6 space-y-4"
                  >
                    <h3 className="font-display text-2xl uppercase">
                      REQUEST ORGANIZATION VERIFICATION
                    </h3>
                    <p className="text-xs text-[#252525]/80">
                      Verified status is granted only after an administrator reviews your
                      official domain and organization details.
                    </p>
                    {verificationReqs.some((r) => r.status === 'Pending') ? (
                      <p className="text-xs font-bold text-[#BC382A]">
                        A verification request is currently pending review.
                      </p>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <input
                            type="text"
                            required
                            value={verDomain}
                            onChange={(e) => setVerDomain(e.target.value)}
                            placeholder="Official website or .edu domain"
                            className="px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
                          />
                          <input
                            type="text"
                            value={verNotes}
                            onChange={(e) => setVerNotes(e.target.value)}
                            placeholder="Additional verification notes"
                            className="px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A]"
                        >
                          Submit Verification Request
                        </button>
                      </>
                    )}
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {publisherOpen && organizationProfile && (
        <EventPublisherModal
          org={organizationProfile}
          existingEvent={editingEvent}
          onClose={() => {
            setPublisherOpen(false);
            setEditingEvent(null);
          }}
          onSaved={() => {
            setPublisherOpen(false);
            setEditingEvent(null);
            void loadData();
            onRefreshPublicEvents();
            setFeedback('Event saved successfully.');
          }}
        />
      )}
    </div>
  );
};
