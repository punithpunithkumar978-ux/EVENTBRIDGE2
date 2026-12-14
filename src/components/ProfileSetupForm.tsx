import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ROLES, EVENT_CATEGORIES, ORGANIZATION_TYPES } from '../data/roles';
import { BLUEPRINT_LIMITS, isSafeHttpUrl, parseCsvList } from '../lib/validation';
import {
  saveIndividualProfile,
  saveOrganizationProfile,
} from '../services/firestoreService';
import { uploadImageAsset } from '../services/storageService';
import { EventCategory, OrganizationType, UserPublicProfile } from '../types/domain';

interface ProfileSetupFormProps {
  onSaved?: () => void;
}

export const IndividualProfileForm: React.FC<ProfileSetupFormProps> = ({ onSaved }) => {
  const { user, individualProfile, individualPrivate, refreshAccountData } = useAuth();

  const [displayName, setDisplayName] = useState(
    individualProfile?.displayName || user?.displayName || ''
  );
  const [headline, setHeadline] = useState(individualProfile?.headline || '');
  const [bio, setBio] = useState(individualProfile?.bio || '');
  const [photoUrl, setPhotoUrl] = useState(individualProfile?.photoUrl || user?.photoURL || '');
  const [college, setCollege] = useState(individualProfile?.college || '');
  const [course, setCourse] = useState(individualProfile?.course || '');
  const [year, setYear] = useState(individualProfile?.year || '');
  const [location, setLocation] = useState(individualProfile?.location || '');
  const [skillsInput, setSkillsInput] = useState(individualProfile?.skills.join(', ') || '');
  const [interestsInput, setInterestsInput] = useState(
    individualProfile?.interests.join(', ') || ''
  );
  const [preferredRoles, setPreferredRoles] = useState<string[]>(
    individualProfile?.preferredRoles || []
  );
  const [preferredCategories, setPreferredCategories] = useState<EventCategory[]>(
    individualProfile?.preferredCategories || []
  );
  const [experience, setExperience] = useState(individualProfile?.experience || '');
  const [portfolioUrl, setPortfolioUrl] = useState(individualProfile?.portfolioUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(individualProfile?.linkedinUrl || '');
  const [githubUrl, setGithubUrl] = useState(individualProfile?.githubUrl || '');
  const [availability, setAvailability] = useState<UserPublicProfile['availability']>(
    individualProfile?.availability || 'Available'
  );
  const [phone, setPhone] = useState(individualPrivate?.phone || '');
  const [visibility, setVisibility] = useState(
    individualProfile?.visibility || {
      showCollege: true,
      showExperience: true,
      showLinks: true,
      showInDirectory: true,
    }
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return null;

  const toggleRole = (roleTitle: string) => {
    setPreferredRoles((prev) =>
      prev.includes(roleTitle)
        ? prev.filter((r) => r !== roleTitle)
        : prev.length < 10
        ? [...prev, roleTitle]
        : prev
    );
  };

  const toggleCategory = (cat: EventCategory) => {
    setPreferredCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageAsset('profiles', user.uid, file);
      setPhotoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (displayName.trim().length < BLUEPRINT_LIMITS.displayNameMin) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    if (!location.trim()) {
      setError('Location is required (e.g. Bengaluru, Campus, Remote).');
      return;
    }
    if (!isSafeHttpUrl(portfolioUrl) || !isSafeHttpUrl(linkedinUrl) || !isSafeHttpUrl(githubUrl)) {
      setError('Portfolio, LinkedIn, and GitHub URLs must start with http:// or https://.');
      return;
    }

    setSaving(true);
    try {
      await saveIndividualProfile(
        user.uid,
        !individualProfile,
        {
          displayName,
          headline,
          bio,
          photoUrl,
          college,
          course,
          year,
          location,
          skills: parseCsvList(skillsInput, BLUEPRINT_LIMITS.skillsMaxItems),
          interests: parseCsvList(interestsInput, BLUEPRINT_LIMITS.interestsMaxItems),
          preferredRoles,
          preferredCategories,
          experience,
          portfolioUrl,
          linkedinUrl,
          githubUrl,
          availability,
          visibility,
        },
        {
          email: user.email || '',
          phone,
          savedEventIds: individualPrivate?.savedEventIds || [],
        }
      );
      await refreshAccountData();
      setSuccess('Profile saved to Cloud Firestore.');
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-2xl uppercase">INDIVIDUAL PROFILE</h2>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#291713]/10">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Profile preview"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-[#291713]/20"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#F5A623] flex items-center justify-center font-display text-2xl text-[#101010]">
              {(displayName || 'U').slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="flex-1 space-y-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F1E9D8] hover:bg-[#F5A623] rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Profile Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="Or paste photo URL (https://...)"
              className="w-full px-3 py-2 text-xs bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Location *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State or Remote"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Headline
            </label>
            <input
              type="text"
              maxLength={140}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Final-Year CS Student · Technical Mentor & Hackathon Organizer"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Bio</label>
            <textarea
              rows={3}
              maxLength={1200}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              College / University
            </label>
            <input
              type="text"
              maxLength={120}
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Course</label>
              <input
                type="text"
                maxLength={120}
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="B.Tech CSE"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Year</label>
              <input
                type="text"
                maxLength={40}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="3rd Year"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, Event Logistics, Public Speaking"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Interests (comma-separated)
            </label>
            <input
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              placeholder="Hackathons, AI, Community"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
        </div>

        {/* Multi-select Preferred Roles */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-2">
            Available Roles (select all that apply)
          </label>
          <div className="flex flex-wrap gap-2">
            {DEFAULT_ROLES.map((r) => {
              const active = preferredRoles.includes(r.title);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => toggleRole(r.title)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#101010] text-[#FFB52E]'
                      : 'bg-[#F1E9D8] text-[#101010] hover:bg-[#F5A623]'
                  }`}
                >
                  {r.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-select Event Categories */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-2">
            Preferred Event Categories
          </label>
          <div className="flex flex-wrap gap-2">
            {EVENT_CATEGORIES.map((cat) => {
              const active = preferredCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#BC382A] text-[#FFFFFF]'
                      : 'bg-[#F1E9D8] text-[#101010] hover:bg-[#F5A623]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Experience Summary
            </label>
            <textarea
              rows={2}
              maxLength={1200}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Previous events organized, mentored, or spoken at..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Portfolio URL
            </label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              GitHub URL
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Availability
            </label>
            <select
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as UserPublicProfile['availability'])
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
            >
              <option value="Available">Available</option>
              <option value="Open to Invites">Open to Invites</option>
              <option value="Busy">Busy</option>
            </select>
          </div>
        </div>

        {/* Private Phone (Isolated) */}
        <div className="pt-4 border-t border-[#291713]/10">
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Private Contact Phone (Never shown publicly)
          </label>
          <input
            type="tel"
            maxLength={32}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional private contact number"
            className="w-full sm:w-1/2 px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>

        {/* Public Visibility Controls */}
        <div className="pt-4 border-t border-[#291713]/10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A]">
            Public Talent Directory Visibility
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {[
              { key: 'showInDirectory' as const, label: 'List my profile in Explore Talent' },
              { key: 'showCollege' as const, label: 'Show college & course publicly' },
              { key: 'showExperience' as const, label: 'Show experience summary publicly' },
              { key: 'showLinks' as const, label: 'Show portfolio, LinkedIn & GitHub links' },
            ].map((item) => (
              <label key={item.key} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={visibility[item.key]}
                  onChange={(e) =>
                    setVisibility((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="accent-[#BC382A] w-4 h-4"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-xs font-semibold text-[#BC382A]">{error}</p>}
        {success && <p className="text-xs font-semibold text-[#16A34A]">{success}</p>}

        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
        >
          {saving ? 'Saving Profile...' : 'Save Individual Profile'}
        </button>
      </div>
    </form>
  );
};

export const OrganizationProfileForm: React.FC<ProfileSetupFormProps> = ({ onSaved }) => {
  const { user, organizationProfile, organizationPrivate, refreshAccountData } = useAuth();

  const [name, setName] = useState(organizationProfile?.name || '');
  const [type, setType] = useState<OrganizationType>(organizationProfile?.type || 'Startup');
  const [description, setDescription] = useState(organizationProfile?.description || '');
  const [website, setWebsite] = useState(organizationProfile?.website || '');
  const [logoUrl, setLogoUrl] = useState(organizationProfile?.logoUrl || '');
  const [location, setLocation] = useState(organizationProfile?.location || '');
  const [publicContactEmail, setPublicContactEmail] = useState(
    organizationProfile?.publicContactEmail || ''
  );
  const [contactEmail, setContactEmail] = useState(
    organizationPrivate?.contactEmail || user?.email || ''
  );
  const [contactPhone, setContactPhone] = useState(organizationPrivate?.contactPhone || '');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return null;

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageAsset('organizations', user.uid, file);
      setLogoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (name.trim().length < 2) {
      setError('Organization name must be at least 2 characters.');
      return;
    }
    if (!location.trim()) {
      setError('Location is required.');
      return;
    }
    if (!isSafeHttpUrl(website)) {
      setError('Website must start with http:// or https://.');
      return;
    }

    setSaving(true);
    try {
      await saveOrganizationProfile(
        user.uid,
        organizationProfile,
        {
          name,
          type,
          description,
          website,
          logoUrl,
          location,
          publicContactEmail,
        },
        {
          contactEmail: contactEmail || user.email || '',
          contactPhone,
        }
      );
      await refreshAccountData();
      setSuccess('Organization profile saved.');
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl uppercase">ORGANIZATION PROFILE</h2>
        <span className="text-xs font-semibold text-[#252525]/75">
          Status: {organizationProfile?.verified ? 'Verified Organization' : 'Unverified (Pending Admin Review)'}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#291713]/10">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt="Organization logo"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-xl object-cover border border-[#291713]/20"
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-[#101010] text-[#FFB52E] flex items-center justify-center font-display text-2xl">
            {(name || 'O').slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="flex-1 space-y-2">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F1E9D8] hover:bg-[#F5A623] rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Organization Logo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleLogoUpload}
              className="sr-only"
            />
          </label>
          <input
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="Or paste logo URL (https://...)"
            className="w-full px-3 py-2 text-xs bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Organization Name *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Organization Type *
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as OrganizationType)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          >
            {ORGANIZATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Location *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">Website</label>
          <input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Description
          </label>
          <textarea
            rows={3}
            maxLength={1600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Public Contact Email (Optional)
          </label>
          <input
            type="email"
            value={publicContactEmail}
            onChange={(e) => setPublicContactEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Private Contact Email *
          </label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Private Contact Phone
          </label>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl"
          />
        </div>
      </div>

      {error && <p className="text-xs font-semibold text-[#BC382A]">{error}</p>}
      {success && <p className="text-xs font-semibold text-[#16A34A]">{success}</p>}

      <button
        type="submit"
        disabled={saving}
        className="px-7 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
      >
        {saving ? 'Saving...' : 'Save Organization Profile'}
      </button>
    </form>
  );
};
