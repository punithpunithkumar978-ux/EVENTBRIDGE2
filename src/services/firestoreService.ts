import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  BLUEPRINT_LIMITS,
  makeSafeId,
  sanitizeList,
  sanitizeText,
} from '../lib/validation';
import {
  AccountRegistry,
  AccountType,
  ApplicationStatus,
  AttendeeRegistration,
  Conversation,
  EventItem,
  EventRole,
  EventStatus,
  EventTeam,
  EventTeamMember,
  Invitation,
  InvitationStatus,
  Message,
  NotificationItem,
  OrganizationPrivateInfo,
  OrganizationProfile,
  ReportItem,
  RoleApplication,
  UserPrivateInfo,
  UserPublicProfile,
  VerificationRequest,
} from '../types/domain';

function toIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapUserPublic(data: Record<string, unknown>): UserPublicProfile {
  return {
    uid: String(data.uid || ''),
    accountType: 'individual',
    displayName: String(data.displayName || ''),
    headline: String(data.headline || ''),
    bio: String(data.bio || ''),
    photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
    college: data.college ? String(data.college) : undefined,
    course: data.course ? String(data.course) : undefined,
    year: data.year ? String(data.year) : undefined,
    location: String(data.location || ''),
    skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
    interests: Array.isArray(data.interests) ? data.interests.map(String) : [],
    preferredRoles: Array.isArray(data.preferredRoles) ? data.preferredRoles.map(String) : [],
    preferredCategories: Array.isArray(data.preferredCategories)
      ? (data.preferredCategories as UserPublicProfile['preferredCategories'])
      : [],
    experience: String(data.experience || ''),
    portfolioUrl: data.portfolioUrl ? String(data.portfolioUrl) : undefined,
    linkedinUrl: data.linkedinUrl ? String(data.linkedinUrl) : undefined,
    githubUrl: data.githubUrl ? String(data.githubUrl) : undefined,
    availability: (data.availability as UserPublicProfile['availability']) || 'Available',
    visibility: (data.visibility as UserPublicProfile['visibility']) || {
      showCollege: true,
      showExperience: true,
      showLinks: true,
      showInDirectory: true,
    },
    directoryListed: Boolean(
      data.directoryListed !== undefined
        ? data.directoryListed
        : !data.suspended && (data.visibility as UserPublicProfile['visibility'])?.showInDirectory
    ),
    suspended: Boolean(data.suspended),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function mapOrganization(data: Record<string, unknown>): OrganizationProfile {
  return {
    id: String(data.id || ''),
    ownerUid: String(data.ownerUid || ''),
    name: String(data.name || ''),
    type: (data.type as OrganizationProfile['type']) || 'Community',
    description: String(data.description || ''),
    website: data.website ? String(data.website) : undefined,
    logoUrl: data.logoUrl ? String(data.logoUrl) : undefined,
    location: String(data.location || ''),
    publicContactEmail: data.publicContactEmail ? String(data.publicContactEmail) : undefined,
    verified: Boolean(data.verified),
    suspended: Boolean(data.suspended),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function mapEvent(data: Record<string, unknown>): EventItem {
  return {
    id: String(data.id || ''),
    organizationId: String(data.organizationId || ''),
    ownerUid: String(data.ownerUid || ''),
    organizationName: String(data.organizationName || ''),
    organizationType: (data.organizationType as EventItem['organizationType']) || 'Community',
    organizationVerified: Boolean(data.organizationVerified),
    title: String(data.title || ''),
    coverImageUrl: data.coverImageUrl ? String(data.coverImageUrl) : undefined,
    description: String(data.description || ''),
    category: (data.category as EventItem['category']) || 'Workshops',
    location: String(data.location || ''),
    format: (data.format as EventItem['format']) || 'offline',
    startDate: String(data.startDate || ''),
    endDate: data.endDate ? String(data.endDate) : undefined,
    registrationDeadline: String(data.registrationDeadline || ''),
    eligibility: String(data.eligibility || ''),
    requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills.map(String) : [],
    totalOpenings: Number(data.totalOpenings || 0),
    registrationOpen: Boolean(data.registrationOpen),
    status: (data.status as EventStatus) || 'draft',
    rolesCount: Number(data.rolesCount || 0),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function mapEventRole(data: Record<string, unknown>): EventRole {
  return {
    id: String(data.id || ''),
    eventId: String(data.eventId || ''),
    organizationId: String(data.organizationId || ''),
    ownerUid: String(data.ownerUid || ''),
    eventStatus: (data.eventStatus as EventStatus) || 'draft',
    title: String(data.title || ''),
    description: String(data.description || ''),
    responsibilities: Array.isArray(data.responsibilities) ? data.responsibilities.map(String) : [],
    requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills.map(String) : [],
    openings: Number(data.openings || 1),
    filledCount: Number(data.filledCount || 0),
    applicationDeadline: String(data.applicationDeadline || ''),
    eligibility: String(data.eligibility || ''),
    questions: Array.isArray(data.questions) ? data.questions.map(String) : [],
    isCustom: Boolean(data.isCustom),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

// ---------------- ACCOUNT & PROFILES ----------------

export async function getAccountRegistry(uid: string): Promise<AccountRegistry | null> {
  const path = `accountRegistry/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'accountRegistry', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid),
      accountType: d.accountType as AccountType,
      createdAt: toIso(d.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createAccountRegistry(uid: string, accountType: AccountType): Promise<void> {
  const path = `accountRegistry/${uid}`;
  try {
    await setDoc(doc(db, 'accountRegistry', uid), {
      uid,
      accountType,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsAdminRecord(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function getIndividualProfile(uid: string): Promise<UserPublicProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return mapUserPublic(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getIndividualPrivateInfo(uid: string): Promise<UserPrivateInfo | null> {
  const path = `users/${uid}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid),
      email: String(d.email || ''),
      phone: d.phone ? String(d.phone) : undefined,
      savedEventIds: Array.isArray(d.savedEventIds) ? d.savedEventIds.map(String) : [],
      updatedAt: toIso(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveIndividualProfile(
  uid: string,
  isNew: boolean,
  publicInput: Omit<UserPublicProfile, 'uid' | 'accountType' | 'directoryListed' | 'suspended' | 'createdAt' | 'updatedAt'>,
  privateInput: { email: string; phone?: string; savedEventIds?: string[] }
): Promise<void> {
  const publicPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  const cleanPublic: Record<string, unknown> = {
    uid,
    accountType: 'individual',
    displayName: sanitizeText(publicInput.displayName, BLUEPRINT_LIMITS.displayNameMax),
    headline: sanitizeText(publicInput.headline || '', BLUEPRINT_LIMITS.headlineMax),
    bio: sanitizeText(publicInput.bio || '', BLUEPRINT_LIMITS.bioMax),
    photoUrl: sanitizeText(publicInput.photoUrl || '', 600),
    college: sanitizeText(publicInput.college || '', 120),
    course: sanitizeText(publicInput.course || '', 120),
    year: sanitizeText(publicInput.year || '', 40),
    location: sanitizeText(publicInput.location || 'Remote', 100),
    skills: sanitizeList(publicInput.skills, BLUEPRINT_LIMITS.skillsMaxItems),
    interests: sanitizeList(publicInput.interests, BLUEPRINT_LIMITS.interestsMaxItems),
    preferredRoles: sanitizeList(publicInput.preferredRoles, BLUEPRINT_LIMITS.rolesMaxItems),
    preferredCategories: sanitizeList(publicInput.preferredCategories, 6),
    experience: sanitizeText(publicInput.experience || '', BLUEPRINT_LIMITS.bioMax),
    portfolioUrl: sanitizeText(publicInput.portfolioUrl || '', 300),
    linkedinUrl: sanitizeText(publicInput.linkedinUrl || '', 300),
    githubUrl: sanitizeText(publicInput.githubUrl || '', 300),
    availability: publicInput.availability,
    visibility: publicInput.visibility,
    directoryListed: Boolean(publicInput.visibility.showInDirectory),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        ...cleanPublic,
        suspended: false,
        createdAt: serverTimestamp(),
      });
    } else {
      const updatePayload = { ...cleanPublic };
      delete updatePayload.uid;
      delete updatePayload.accountType;
      await updateDoc(doc(db, 'users', uid), updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, publicPath);
  }

  const cleanPrivate: Record<string, unknown> = {
    uid,
    email: sanitizeText(privateInput.email, 160),
    phone: sanitizeText(privateInput.phone || '', 32),
    savedEventIds: sanitizeList(privateInput.savedEventIds || [], 100),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'private', 'info'), cleanPrivate);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }
}

export async function toggleSavedEvent(
  uid: string,
  privateInfo: UserPrivateInfo,
  eventId: string
): Promise<string[]> {
  const exists = privateInfo.savedEventIds.includes(eventId);
  const next = exists
    ? privateInfo.savedEventIds.filter((id) => id !== eventId)
    : sanitizeList([...privateInfo.savedEventIds, eventId], 100);
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      savedEventIds: next,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/private/info`);
  }
}

export async function getOrganizationByOwner(ownerUid: string): Promise<OrganizationProfile | null> {
  const path = 'organizations';
  try {
    const q = query(collection(db, 'organizations'), where('ownerUid', '==', ownerUid), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return mapOrganization(snap.docs[0].data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getOrganizationPrivateInfo(
  orgId: string
): Promise<OrganizationPrivateInfo | null> {
  const path = `organizations/${orgId}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'organizations', orgId, 'private', 'info'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      ownerUid: String(d.ownerUid),
      contactEmail: String(d.contactEmail || ''),
      contactPhone: d.contactPhone ? String(d.contactPhone) : undefined,
      updatedAt: toIso(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveOrganizationProfile(
  ownerUid: string,
  existingOrg: OrganizationProfile | null,
  input: Omit<OrganizationProfile, 'id' | 'ownerUid' | 'verified' | 'suspended' | 'createdAt' | 'updatedAt'>,
  privateInput: { contactEmail: string; contactPhone?: string }
): Promise<OrganizationProfile> {
  const orgId = existingOrg?.id || `org_${ownerUid}`;
  const path = `organizations/${orgId}`;

  const cleanOrg: Record<string, unknown> = {
    name: sanitizeText(input.name, BLUEPRINT_LIMITS.orgNameMax),
    type: input.type,
    description: sanitizeText(input.description || '', BLUEPRINT_LIMITS.orgDescriptionMax),
    website: sanitizeText(input.website || '', 300),
    logoUrl: sanitizeText(input.logoUrl || '', 600),
    location: sanitizeText(input.location || 'Remote', 120),
    publicContactEmail: sanitizeText(input.publicContactEmail || '', 160),
    updatedAt: serverTimestamp(),
  };

  try {
    if (!existingOrg) {
      await setDoc(doc(db, 'organizations', orgId), {
        id: orgId,
        ownerUid,
        ...cleanOrg,
        verified: false,
        suspended: false,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'organizations', orgId), cleanOrg);
    }
  } catch (error) {
    handleFirestoreError(error, existingOrg ? OperationType.UPDATE : OperationType.CREATE, path);
  }

  const cleanPrivate: Record<string, unknown> = {
    ownerUid,
    contactEmail: sanitizeText(privateInput.contactEmail, 160),
    contactPhone: sanitizeText(privateInput.contactPhone || '', 32),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'organizations', orgId, 'private', 'info'), cleanPrivate);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `organizations/${orgId}/private/info`);
  }

  const saved = await getOrganizationByOwner(ownerUid);
  if (!saved) {
    throw new Error('Organization saved, but could not reload record.');
  }
  return saved;
}

export async function listPublicTalentProfiles(): Promise<UserPublicProfile[]> {
  try {
    const q = query(
      collection(db, 'users'),
      where('directoryListed', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapUserPublic(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function listPublicOrganizations(): Promise<OrganizationProfile[]> {
  try {
    const q = query(
      collection(db, 'organizations'),
      where('suspended', '==', false),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOrganization(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'organizations');
  }
}

// ---------------- EVENTS & ROLES ----------------

export async function listPublishedEvents(): Promise<EventItem[]> {
  try {
    const q = query(collection(db, 'events'), where('status', '==', 'published'), limit(60));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapEvent(d.data() as Record<string, unknown>))
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }
}

export async function listOrganizationEvents(ownerUid: string): Promise<EventItem[]> {
  try {
    const q = query(collection(db, 'events'), where('ownerUid', '==', ownerUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapEvent(d.data() as Record<string, unknown>))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }
}

export async function listEventRoles(eventId: string, _eventStatusHint?: EventStatus): Promise<EventRole[]> {
  try {
    const q = query(collection(db, 'events', eventId, 'roles'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapEventRole(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `events/${eventId}/roles`);
  }
}

export interface RoleDraftInput {
  id?: string;
  title: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  openings: number;
  applicationDeadline: string;
  eligibility: string;
  questions: string[];
  isCustom: boolean;
}

export async function saveEventWithRoles(
  org: OrganizationProfile,
  eventInput: {
    id?: string;
    title: string;
    coverImageUrl?: string;
    description: string;
    category: EventItem['category'];
    location: string;
    format: EventItem['format'];
    startDate: string;
    endDate?: string;
    registrationDeadline: string;
    eligibility: string;
    requiredSkills: string[];
    registrationOpen: boolean;
    status: 'draft' | 'published' | 'closed';
  },
  rolesInput: RoleDraftInput[]
): Promise<string> {
  const eventId = eventInput.id || makeSafeId('evt');
  const isUpdate = Boolean(eventInput.id);
  const totalOpenings = rolesInput.reduce((acc, r) => acc + Math.max(1, r.openings), 0);

  const mutableFields: Record<string, unknown> = {
    title: sanitizeText(eventInput.title, BLUEPRINT_LIMITS.eventTitleMax),
    coverImageUrl: sanitizeText(eventInput.coverImageUrl || '', 600),
    description: sanitizeText(eventInput.description, BLUEPRINT_LIMITS.eventDescriptionMax),
    category: eventInput.category,
    location: sanitizeText(eventInput.location, BLUEPRINT_LIMITS.locationMax),
    format: eventInput.format,
    startDate: sanitizeText(eventInput.startDate, 40),
    endDate: sanitizeText(eventInput.endDate || '', 40),
    registrationDeadline: sanitizeText(eventInput.registrationDeadline, 40),
    eligibility: sanitizeText(eventInput.eligibility || 'Open to all eligible participants', BLUEPRINT_LIMITS.eligibilityMax),
    requiredSkills: sanitizeList(eventInput.requiredSkills, BLUEPRINT_LIMITS.skillsMaxItems),
    totalOpenings,
    registrationOpen: eventInput.registrationOpen,
    status: eventInput.status,
    rolesCount: rolesInput.length,
    updatedAt: serverTimestamp(),
  };

  try {
    if (!isUpdate) {
      await setDoc(doc(db, 'events', eventId), {
        id: eventId,
        organizationId: org.id,
        ownerUid: org.ownerUid,
        organizationName: org.name,
        organizationType: org.type,
        organizationVerified: org.verified,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'events', eventId), mutableFields);
    }
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `events/${eventId}`);
  }

  // Sync subcollection roles
  try {
    const existingRoles = isUpdate ? await listEventRoles(eventId) : [];
    const incomingIds = new Set(rolesInput.map((r) => r.id).filter(Boolean));
    for (const oldRole of existingRoles) {
      if (!incomingIds.has(oldRole.id)) {
        await deleteDoc(doc(db, 'events', eventId, 'roles', oldRole.id));
      }
    }

    for (const r of rolesInput) {
      const roleId = r.id || makeSafeId('role');
      const existingRole = existingRoles.find((er) => er.id === roleId);
      const mutableRoleFields: Record<string, unknown> = {
        eventStatus: eventInput.status,
        title: sanitizeText(r.title, BLUEPRINT_LIMITS.roleTitleMax),
        description: sanitizeText(r.description || 'Event team contributor role', BLUEPRINT_LIMITS.roleDescriptionMax),
        responsibilities: sanitizeList(r.responsibilities, 15, 160),
        requiredSkills: sanitizeList(r.requiredSkills, 15),
        openings: Math.max(1, Math.min(200, Math.floor(r.openings))),
        filledCount: existingRole ? existingRole.filledCount : 0,
        applicationDeadline: sanitizeText(r.applicationDeadline || eventInput.registrationDeadline, 40),
        eligibility: sanitizeText(r.eligibility || eventInput.eligibility || 'Open', 300),
        questions: sanitizeList(r.questions, BLUEPRINT_LIMITS.questionsMaxItems, 200),
        updatedAt: serverTimestamp(),
      };

      if (existingRole) {
        await updateDoc(doc(db, 'events', eventId, 'roles', roleId), mutableRoleFields);
      } else {
        await setDoc(doc(db, 'events', eventId, 'roles', roleId), {
          id: roleId,
          eventId,
          organizationId: org.id,
          ownerUid: org.ownerUid,
          isCustom: r.isCustom,
          ...mutableRoleFields,
          createdAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `events/${eventId}/roles`);
  }

  return eventId;
}

export async function updateEventPublicationStatus(
  eventId: string,
  status: 'draft' | 'published' | 'closed',
  registrationOpen: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'events', eventId), {
      status,
      registrationOpen,
      updatedAt: serverTimestamp(),
    });
    const roles = await listEventRoles(eventId);
    for (const r of roles) {
      await updateDoc(doc(db, 'events', eventId, 'roles', r.id), {
        eventStatus: status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `events/${eventId}`);
  }
}

// ---------------- NOTIFICATIONS HELPER ----------------

export async function createNotification(input: {
  recipientUid: string;
  actorUid: string;
  type: NotificationItem['type'];
  title: string;
  body: string;
  linkRoute?: NotificationItem['linkRoute'];
}): Promise<void> {
  const notifId = makeSafeId('ntf');
  try {
    await setDoc(doc(db, 'notifications', notifId), {
      id: notifId,
      recipientUid: input.recipientUid,
      actorUid: input.actorUid,
      type: input.type,
      title: sanitizeText(input.title, 140),
      body: sanitizeText(input.body, 500),
      read: false,
      linkRoute: input.linkRoute || 'dashboard',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
  }
}

// ---------------- ATTENDEE REGISTRATIONS ----------------

export async function registerAsAttendee(
  event: EventItem,
  userId: string,
  userName: string
): Promise<void> {
  const regId = `${event.id}_${userId}`;
  try {
    await setDoc(doc(db, 'attendeeRegistrations', regId), {
      id: regId,
      eventId: event.id,
      eventTitle: sanitizeText(event.title, 140),
      organizationId: event.organizationId,
      ownerUid: event.ownerUid,
      userId,
      userName: sanitizeText(userName, 80),
      status: 'Confirmed',
      registeredAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      recipientUid: userId,
      actorUid: userId,
      type: 'registration',
      title: `Registered for ${event.title}`,
      body: `Your attendee spot for ${event.title} (${event.startDate}) is confirmed.`,
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `attendeeRegistrations/${regId}`);
  }
}

export async function cancelAttendeeRegistration(regId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'attendeeRegistrations', regId), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `attendeeRegistrations/${regId}`);
  }
}

export async function listUserRegistrations(userId: string): Promise<AttendeeRegistration[]> {
  try {
    const q = query(
      collection(db, 'attendeeRegistrations'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: String(x.id),
        eventId: String(x.eventId),
        eventTitle: String(x.eventTitle),
        organizationId: String(x.organizationId),
        ownerUid: String(x.ownerUid),
        userId: String(x.userId),
        userName: String(x.userName),
        status: x.status as AttendeeRegistration['status'],
        registeredAt: toIso(x.registeredAt),
        updatedAt: toIso(x.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendeeRegistrations');
  }
}

export async function listOrgRegistrations(ownerUid: string): Promise<AttendeeRegistration[]> {
  try {
    const q = query(
      collection(db, 'attendeeRegistrations'),
      where('ownerUid', '==', ownerUid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: String(x.id),
        eventId: String(x.eventId),
        eventTitle: String(x.eventTitle),
        organizationId: String(x.organizationId),
        ownerUid: String(x.ownerUid),
        userId: String(x.userId),
        userName: String(x.userName),
        status: x.status as AttendeeRegistration['status'],
        registeredAt: toIso(x.registeredAt),
        updatedAt: toIso(x.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendeeRegistrations');
  }
}

// ---------------- ROLE APPLICATIONS ----------------

export async function submitRoleApplication(
  event: EventItem,
  role: EventRole,
  applicantUid: string,
  applicantName: string,
  answers: Record<string, string>,
  note: string
): Promise<void> {
  const appId = `${role.id}_${applicantUid}`;
  try {
    await setDoc(doc(db, 'roleApplications', appId), {
      id: appId,
      eventId: event.id,
      eventTitle: sanitizeText(event.title, 140),
      roleId: role.id,
      roleTitle: sanitizeText(role.title, 100),
      organizationId: event.organizationId,
      ownerUid: event.ownerUid,
      applicantUid,
      applicantName: sanitizeText(applicantName, 80),
      answers,
      note: sanitizeText(note, BLUEPRINT_LIMITS.noteMax),
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      recipientUid: event.ownerUid,
      actorUid: applicantUid,
      type: 'application_new',
      title: `New application: ${role.title}`,
      body: `${applicantName} applied for ${role.title} at ${event.title}.`,
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `roleApplications/${appId}`);
  }
}

export async function withdrawRoleApplication(appId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'roleApplications', appId), {
      status: 'Withdrawn',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `roleApplications/${appId}`);
  }
}

export async function addMemberToEventTeam(params: {
  eventId: string;
  organizationId: string;
  ownerUid: string;
  memberUid: string;
  memberName: string;
  roleId: string;
  roleTitle: string;
}): Promise<void> {
  const teamId = `team_${params.eventId}`;
  const teamRef = doc(db, 'eventTeams', teamId);
  try {
    const snap = await getDoc(teamRef);
    const newMember: EventTeamMember = {
      uid: params.memberUid,
      name: sanitizeText(params.memberName, 80),
      roleId: params.roleId,
      roleTitle: sanitizeText(params.roleTitle, 100),
      joinedAt: new Date().toISOString(),
      status: 'Active',
    };

    if (!snap.exists()) {
      await setDoc(teamRef, {
        id: teamId,
        eventId: params.eventId,
        organizationId: params.organizationId,
        ownerUid: params.ownerUid,
        memberUids: [params.memberUid],
        members: [newMember],
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      const existingUids: string[] = Array.isArray(data.memberUids) ? data.memberUids : [];
      const existingMembers: EventTeamMember[] = Array.isArray(data.members) ? data.members : [];
      const nextUids = existingUids.includes(params.memberUid)
        ? existingUids
        : [...existingUids, params.memberUid].slice(0, 100);
      const filteredMembers = existingMembers.filter(
        (m) => !(m.uid === params.memberUid && m.roleId === params.roleId)
      );
      await updateDoc(teamRef, {
        memberUids: nextUids,
        members: [...filteredMembers, newMember].slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `eventTeams/${teamId}`);
  }
}

export async function updateRoleApplicationStatus(
  app: RoleApplication,
  actorUid: string,
  nextStatus: Exclude<ApplicationStatus, 'Pending' | 'Withdrawn'>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'roleApplications', app.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'Accepted') {
      await updateDoc(doc(db, 'events', app.eventId, 'roles', app.roleId), {
        filledCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await addMemberToEventTeam({
        eventId: app.eventId,
        organizationId: app.organizationId,
        ownerUid: app.ownerUid,
        memberUid: app.applicantUid,
        memberName: app.applicantName,
        roleId: app.roleId,
        roleTitle: app.roleTitle,
      });
    }

    await createNotification({
      recipientUid: app.applicantUid,
      actorUid,
      type: nextStatus === 'Accepted' ? 'team_acceptance' : 'application_status',
      title: `Application ${nextStatus}: ${app.roleTitle}`,
      body: `Your application for ${app.roleTitle} at ${app.eventTitle} is now ${nextStatus}.`,
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `roleApplications/${app.id}`);
  }
}

function mapRoleApplication(x: Record<string, unknown>): RoleApplication {
  return {
    id: String(x.id),
    eventId: String(x.eventId),
    eventTitle: String(x.eventTitle),
    roleId: String(x.roleId),
    roleTitle: String(x.roleTitle),
    organizationId: String(x.organizationId),
    ownerUid: String(x.ownerUid),
    applicantUid: String(x.applicantUid),
    applicantName: String(x.applicantName),
    answers: (x.answers as Record<string, string>) || {},
    note: String(x.note || ''),
    status: x.status as ApplicationStatus,
    createdAt: toIso(x.createdAt),
    updatedAt: toIso(x.updatedAt),
  };
}

export async function listUserApplications(applicantUid: string): Promise<RoleApplication[]> {
  try {
    const q = query(
      collection(db, 'roleApplications'),
      where('applicantUid', '==', applicantUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapRoleApplication(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roleApplications');
  }
}

export async function listOrgApplications(ownerUid: string): Promise<RoleApplication[]> {
  try {
    const q = query(
      collection(db, 'roleApplications'),
      where('ownerUid', '==', ownerUid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapRoleApplication(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roleApplications');
  }
}

// ---------------- INVITATIONS ----------------

export async function sendInvitation(params: {
  org: OrganizationProfile;
  recipientUid: string;
  recipientName: string;
  roleTitle: string;
  message: string;
  event?: EventItem;
}): Promise<void> {
  const invId = makeSafeId('inv');
  const payload: Record<string, unknown> = {
    id: invId,
    organizationId: params.org.id,
    ownerUid: params.org.ownerUid,
    organizationName: params.org.name,
    recipientUid: params.recipientUid,
    recipientName: sanitizeText(params.recipientName, 80),
    roleTitle: sanitizeText(params.roleTitle, 100),
    message: sanitizeText(params.message, 1200),
    status: 'Pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.event) {
    payload.eventId = params.event.id;
    payload.eventTitle = sanitizeText(params.event.title, 140);
  }

  try {
    await setDoc(doc(db, 'invitations', invId), payload);
    await createNotification({
      recipientUid: params.recipientUid,
      actorUid: params.org.ownerUid,
      type: 'invitation',
      title: `Invitation from ${params.org.name}`,
      body: `You were invited for ${params.roleTitle}${
        params.event ? ` at ${params.event.title}` : ''
      }.`,
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `invitations/${invId}`);
  }
}

export async function respondToInvitation(
  inv: Invitation,
  nextStatus: 'Accepted' | 'Declined'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'invitations', inv.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    if (nextStatus === 'Accepted' && inv.eventId) {
      await addMemberToEventTeam({
        eventId: inv.eventId,
        organizationId: inv.organizationId,
        ownerUid: inv.ownerUid,
        memberUid: inv.recipientUid,
        memberName: inv.recipientName,
        roleId: `invite_${inv.id}`,
        roleTitle: inv.roleTitle,
      });
    }
    await createNotification({
      recipientUid: inv.ownerUid,
      actorUid: inv.recipientUid,
      type: nextStatus === 'Accepted' ? 'team_acceptance' : 'invitation',
      title: `Invitation ${nextStatus}`,
      body: `${inv.recipientName} ${nextStatus.toLowerCase()} your invitation for ${inv.roleTitle}.`,
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `invitations/${inv.id}`);
  }
}

function mapInvitation(x: Record<string, unknown>): Invitation {
  return {
    id: String(x.id),
    organizationId: String(x.organizationId),
    ownerUid: String(x.ownerUid),
    organizationName: String(x.organizationName),
    recipientUid: String(x.recipientUid),
    recipientName: String(x.recipientName),
    eventId: x.eventId ? String(x.eventId) : undefined,
    eventTitle: x.eventTitle ? String(x.eventTitle) : undefined,
    roleTitle: String(x.roleTitle),
    message: String(x.message || ''),
    status: x.status as InvitationStatus,
    createdAt: toIso(x.createdAt),
    updatedAt: toIso(x.updatedAt),
  };
}

export async function listUserInvitations(recipientUid: string): Promise<Invitation[]> {
  try {
    const q = query(
      collection(db, 'invitations'),
      where('recipientUid', '==', recipientUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapInvitation(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invitations');
  }
}

export async function listOrgInvitations(ownerUid: string): Promise<Invitation[]> {
  try {
    const q = query(
      collection(db, 'invitations'),
      where('ownerUid', '==', ownerUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapInvitation(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invitations');
  }
}

// ---------------- CONVERSATIONS & MESSAGES ----------------

export async function getOrCreateConversation(params: {
  uidA: string;
  nameA: string;
  uidB: string;
  nameB: string;
  contextType: Conversation['contextType'];
  contextTitle?: string;
}): Promise<Conversation> {
  const sorted = [params.uidA, params.uidB].sort();
  const convId = `${sorted[0]}__${sorted[1]}`;
  const ref = doc(db, 'conversations', convId);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        id: String(d.id),
        participantIds: d.participantIds as string[],
        participantNames: d.participantNames as Record<string, string>,
        contextType: d.contextType as Conversation['contextType'],
        contextTitle: d.contextTitle ? String(d.contextTitle) : undefined,
        lastMessageText: String(d.lastMessageText || ''),
        lastMessageAt: toIso(d.lastMessageAt),
        unreadBy: Array.isArray(d.unreadBy) ? d.unreadBy.map(String) : [],
        createdAt: toIso(d.createdAt),
      };
    }

    const payload: Record<string, unknown> = {
      id: convId,
      participantIds: sorted,
      participantNames: {
        [params.uidA]: sanitizeText(params.nameA, 80),
        [params.uidB]: sanitizeText(params.nameB, 80),
      },
      contextType: params.contextType,
      lastMessageText: '',
      lastMessageAt: serverTimestamp(),
      unreadBy: [],
      createdAt: serverTimestamp(),
    };
    if (params.contextTitle?.trim()) {
      payload.contextTitle = sanitizeText(params.contextTitle, 140);
    }

    await setDoc(ref, payload);
    return {
      id: convId,
      participantIds: sorted,
      participantNames: {
        [params.uidA]: params.nameA,
        [params.uidB]: params.nameB,
      },
      contextType: params.contextType,
      contextTitle: params.contextTitle,
      lastMessageText: '',
      lastMessageAt: new Date().toISOString(),
      unreadBy: [],
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
  }
}

export function subscribeUserConversations(
  uid: string,
  onData: (items: Conversation[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations'),
    where('participantIds', 'array-contains', uid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: String(d.id),
            participantIds: Array.isArray(d.participantIds) ? d.participantIds.map(String) : [],
            participantNames: (d.participantNames as Record<string, string>) || {},
            contextType: (d.contextType as Conversation['contextType']) || 'direct',
            contextTitle: d.contextTitle ? String(d.contextTitle) : undefined,
            lastMessageText: String(d.lastMessageText || ''),
            lastMessageAt: toIso(d.lastMessageAt),
            unreadBy: Array.isArray(d.unreadBy) ? d.unreadBy.map(String) : [],
            createdAt: toIso(d.createdAt),
          };
        })
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'conversations');
    }
  );
}

export function subscribeConversationMessages(
  conversationId: string,
  onData: (items: Message[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(80)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id),
          conversationId: String(d.conversationId),
          senderUid: String(d.senderUid),
          senderName: String(d.senderName),
          text: String(d.text),
          createdAt: toIso(d.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(
        error,
        OperationType.LIST,
        `conversations/${conversationId}/messages`
      );
    }
  );
}

export async function sendChatMessage(params: {
  conversationId: string;
  senderUid: string;
  senderName: string;
  recipientUid: string;
  text: string;
}): Promise<void> {
  const msgId = makeSafeId('msg');
  const cleanText = sanitizeText(params.text, BLUEPRINT_LIMITS.messageMax);
  if (!cleanText) return;

  try {
    await setDoc(doc(db, 'conversations', params.conversationId, 'messages', msgId), {
      id: msgId,
      conversationId: params.conversationId,
      senderUid: params.senderUid,
      senderName: sanitizeText(params.senderName, 80),
      text: cleanText,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'conversations', params.conversationId), {
      lastMessageText: cleanText.slice(0, 500),
      lastMessageAt: serverTimestamp(),
      unreadBy: [params.recipientUid],
    });

    await createNotification({
      recipientUid: params.recipientUid,
      actorUid: params.senderUid,
      type: 'message',
      title: `Message from ${params.senderName}`,
      body: cleanText.slice(0, 140),
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `conversations/${params.conversationId}/messages/${msgId}`
    );
  }
}

export async function markConversationRead(
  conversationId: string,
  uid: string,
  unreadBy: string[]
): Promise<void> {
  if (!unreadBy.includes(uid)) return;
  try {
    await updateDoc(doc(db, 'conversations', conversationId), {
      unreadBy: unreadBy.filter((id) => id !== uid),
      lastMessageAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal read ack
  }
}

// ---------------- EVENT TEAMS ----------------

function mapEventTeam(d: Record<string, unknown>): EventTeam {
  return {
    id: String(d.id),
    eventId: String(d.eventId),
    organizationId: String(d.organizationId),
    ownerUid: String(d.ownerUid),
    memberUids: Array.isArray(d.memberUids) ? d.memberUids.map(String) : [],
    members: Array.isArray(d.members) ? (d.members as EventTeamMember[]) : [],
    updatedAt: toIso(d.updatedAt),
  };
}

export async function listOrganizationTeams(ownerUid: string): Promise<EventTeam[]> {
  try {
    const q = query(collection(db, 'eventTeams'), where('ownerUid', '==', ownerUid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapEventTeam(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'eventTeams');
  }
}

export async function listUserTeams(uid: string): Promise<EventTeam[]> {
  try {
    const q = query(
      collection(db, 'eventTeams'),
      where('memberUids', 'array-contains', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapEventTeam(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'eventTeams');
  }
}

export async function updateTeamMemberStatus(
  team: EventTeam,
  memberUid: string,
  roleId: string,
  nextStatus: 'Active' | 'Stepped Down'
): Promise<void> {
  const nextMembers = team.members.map((m) =>
    m.uid === memberUid && m.roleId === roleId ? { ...m, status: nextStatus } : m
  );
  try {
    await updateDoc(doc(db, 'eventTeams', team.id), {
      members: nextMembers,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `eventTeams/${team.id}`);
  }
}

// ---------------- NOTIFICATIONS ----------------

export function subscribeUserNotifications(
  uid: string,
  onData: (items: NotificationItem[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: String(d.id),
            recipientUid: String(d.recipientUid),
            actorUid: String(d.actorUid),
            type: d.type as NotificationItem['type'],
            title: String(d.title),
            body: String(d.body),
            read: Boolean(d.read),
            linkRoute: d.linkRoute as NotificationItem['linkRoute'],
            createdAt: toIso(d.createdAt),
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    }
  );
}

export async function markNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notifId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

export async function markAllNotificationsRead(items: NotificationItem[]): Promise<void> {
  const unread = items.filter((n) => !n.read);
  if (unread.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const item of unread.slice(0, 40)) {
      batch.update(doc(db, 'notifications', item.id), { read: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

// ---------------- MODERATION & ADMIN ----------------

export async function submitReport(params: {
  reporterUid: string;
  targetType: ReportItem['targetType'];
  targetId: string;
  targetLabel?: string;
  reason: string;
}): Promise<void> {
  const reportId = makeSafeId('rep');
  try {
    await setDoc(doc(db, 'reports', reportId), {
      id: reportId,
      reporterUid: params.reporterUid,
      targetType: params.targetType,
      targetId: params.targetId,
      targetLabel: sanitizeText(params.targetLabel || '', 140),
      reason: sanitizeText(params.reason, BLUEPRINT_LIMITS.reportReasonMax),
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function submitVerificationRequest(params: {
  org: OrganizationProfile;
  officialDomain: string;
  notes: string;
}): Promise<void> {
  const reqId = makeSafeId('ver');
  try {
    await setDoc(doc(db, 'verificationRequests', reqId), {
      id: reqId,
      organizationId: params.org.id,
      ownerUid: params.org.ownerUid,
      organizationName: params.org.name,
      officialDomain: sanitizeText(params.officialDomain, 160),
      notes: sanitizeText(params.notes, 1000),
      status: 'Pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `verificationRequests/${reqId}`);
  }
}

export async function listOrgVerificationRequests(ownerUid: string): Promise<VerificationRequest[]> {
  try {
    const q = query(
      collection(db, 'verificationRequests'),
      where('ownerUid', '==', ownerUid),
      limit(10)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: String(x.id),
        organizationId: String(x.organizationId),
        ownerUid: String(x.ownerUid),
        organizationName: String(x.organizationName),
        officialDomain: String(x.officialDomain),
        notes: String(x.notes || ''),
        status: x.status as VerificationRequest['status'],
        createdAt: toIso(x.createdAt),
        reviewedAt: x.reviewedAt ? toIso(x.reviewedAt) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'verificationRequests');
  }
}

export async function loadAdminModerationData(): Promise<{
  verificationRequests: VerificationRequest[];
  reports: ReportItem[];
  events: EventItem[];
  organizations: OrganizationProfile[];
  users: UserPublicProfile[];
}> {
  try {
    const [verSnap, repSnap, evtSnap, orgSnap, usrSnap] = await Promise.all([
      getDocs(query(collection(db, 'verificationRequests'), limit(50))),
      getDocs(query(collection(db, 'reports'), limit(50))),
      getDocs(query(collection(db, 'events'), limit(50))),
      getDocs(query(collection(db, 'organizations'), limit(50))),
      getDocs(query(collection(db, 'users'), limit(50))),
    ]);

    return {
      verificationRequests: verSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id),
          organizationId: String(x.organizationId),
          ownerUid: String(x.ownerUid),
          organizationName: String(x.organizationName),
          officialDomain: String(x.officialDomain),
          notes: String(x.notes || ''),
          status: x.status as VerificationRequest['status'],
          createdAt: toIso(x.createdAt),
          reviewedAt: x.reviewedAt ? toIso(x.reviewedAt) : undefined,
        };
      }),
      reports: repSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id),
          reporterUid: String(x.reporterUid),
          targetType: x.targetType as ReportItem['targetType'],
          targetId: String(x.targetId),
          targetLabel: x.targetLabel ? String(x.targetLabel) : undefined,
          reason: String(x.reason),
          status: x.status as ReportItem['status'],
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        };
      }),
      events: evtSnap.docs.map((d) => mapEvent(d.data() as Record<string, unknown>)),
      organizations: orgSnap.docs.map((d) => mapOrganization(d.data() as Record<string, unknown>)),
      users: usrSnap.docs.map((d) => mapUserPublic(d.data() as Record<string, unknown>)),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_moderation');
  }
}

export async function adminReviewVerification(
  req: VerificationRequest,
  approve: boolean,
  actorUid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'verificationRequests', req.id), {
      status: approve ? 'Approved' : 'Rejected',
      reviewedAt: serverTimestamp(),
    });
    if (approve) {
      await updateDoc(doc(db, 'organizations', req.organizationId), {
        verified: true,
        updatedAt: serverTimestamp(),
      });
      const orgEventsSnap = await getDocs(
        query(collection(db, 'events'), where('organizationId', '==', req.organizationId), limit(50))
      );
      for (const evDoc of orgEventsSnap.docs) {
        await updateDoc(evDoc.ref, {
          organizationVerified: true,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await createNotification({
      recipientUid: req.ownerUid,
      actorUid,
      type: 'event_update',
      title: `Verification ${approve ? 'Approved' : 'Rejected'}`,
      body: approve
        ? `${req.organizationName} is now a verified organization on EVENTBRIDGE.`
        : `Your verification request for ${req.organizationName} was not approved.`,
      linkRoute: 'dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `verificationRequests/${req.id}`);
  }
}

export async function adminUpdateReportStatus(
  reportId: string,
  status: ReportItem['status']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function adminSetEventStatus(eventId: string, status: EventStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'events', eventId), {
      status,
      registrationOpen: status === 'published',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `events/${eventId}`);
  }
}

export async function adminToggleUserSuspension(uid: string, suspended: boolean): Promise<void> {
  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    const showInDir = Boolean(userSnap.data()?.visibility?.showInDirectory);
    await updateDoc(doc(db, 'users', uid), {
      suspended,
      directoryListed: !suspended && showInDir,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function adminToggleOrgSuspension(orgId: string, suspended: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'organizations', orgId), {
      suspended,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `organizations/${orgId}`);
  }
}
