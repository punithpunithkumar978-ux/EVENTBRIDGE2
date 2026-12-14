import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Shield, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  adminReviewVerification,
  adminSetEventStatus,
  adminToggleOrgSuspension,
  adminToggleUserSuspension,
  adminUpdateReportStatus,
  loadAdminModerationData,
} from '../services/firestoreService';
import {
  EventItem,
  OrganizationProfile,
  ReportItem,
  UserPublicProfile,
  VerificationRequest,
} from '../types/domain';

interface AdminDashboardProps {
  onBack: () => void;
  onRefreshPublic: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onBack,
  onRefreshPublic,
}) => {
  const { user, isAdmin } = useAuth();
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [orgs, setOrgs] = useState<OrganizationProfile[]>([]);
  const [users, setUsers] = useState<UserPublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loadAdminModerationData();
      setVerifications(data.verificationRequests);
      setReports(data.reports);
      setEvents(data.events);
      setOrgs(data.organizations);
      setUsers(data.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) void loadAll();
  }, [isAdmin]);

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-28 px-5">
        <div className="max-w-lg mx-auto bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-8 text-center">
          <Shield className="w-8 h-8 text-[#BC382A] mx-auto mb-3" />
          <h1 className="font-display text-3xl uppercase mb-2">RESTRICTED ADMIN AREA</h1>
          <p className="text-sm text-[#252525] mb-6">
            Moderation tools are accessible strictly to authorized platform administrators.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase rounded-full"
          >
            Return
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Workspace</span>
            </button>
            <h1 className="font-display text-4xl uppercase">ADMIN MODERATION & VERIFICATION</h1>
          </div>
          <span className="text-xs font-mono bg-[#101010] text-[#FFB52E] px-4 py-2 rounded-full">
            Admin: {user.email}
          </span>
        </div>

        {error && (
          <div className="p-4 bg-[#FFFFFF] border border-[#BC382A] rounded-xl text-sm text-[#BC382A]">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[#252525]/70">Loading moderation records...</p>
        ) : (
          <>
            {/* Verification Requests */}
            <section className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
              <h2 className="font-display text-2xl uppercase mb-4">
                ORGANIZATION VERIFICATION REQUESTS ({verifications.length})
              </h2>
              {verifications.length === 0 ? (
                <p className="text-sm text-[#252525]/75">No verification requests submitted.</p>
              ) : (
                <div className="divide-y divide-[#291713]/10">
                  {verifications.map((req) => (
                    <div
                      key={req.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm">
                          {req.organizationName} ({req.officialDomain})
                        </p>
                        <p className="text-xs text-[#252525]/75">
                          Status: {req.status} · {req.notes}
                        </p>
                      </div>
                      {req.status === 'Pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await adminReviewVerification(req, true, user.uid);
                              await loadAll();
                              onRefreshPublic();
                            }}
                            className="inline-flex items-center gap-1 px-4 py-1.5 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase rounded-full"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminReviewVerification(req, false, user.uid);
                              await loadAll();
                            }}
                            className="inline-flex items-center gap-1 px-4 py-1.5 border border-[#BC382A] text-[#BC382A] text-xs font-bold uppercase rounded-full"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Reports */}
            <section className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
              <h2 className="font-display text-2xl uppercase mb-4">
                REPORTED CONTENT ({reports.length})
              </h2>
              {reports.length === 0 ? (
                <p className="text-sm text-[#252525]/75">No reports in queue.</p>
              ) : (
                <div className="divide-y divide-[#291713]/10">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-bold uppercase text-[#BC382A]">
                          {rep.targetType} · {rep.status}
                        </p>
                        <p className="font-bold text-sm">{rep.targetLabel || rep.targetId}</p>
                        <p className="text-xs text-[#252525]">{rep.reason}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdateReportStatus(rep.id, 'Actioned');
                            await loadAll();
                          }}
                          className="px-3.5 py-1.5 bg-[#BC382A] text-white text-xs font-bold uppercase rounded-full"
                        >
                          Mark Actioned
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdateReportStatus(rep.id, 'Dismissed');
                            await loadAll();
                          }}
                          className="px-3.5 py-1.5 border border-[#101010] text-xs font-bold uppercase rounded-full"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Events & Accounts Moderation */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">EVENTS ({events.length})</h2>
                <div className="divide-y divide-[#291713]/10 max-h-80 overflow-y-auto">
                  {events.map((ev) => (
                    <div key={ev.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm">{ev.title}</p>
                        <p className="text-xs text-[#252525]/75">
                          {ev.organizationName} · {ev.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminSetEventStatus(
                            ev.id,
                            ev.status === 'removed' ? 'published' : 'removed'
                          );
                          await loadAll();
                          onRefreshPublic();
                        }}
                        className="px-3 py-1 border border-[#BC382A] text-[#BC382A] text-[11px] font-bold uppercase rounded-full"
                      >
                        {ev.status === 'removed' ? 'Restore' : 'Remove'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6">
                <h2 className="font-display text-2xl uppercase mb-4">
                  ACCOUNTS ({orgs.length} Orgs · {users.length} Users)
                </h2>
                <div className="divide-y divide-[#291713]/10 max-h-80 overflow-y-auto">
                  {orgs.map((o) => (
                    <div key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm">{o.name} (Org)</p>
                        <p className="text-xs text-[#252525]/75">
                          {o.suspended ? 'Suspended' : 'Active'} ·{' '}
                          {o.verified ? 'Verified' : 'Unverified'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminToggleOrgSuspension(o.id, !o.suspended);
                          await loadAll();
                          onRefreshPublic();
                        }}
                        className="px-3 py-1 border border-[#101010] text-[11px] font-bold uppercase rounded-full"
                      >
                        {o.suspended ? 'Reinstate' : 'Suspend'}
                      </button>
                    </div>
                  ))}
                  {users.map((u) => (
                    <div key={u.uid} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm">{u.displayName} (Individual)</p>
                        <p className="text-xs text-[#252525]/75">
                          {u.suspended ? 'Suspended' : 'Active'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminToggleUserSuspension(u.uid, !u.suspended);
                          await loadAll();
                          onRefreshPublic();
                        }}
                        className="px-3 py-1 border border-[#101010] text-[11px] font-bold uppercase rounded-full"
                      >
                        {u.suspended ? 'Reinstate' : 'Suspend'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
