import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Flag,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  cancelAttendeeRegistration,
  listEventRoles,
  listUserApplications,
  listUserRegistrations,
  registerAsAttendee,
  submitReport,
  submitRoleApplication,
  toggleSavedEvent,
} from '../services/firestoreService';
import {
  AppRoute,
  AttendeeRegistration,
  EventItem,
  EventRole,
  RoleApplication,
} from '../types/domain';
import { EditorialImage } from './EditorialGraphics';

interface EventDetailViewProps {
  event: EventItem;
  onBack: () => void;
  onNavigate: (route: AppRoute) => void;
}

export const EventDetailView: React.FC<EventDetailViewProps> = ({
  event,
  onBack,
  onNavigate,
}) => {
  const { user, registry, individualProfile, individualPrivate, refreshAccountData } = useAuth();

  const [roles, setRoles] = useState<EventRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [myReg, setMyReg] = useState<AttendeeRegistration | null>(null);
  const [myApps, setMyApps] = useState<RoleApplication[]>([]);

  const [applyingRole, setApplyingRole] = useState<EventRole | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [appNote, setAppNote] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isIndividual = registry?.accountType === 'individual';
  const isSaved = Boolean(individualPrivate?.savedEventIds.includes(event.id));

  const loadContext = async () => {
    setLoadingRoles(true);
    try {
      const loadedRoles = await listEventRoles(event.id, event.status);
      setRoles(loadedRoles);
      if (user && isIndividual) {
        const [regs, apps] = await Promise.all([
          listUserRegistrations(user.uid),
          listUserApplications(user.uid),
        ]);
        setMyReg(regs.find((r) => r.eventId === event.id) || null);
        setMyApps(apps.filter((a) => a.eventId === event.id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingRoles(false);
    }
  };

  useEffect(() => {
    void loadContext();
  }, [event.id, user?.uid, isIndividual]);

  const handleAttendeeRegister = async () => {
    setError('');
    setFeedback('');
    if (!user) {
      onNavigate('login');
      return;
    }
    if (!isIndividual || !individualProfile) {
      setError('Complete an Individual profile to register as an attendee.');
      return;
    }
    setBusy(true);
    try {
      await registerAsAttendee(event, user.uid, individualProfile.displayName);
      await loadContext();
      setFeedback('Attendee registration confirmed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCancelAttendee = async () => {
    if (!myReg) return;
    setBusy(true);
    setError('');
    try {
      await cancelAttendeeRegistration(myReg.id);
      await loadContext();
      setFeedback('Attendee registration cancelled.');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingRole || !user || !individualProfile) return;
    setBusy(true);
    setError('');
    try {
      await submitRoleApplication(
        event,
        applyingRole,
        user.uid,
        individualProfile.displayName,
        answers,
        appNote
      );
      setApplyingRole(null);
      setAnswers({});
      setAppNote('');
      await loadContext();
      setFeedback(`Application submitted for ${applyingRole.title}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSave = async () => {
    if (!user || !individualPrivate) return;
    try {
      await toggleSavedEvent(user.uid, individualPrivate, event.id);
      await refreshAccountData();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || reportReason.trim().length < 5) {
      setError('Provide at least 5 characters explaining the report.');
      return;
    }
    setBusy(true);
    try {
      await submitReport({
        reporterUid: user.uid,
        targetType: 'event',
        targetId: event.id,
        targetLabel: event.title,
        reason: reportReason,
      });
      setReportOpen(false);
      setReportReason('');
      setFeedback('Report submitted for administrator review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1100px] mx-auto px-5 sm:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#101010] hover:text-[#BC382A] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Events</span>
        </button>

        {/* Event Banner & Core Details */}
        <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl overflow-hidden mb-8">
          <div className="h-56 sm:h-72 bg-[#291713]">
            <EditorialImage
              src={event.coverImageUrl || ''}
              alt={event.title}
              fallbackTitle={event.title}
              fallbackVariant="dark"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="text-xs text-[#252525]/80 flex items-center gap-2 flex-wrap">
                <span className="font-bold uppercase tracking-wider text-[#BC382A]">
                  {event.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{event.format}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{event.startDate}</span>
              </div>

              <div className="flex items-center gap-2">
                {isIndividual && (
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                      isSaved
                        ? 'bg-[#F5A623] border-[#101010] text-[#101010]'
                        : 'border-[#291713]/25 hover:bg-[#F1E9D8]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                )}
                {user && (
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#252525]/75 hover:text-[#BC382A] border border-[#291713]/20"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>
                )}
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl uppercase text-[#101010] leading-tight mb-4">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-[#291713] font-semibold mb-6">
              <span>Hosted by {event.organizationName}</span>
              {event.organizationVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                  <ShieldCheck className="w-4 h-4" />
                  Verified Organization
                </span>
              )}
              <span aria-hidden="true">·</span>
              <span>{event.organizationType}</span>
            </div>

            <p className="text-base text-[#252525] leading-relaxed whitespace-pre-line mb-8">
              {event.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-y border-[#291713]/15 text-sm">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#252525]/65 block mb-1">
                  Location
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="w-4 h-4 text-[#BC382A]" />
                  {event.location}
                </span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[#252525]/65 block mb-1">
                  Event Date
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium">
                  <Calendar className="w-4 h-4 text-[#BC382A]" />
                  {event.startDate}
                </span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[#252525]/65 block mb-1">
                  Registration Deadline
                </span>
                <span className="font-mono tabular-nums font-medium">
                  {event.registrationDeadline}
                </span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[#252525]/65 block mb-1">
                  Eligibility
                </span>
                <span className="font-medium">{event.eligibility}</span>
              </div>
            </div>

            {event.requiredSkills.length > 0 && (
              <p className="text-xs text-[#252525]/80 mt-4">
                <strong className="uppercase tracking-wider text-[#101010]">Relevant Skills: </strong>
                {event.requiredSkills.join(' · ')}
              </p>
            )}
          </div>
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

        {/* WORKFLOW 1: ATTENDEE REGISTRATION (SEPARATE FROM TEAM ROLES) */}
        <section className="bg-[#101010] text-[#F1E9D8] rounded-2xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F5A623] mb-1">
                Attendee Pass
              </p>
              <h2 className="font-display text-3xl uppercase text-[#FFFFFF] mb-2">
                ATTEND THIS EVENT
              </h2>
              <p className="text-sm text-[#F1E9D8]/80 max-w-xl">
                Registering as an attendee reserves your participant spot and stays completely
                separate from event-team role applications.
              </p>
            </div>

            <div className="shrink-0">
              {!user ? (
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="px-6 py-3 bg-[#F5A623] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFB52E]"
                >
                  Sign In to Register
                </button>
              ) : !isIndividual ? (
                <span className="text-xs text-[#F1E9D8]/70">
                  Switch to an Individual account to register as an attendee.
                </span>
              ) : myReg?.status === 'Confirmed' ? (
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFB52E]">
                    <Check className="w-4 h-4" />
                    Registered as Attendee
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCancelAttendee}
                    className="px-4 py-2 border border-[#F1E9D8]/30 text-xs font-bold uppercase rounded-full hover:bg-[#252525]"
                  >
                    Cancel Spot
                  </button>
                </div>
              ) : myReg?.status === 'Cancelled' ? (
                <span className="text-xs text-[#F1E9D8]/70">Registration Cancelled</span>
              ) : !event.registrationOpen || event.status !== 'published' ? (
                <span className="text-xs font-bold uppercase text-[#FFB52E]">
                  Attendee Registration Closed
                </span>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAttendeeRegister}
                  className="px-7 py-3.5 bg-[#F5A623] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFB52E] transition-colors"
                >
                  {busy ? 'Confirming...' : 'Register as Attendee'}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* WORKFLOW 2: TEAM ROLE APPLICATIONS */}
        <section>
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#BC382A] mb-1">
              Event-Team Recruitment
            </p>
            <h2 className="font-display text-3xl uppercase text-[#101010]">
              APPLY FOR A TEAM ROLE
            </h2>
          </div>

          {loadingRoles ? (
            <p className="text-sm text-[#252525]/70">Loading open team roles...</p>
          ) : roles.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-8 text-sm text-[#252525]">
              This event currently has no open team roles listed.
            </div>
          ) : (
            <div className="space-y-4">
              {roles.map((role) => {
                const existingApp = myApps.find((a) => a.roleId === role.id);
                const remaining = Math.max(0, role.openings - role.filledCount);
                return (
                  <div
                    key={role.id}
                    className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-3">
                      <div>
                        <h3 className="font-display text-2xl uppercase text-[#101010]">
                          {role.title}
                        </h3>
                        <p className="text-xs text-[#252525]/75 font-mono tabular-nums mt-1">
                          {remaining} of {role.openings} openings remaining · Apply by{' '}
                          {role.applicationDeadline}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {existingApp ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#BC382A]">
                            Application Status: {existingApp.status}
                          </span>
                        ) : !user ? (
                          <button
                            type="button"
                            onClick={() => onNavigate('login')}
                            className="px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A]"
                          >
                            Sign In to Apply
                          </button>
                        ) : !isIndividual ? (
                          <span className="text-xs text-[#252525]/70">
                            Individual accounts only
                          </span>
                        ) : !individualProfile ? (
                          <button
                            type="button"
                            onClick={() => onNavigate('dashboard')}
                            className="px-5 py-2.5 bg-[#F5A623] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full"
                          >
                            Complete Profile First
                          </button>
                        ) : remaining === 0 ? (
                          <span className="text-xs font-bold uppercase text-[#252525]/60">
                            Role Filled
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setApplyingRole(role);
                              setAnswers({});
                              setAppNote('');
                            }}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#BC382A] text-[#FFFFFF] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#101010] transition-colors"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Apply for Role</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#252525] leading-relaxed mb-3">
                      {role.description}
                    </p>
                    {role.responsibilities.length > 0 && (
                      <ul className="list-disc list-inside text-xs text-[#252525]/85 space-y-1 mb-3">
                        {role.responsibilities.map((resp) => (
                          <li key={resp}>{resp}</li>
                        ))}
                      </ul>
                    )}
                    {role.requiredSkills.length > 0 && (
                      <p className="text-xs text-[#252525]/75">
                        <strong className="text-[#101010]">Skills: </strong>
                        {role.requiredSkills.join(' · ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Role Application Modal */}
      {applyingRole && (
        <div
          className="fixed inset-0 z-50 bg-[#101010]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmitApplication}
            className="bg-[#FFFFFF] text-[#101010] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#291713] space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A]">
                  {event.title}
                </p>
                <h3 className="font-display text-2xl uppercase">
                  APPLY: {applyingRole.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyingRole(null)}
                className="p-2 rounded-full hover:bg-[#F1E9D8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {applyingRole.questions.map((q, idx) => (
              <div key={idx}>
                <label className="block text-xs font-bold text-[#101010] mb-1.5">{q}</label>
                <textarea
                  rows={2}
                  required
                  value={answers[q] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q]: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                Additional Note to Organizers
              </label>
              <textarea
                rows={3}
                maxLength={1500}
                value={appNote}
                onChange={(e) => setAppNote(e.target.value)}
                placeholder="Links, availability details, or context..."
                className="w-full px-3.5 py-2 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setApplyingRole(null)}
                className="px-4 py-2 border border-[#101010] text-xs font-bold uppercase rounded-full"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full hover:bg-[#BC382A]"
              >
                {busy ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#101010]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleReportSubmit}
            className="bg-[#FFFFFF] text-[#101010] rounded-2xl max-w-md w-full p-6 border border-[#291713] space-y-4"
          >
            <h3 className="font-display text-2xl uppercase">REPORT EVENT</h3>
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={800}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain why this event violates community or safety guidelines..."
              className="w-full px-3.5 py-2 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-4 py-2 border border-[#101010] text-xs font-bold uppercase rounded-full"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 bg-[#BC382A] text-white text-xs font-bold uppercase rounded-full"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
