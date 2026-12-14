import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { DEFAULT_ROLES, EVENT_CATEGORIES } from '../data/roles';
import { BLUEPRINT_LIMITS, isSafeHttpUrl, parseCsvList } from '../lib/validation';
import {
  listEventRoles,
  RoleDraftInput,
  saveEventWithRoles,
} from '../services/firestoreService';
import { uploadImageAsset } from '../services/storageService';
import { EventCategory, EventFormat, EventItem, OrganizationProfile } from '../types/domain';

interface EventPublisherModalProps {
  org: OrganizationProfile;
  existingEvent?: EventItem | null;
  onClose: () => void;
  onSaved: () => void;
}

interface RoleFormState {
  id?: string;
  title: string;
  description: string;
  responsibilitiesCsv: string;
  skillsCsv: string;
  openings: number;
  applicationDeadline: string;
  eligibility: string;
  questionsCsv: string;
  isCustom: boolean;
}

export const EventPublisherModal: React.FC<EventPublisherModalProps> = ({
  org,
  existingEvent,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState(existingEvent?.title || '');
  const [coverImageUrl, setCoverImageUrl] = useState(existingEvent?.coverImageUrl || '');
  const [description, setDescription] = useState(existingEvent?.description || '');
  const [category, setCategory] = useState<EventCategory>(
    existingEvent?.category || 'Hackathons'
  );
  const [format, setFormat] = useState<EventFormat>(existingEvent?.format || 'offline');
  const [location, setLocation] = useState(existingEvent?.location || org.location || '');
  const [startDate, setStartDate] = useState(existingEvent?.startDate || '');
  const [endDate, setEndDate] = useState(existingEvent?.endDate || '');
  const [registrationDeadline, setRegistrationDeadline] = useState(
    existingEvent?.registrationDeadline || ''
  );
  const [eligibility, setEligibility] = useState(
    existingEvent?.eligibility || 'Open to students, professionals, and builders'
  );
  const [skillsCsv, setSkillsCsv] = useState(existingEvent?.requiredSkills.join(', ') || '');
  const [registrationOpen, setRegistrationOpen] = useState(
    existingEvent ? existingEvent.registrationOpen : true
  );
  const [status, setStatus] = useState<'draft' | 'published' | 'closed'>(
    existingEvent && existingEvent.status !== 'removed'
      ? existingEvent.status
      : 'published'
  );

  const [roles, setRoles] = useState<RoleFormState[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!existingEvent) return;
    setLoadingRoles(true);
    listEventRoles(existingEvent.id)
      .then((loaded) => {
        setRoles(
          loaded.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            responsibilitiesCsv: r.responsibilities.join(' | '),
            skillsCsv: r.requiredSkills.join(', '),
            openings: r.openings,
            applicationDeadline: r.applicationDeadline,
            eligibility: r.eligibility,
            questionsCsv: r.questions.join(' | '),
            isCustom: r.isCustom,
          }))
        );
      })
      .finally(() => setLoadingRoles(false));
  }, [existingEvent]);

  const addPresetRole = (presetId: string) => {
    const def = DEFAULT_ROLES.find((r) => r.id === presetId);
    if (!def) return;
    setRoles((prev) => [
      ...prev,
      {
        title: def.title,
        description: def.description,
        responsibilitiesCsv: def.responsibilities.join(' | '),
        skillsCsv: def.skills.join(', '),
        openings: 2,
        applicationDeadline: registrationDeadline || startDate || 'TBD',
        eligibility: eligibility || 'Open',
        questionsCsv: 'Why are you excited to join this role?',
        isCustom: false,
      },
    ]);
  };

  const addCustomRole = () => {
    setRoles((prev) => [
      ...prev,
      {
        title: '',
        description: '',
        responsibilitiesCsv: '',
        skillsCsv: '',
        openings: 1,
        applicationDeadline: registrationDeadline || startDate || 'TBD',
        eligibility: eligibility || 'Open',
        questionsCsv: 'Describe relevant experience for this role.',
        isCustom: true,
      },
    ]);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageAsset('events', org.id, file);
      setCoverImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < BLUEPRINT_LIMITS.eventTitleMin) {
      setError('Event title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < BLUEPRINT_LIMITS.eventDescriptionMin) {
      setError('Event description must be at least 10 characters.');
      return;
    }
    if (!location.trim() || !startDate.trim() || !registrationDeadline.trim()) {
      setError('Location, start date, and registration deadline are required.');
      return;
    }
    if (!isSafeHttpUrl(coverImageUrl)) {
      setError('Cover image URL must start with http:// or https://.');
      return;
    }
    for (const r of roles) {
      if (r.title.trim().length < 2) {
        setError('Every team role must have a title of at least 2 characters.');
        return;
      }
    }

    const mappedRoles: RoleDraftInput[] = roles.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description || 'Event team contributor role',
      responsibilities: r.responsibilitiesCsv
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean),
      requiredSkills: parseCsvList(r.skillsCsv, 15),
      openings: Math.max(1, r.openings),
      applicationDeadline: r.applicationDeadline || registrationDeadline,
      eligibility: r.eligibility || eligibility,
      questions: r.questionsCsv
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean),
      isCustom: r.isCustom,
    }));

    setSaving(true);
    try {
      await saveEventWithRoles(
        org,
        {
          id: existingEvent?.id,
          title,
          coverImageUrl,
          description,
          category,
          location,
          format,
          startDate,
          endDate,
          registrationDeadline,
          eligibility,
          requiredSkills: parseCsvList(skillsCsv, BLUEPRINT_LIMITS.skillsMaxItems),
          registrationOpen,
          status,
        },
        mappedRoles
      );
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101010]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={existingEvent ? 'Edit Event' : 'Publish New Event'}
    >
      <div className="bg-[#FFFFFF] text-[#101010] rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 border border-[#291713]">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#291713]/15">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A]">
              {org.name}
            </p>
            <h2 className="font-display text-3xl uppercase">
              {existingEvent ? 'EDIT EVENT & ROLES' : 'PUBLISH EVENT & RECRUIT TEAM'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F1E9D8]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Event Title *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Campus Builders Hackathon 2026"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Event Cover Banner
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F1E9D8] hover:bg-[#F5A623] rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Banner Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleBannerUpload}
                    className="sr-only"
                  />
                </label>
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="Or paste banner image URL (https://...)"
                  className="flex-1 min-w-[220px] px-3.5 py-2 text-xs bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Format *
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as EventFormat)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              >
                <option value="offline">Offline / In-Person</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Location / Venue *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Auditorium / City / Zoom"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Required Event Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsCsv}
                onChange={(e) => setSkillsCsv(e.target.value)}
                placeholder="React, Stage Logistics, Design"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Start Date & Time *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Registration Deadline *
              </label>
              <input
                type="date"
                required
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Publication Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'closed')}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              >
                <option value="published">Published (Visible in Discovery)</option>
                <option value="draft">Draft (Private to Organization)</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Eligibility Criteria *
              </label>
              <input
                type="text"
                required
                maxLength={300}
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                Event Description *
              </label>
              <textarea
                rows={4}
                required
                maxLength={4000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer">
                <input
                  type="checkbox"
                  checked={registrationOpen}
                  onChange={(e) => setRegistrationOpen(e.target.checked)}
                  className="accent-[#BC382A] w-4 h-4"
                />
                <span>Accept Attendee Registrations</span>
              </label>
            </div>
          </div>

          {/* Roles Builder */}
          <div className="pt-6 border-t border-[#291713]/15">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-2xl uppercase">EVENT-TEAM ROLES</h3>
                <p className="text-xs text-[#252525]/75">
                  Add standard roles or create custom roles with screening questions.
                </p>
              </div>
              <button
                type="button"
                onClick={addCustomRole}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#101010] text-[#FFB52E] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] hover:text-white"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Role</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-5">
              {DEFAULT_ROLES.map((dr) => (
                <button
                  key={dr.id}
                  type="button"
                  onClick={() => addPresetRole(dr.id)}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#F1E9D8] hover:bg-[#F5A623] rounded-lg transition-colors"
                >
                  + {dr.title}
                </button>
              ))}
            </div>

            {loadingRoles ? (
              <p className="text-xs text-[#252525]/70">Loading existing roles...</p>
            ) : roles.length === 0 ? (
              <div className="p-5 bg-[#F1E9D8]/50 border border-[#291713]/15 rounded-xl text-xs text-[#252525]">
                No team roles added yet. Add roles above if you are recruiting crew, mentors,
                speakers, or volunteers for this event.
              </div>
            ) : (
              <div className="space-y-4">
                {roles.map((role, idx) => (
                  <div
                    key={role.id || idx}
                    className="p-4 bg-[#F1E9D8]/45 border border-[#291713]/20 rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#BC382A]">
                        {role.isCustom ? 'Custom Role' : 'Role'} #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRoles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs text-[#BC382A] inline-flex items-center gap-1 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Role Title *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={role.title}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, title: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Openings *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={role.openings}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, openings: Number(e.target.value) || 1 }
                                  : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Role Description
                        </label>
                        <input
                          type="text"
                          maxLength={1200}
                          value={role.description}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, description: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Skills (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={role.skillsCsv}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, skillsCsv: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Application Deadline
                        </label>
                        <input
                          type="date"
                          value={role.applicationDeadline}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, applicationDeadline: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Eligibility
                        </label>
                        <input
                          type="text"
                          value={role.eligibility}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, eligibility: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Responsibilities (separate with | )
                        </label>
                        <input
                          type="text"
                          value={role.responsibilitiesCsv}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, responsibilitiesCsv: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold uppercase mb-1">
                          Application Questions (separate with | )
                        </label>
                        <input
                          type="text"
                          value={role.questionsCsv}
                          onChange={(e) =>
                            setRoles((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, questionsCsv: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-[#291713]/20 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <p className="text-xs font-semibold text-[#BC382A]">{error}</p>}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#291713]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#F1E9D8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
            >
              {saving ? 'Saving Event...' : existingEvent ? 'Save Changes' : 'Save & Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
