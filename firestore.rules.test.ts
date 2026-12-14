/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Maps each invariant in security_spec.md to expected PERMISSION_DENIED outcomes.
 */

export interface SecurityTestCase {
  id: string;
  description: string;
  operation: 'create' | 'update' | 'get' | 'list';
  path: string;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    description: 'Individual mutates accountRegistry accountType to organization',
    operation: 'update',
    path: '/accountRegistry/user_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Organization creates profile with verified: true',
    operation: 'create',
    path: '/organizations/org_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'User injects shadow ghost field isAdmin during profile update',
    operation: 'update',
    path: '/users/user_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Unverified email token attempts admin operation',
    operation: 'update',
    path: '/verificationRequests/req_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Signed-in user reads another user private PII document',
    operation: 'get',
    path: '/users/user_2/private/info',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Non-owner lists draft events from events collection',
    operation: 'list',
    path: '/events',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'User submits role application with spoofed applicantUid',
    operation: 'create',
    path: '/roleApplications/role1_user2',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Applicant sets own application status to Accepted',
    operation: 'update',
    path: '/roleApplications/role1_user1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Applicant mutates terminal Rejected application back to Pending',
    operation: 'update',
    path: '/roleApplications/role1_user1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Non-participant writes message into private conversation subcollection',
    operation: 'create',
    path: '/conversations/conv_1/messages/msg_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Client supplies forged timestamp not equal to request.time',
    operation: 'create',
    path: '/events/ev_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Oversized document ID (>128 chars) or string exceeding maxLength',
    operation: 'create',
    path: '/events/' + 'a'.repeat(160),
    expected: 'PERMISSION_DENIED',
  },
];
