import { DefaultRoleDefinition, EventCategory, OrganizationType } from '../types/domain';

export const DEFAULT_ROLES: DefaultRoleDefinition[] = [
  {
    id: 'volunteer',
    title: 'Volunteer',
    kicker: 'Ground Operations & Hospitality',
    description:
      'Keep attendees oriented, check-in queues moving, and stages running on schedule from opening doors to closing remarks.',
    responsibilities: [
      'Manage attendee registration desks, badge distribution, and wayfinding',
      'Assist track leads with room turnarounds, microphone runners, and seating',
      'Support accessibility needs and respond quickly to on-site participant questions',
    ],
    skills: ['Crowd Coordination', 'Clear Communication', 'Problem Solving', 'Stage Support'],
    typicalEvents: ['College Events', 'Conferences', 'Hackathons'],
  },
  {
    id: 'technical-mentor',
    title: 'Technical Mentor',
    kicker: 'Builder Guidance & Architecture Reviews',
    description:
      'Help hackathon teams and workshop builders unblock architecture bottlenecks, scope MVPs realistically, and ship working demos.',
    responsibilities: [
      'Run office hours and review project architectures across frontend, backend, and AI tracks',
      'Guide participants through debugging, API integration, and deployment blockers',
      'Provide structured demo feedback ahead of final judging pitches',
    ],
    skills: ['System Architecture', 'Full-Stack Debugging', 'Product Scoping', 'Code Review'],
    typicalEvents: ['Hackathons', 'Startup Events', 'Workshops'],
  },
  {
    id: 'event-coordinator',
    title: 'Event Coordinator',
    kicker: 'Run-of-Show & Cross-Team Execution',
    description:
      'Own timelines, vendor check-ins, room logistics, and volunteer shift handoffs so multi-track events feel effortless.',
    responsibilities: [
      'Build and enforce the master run-of-show across speakers, AV crews, and track hosts',
      'Coordinate venue setup, catering schedules, and sponsor booth readiness',
      'Resolve live schedule shifts and communicate updates across team channels',
    ],
    skills: ['Run-of-Show Planning', 'Vendor Logistics', 'Team Leadership', 'Risk Mitigation'],
    typicalEvents: ['Conferences', 'College Events', 'Startup Events'],
  },
  {
    id: 'technical-expert',
    title: 'Technical Expert',
    kicker: 'Infrastructure, AV & Judging Panels',
    description:
      'Lead specialized technical operations including live AV routing, hackathon judging rubrics, sandbox environments, or hardware labs.',
    responsibilities: [
      'Validate technical environments, Wi-Fi load readiness, and stage AV/stream setups',
      'Evaluate submissions against engineering rigor, reliability, and originality criteria',
      'Advise organizers on technical tooling, judging portals, and live demo failover plans',
    ],
    skills: ['AV & Live Production', 'Technical Judging', 'Cloud Infrastructure', 'Security'],
    typicalEvents: ['Hackathons', 'Conferences', 'Workshops'],
  },
  {
    id: 'marketing-member',
    title: 'Marketing Member',
    kicker: 'Campus Outreach & Partner Campaigns',
    description:
      'Drive registration momentum through campus partnerships, community newsletters, partner flyers, and targeted audience outreach.',
    responsibilities: [
      'Coordinate outreach with student clubs, developer communities, and local incubators',
      'Write event announcement copy, partner toolkits, and email reminders',
      'Track registration conversion sources and refine promotional messaging',
    ],
    skills: ['Community Outreach', 'Copywriting', 'Campaign Planning', 'Partner Relations'],
    typicalEvents: ['Startup Events', 'College Events', 'Conferences'],
  },
  {
    id: 'social-media-manager',
    title: 'Social Media Manager',
    kicker: 'Real-Time Coverage & Editorial Storytelling',
    description:
      'Capture the energy of the floor—speaker quotes, behind-the-scenes team moments, and live demo highlights—as the event unfolds.',
    responsibilities: [
      'Plan pre-event speaker spotlights, countdown assets, and schedule reminders',
      'Publish real-time photo, short-video, and live thread recaps during the event',
      'Deliver post-event highlight reels and community thank-you posts',
    ],
    skills: ['Editorial Coverage', 'Short-Form Video', 'Visual Direction', 'Live Publishing'],
    typicalEvents: ['College Events', 'Conferences', 'Startup Events'],
  },
  {
    id: 'speaker',
    title: 'Speaker',
    kicker: 'Keynotes, Panels & Fireside Talks',
    description:
      'Share hard-earned lessons, technical case studies, or industry perspectives that spark substantive discussion among attendees.',
    responsibilities: [
      'Deliver a well-paced keynote, lightning talk, or panel contribution tailored to the audience',
      'Collaborate with organizers on session abstracts, AV checks, and Q&A moderation',
      'Engage with attendees after the session for follow-up questions and mentorship',
    ],
    skills: ['Public Speaking', 'Storytelling', 'Domain Expertise', 'Audience Q&A'],
    typicalEvents: ['Conferences', 'Startup Events', 'College Events'],
  },
  {
    id: 'workshop-instructor',
    title: 'Workshop Instructor',
    kicker: 'Hands-On Labs & Guided Curriculum',
    description:
      'Design and teach practical, step-by-step sessions where attendees leave with a tangible artifact, repo, or workflow.',
    responsibilities: [
      'Prepare structured starter repositories, exercise prompts, and fallback documentation',
      'Pace live coding or design labs with checkpoints so participants stay unblocked',
      'Coordinate with teaching assistants to answer individual questions in real time',
    ],
    skills: ['Curriculum Design', 'Live Instruction', 'Technical Facilitation', 'Documentation'],
    typicalEvents: ['Workshops', 'Hackathons', 'College Events'],
  },
];

export const EVENT_CATEGORIES: EventCategory[] = [
  'College Events',
  'Startup Events',
  'Hackathons',
  'Workshops',
  'Conferences',
  'Volunteer Opportunities',
];

export const ORGANIZATION_TYPES: OrganizationType[] = [
  'Company',
  'Startup',
  'College',
  'University',
  'Club',
  'NGO',
  'Community',
  'Event Management Company',
  'Other',
];
