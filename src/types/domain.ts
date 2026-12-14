export type AccountType = 'individual' | 'organization';

export type OrganizationType =
  | 'Company'
  | 'Startup'
  | 'College'
  | 'University'
  | 'Club'
  | 'NGO'
  | 'Community'
  | 'Event Management Company'
  | 'Other';

export type EventCategory =
  | 'College Events'
  | 'Startup Events'
  | 'Hackathons'
  | 'Workshops'
  | 'Conferences'
  | 'Volunteer Opportunities';

export type EventFormat = 'online' | 'offline' | 'hybrid';

export type EventStatus = 'draft' | 'published' | 'closed' | 'removed';

export type ApplicationStatus =
  | 'Pending'
  | 'Under Review'
  | 'Shortlisted'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn';

export type InvitationStatus = 'Pending' | 'Accepted' | 'Declined' | 'Expired';

export type AppRoute =
  | 'home'
  | 'discover'
  | 'talent'
  | 'organizations'
  | 'about'
  | 'login'
  | 'register'
  | 'event-detail'
  | 'dashboard';

export interface AccountRegistry {
  uid: string;
  accountType: AccountType;
  createdAt: string;
}

export interface UserPublicProfile {
  uid: string;
  accountType: 'individual';
  displayName: string;
  headline: string;
  bio: string;
  photoUrl?: string;
  college?: string;
  course?: string;
  year?: string;
  location: string;
  skills: string[];
  interests: string[];
  preferredRoles: string[];
  preferredCategories: EventCategory[];
  experience: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  availability: 'Available' | 'Open to Invites' | 'Busy';
  visibility: {
    showCollege: boolean;
    showExperience: boolean;
    showLinks: boolean;
    showInDirectory: boolean;
  };
  directoryListed: boolean;
  suspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone?: string;
  savedEventIds: string[];
  updatedAt: string;
}

export interface OrganizationProfile {
  id: string;
  ownerUid: string;
  name: string;
  type: OrganizationType;
  description: string;
  website?: string;
  logoUrl?: string;
  location: string;
  publicContactEmail?: string;
  verified: boolean;
  suspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationPrivateInfo {
  ownerUid: string;
  contactEmail: string;
  contactPhone?: string;
  updatedAt: string;
}

export interface EventRole {
  id: string;
  eventId: string;
  organizationId: string;
  ownerUid: string;
  eventStatus: EventStatus;
  title: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  openings: number;
  filledCount: number;
  applicationDeadline: string;
  eligibility: string;
  questions: string[];
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: string;
  organizationId: string;
  ownerUid: string;
  organizationName: string;
  organizationType: OrganizationType;
  organizationVerified: boolean;
  title: string;
  coverImageUrl?: string;
  description: string;
  category: EventCategory;
  location: string;
  format: EventFormat;
  startDate: string;
  endDate?: string;
  registrationDeadline: string;
  eligibility: string;
  requiredSkills: string[];
  totalOpenings: number;
  registrationOpen: boolean;
  status: EventStatus;
  rolesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AttendeeRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  organizationId: string;
  ownerUid: string;
  userId: string;
  userName: string;
  status: 'Confirmed' | 'Cancelled';
  registeredAt: string;
  updatedAt: string;
}

export interface RoleApplication {
  id: string;
  eventId: string;
  eventTitle: string;
  roleId: string;
  roleTitle: string;
  organizationId: string;
  ownerUid: string;
  applicantUid: string;
  applicantName: string;
  answers: Record<string, string>;
  note: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Invitation {
  id: string;
  organizationId: string;
  ownerUid: string;
  organizationName: string;
  recipientUid: string;
  recipientName: string;
  eventId?: string;
  eventTitle?: string;
  roleTitle: string;
  message: string;
  status: InvitationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  contextType: 'application' | 'invitation' | 'event' | 'direct';
  contextTitle?: string;
  lastMessageText: string;
  lastMessageAt: string;
  unreadBy: string[];
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderUid: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientUid: string;
  actorUid: string;
  type:
    | 'application_new'
    | 'application_status'
    | 'invitation'
    | 'registration'
    | 'event_update'
    | 'message'
    | 'team_acceptance'
    | 'deadline';
  title: string;
  body: string;
  read: boolean;
  linkRoute?: AppRoute;
  createdAt: string;
}

export interface EventTeamMember {
  uid: string;
  name: string;
  roleId: string;
  roleTitle: string;
  joinedAt: string;
  status: 'Active' | 'Stepped Down';
}

export interface EventTeam {
  id: string;
  eventId: string;
  organizationId: string;
  ownerUid: string;
  memberUids: string[];
  members: EventTeamMember[];
  updatedAt: string;
}

export interface ReportItem {
  id: string;
  reporterUid: string;
  targetType: 'event' | 'user' | 'organization';
  targetId: string;
  targetLabel?: string;
  reason: string;
  status: 'Open' | 'Reviewed' | 'Dismissed' | 'Actioned';
  createdAt: string;
  updatedAt: string;
}

export interface VerificationRequest {
  id: string;
  organizationId: string;
  ownerUid: string;
  organizationName: string;
  officialDomain: string;
  notes: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  reviewedAt?: string;
}

export interface DefaultRoleDefinition {
  id: string;
  title: string;
  kicker: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  typicalEvents: string[];
}
