export const BLUEPRINT_LIMITS = {
  idMax: 128,
  displayNameMin: 2,
  displayNameMax: 80,
  headlineMax: 140,
  bioMax: 1200,
  orgNameMin: 2,
  orgNameMax: 120,
  orgDescriptionMax: 1600,
  eventTitleMin: 3,
  eventTitleMax: 140,
  eventDescriptionMin: 10,
  eventDescriptionMax: 4000,
  roleTitleMin: 2,
  roleTitleMax: 100,
  roleDescriptionMax: 1200,
  locationMax: 160,
  eligibilityMax: 300,
  urlMax: 600,
  noteMax: 1500,
  messageMax: 2000,
  reportReasonMin: 5,
  reportReasonMax: 800,
  skillsMaxItems: 20,
  interestsMaxItems: 15,
  rolesMaxItems: 10,
  questionsMaxItems: 10,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeList(items: string[], maxItems: number, itemMaxLen = 80): string[] {
  const unique: string[] = [];
  for (const raw of items) {
    const cleaned = raw.trim().slice(0, itemMaxLen);
    if (cleaned && !unique.includes(cleaned)) {
      unique.push(cleaned);
    }
    if (unique.length >= maxItems) break;
  }
  return unique;
}

export function parseCsvList(input: string, maxItems: number): string[] {
  return sanitizeList(input.split(','), maxItems);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function makeSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}
