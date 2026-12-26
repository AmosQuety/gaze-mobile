/** The signed-in person's own profile, as the API returns it. */
export interface MyProfile {
  profileComplete: boolean;
  firstName: string | null;
  /** For example 1998-04-23 */
  birthDate: string | null;
  gender: string | null;
  interestedIn: string | null;
  agePreferenceMin: number | null;
  agePreferenceMax: number | null;
  city: string | null;
  maxDistanceKm: number | null;
  relationshipGoal: string | null;
  bio: string | null;
}

/** The API keeps the saved value of every field that is left out. */
export type ProfileUpdate = Partial<Omit<MyProfile, 'profileComplete'>>;

export type SetupStep = 'about' | 'meet' | 'place' | 'bio';

// The bio is last because the API needs it for a complete profile, so nobody can finish before seeing every step
export const SETUP_STEPS: SetupStep[] = ['about', 'meet', 'place', 'bio'];

// The same limits as the API
export const MINIMUM_AGE = 18;
export const MAXIMUM_AGE = 120;
export const MAX_BIO_LENGTH = 150;
const EARLIEST_BIRTH_YEAR = 1900;

/** Where to continue when someone left the setup halfway. */
export function firstUnfinishedStep(profile: MyProfile): SetupStep {
  if (!profile.firstName || !profile.birthDate) return 'about';
  if (!profile.gender || !profile.interestedIn) return 'meet';
  if (!profile.city || !profile.relationshipGoal) return 'place';
  return 'bio';
}

/** Returns a date such as 1998-04-23, or null when it does not exist, like 31 February. */
export function toBirthDate(day: string, month: string, year: string): string | null {
  if (![day, month, year].every((part) => /^\d+$/.test(part))) return null;
  if (Number(year) < EARLIEST_BIRTH_YEAR) return null;

  const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${isoDate}T00:00:00Z`);
  // JavaScript may turn 31 February into 3 March instead of refusing it
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(isoDate);
  return isRealDate ? isoDate : null;
}

/** Uses the UTC date, like the API, so both always agree on who is old enough. */
export function ageFrom(birthDate: string, today = new Date()): number {
  const [year, month, day] = birthDate.split('-').map(Number);
  const age = today.getUTCFullYear() - year;
  const thisMonth = today.getUTCMonth() + 1;
  const hadBirthday = thisMonth > month || (thisMonth === month && today.getUTCDate() >= day);
  return hadBirthday ? age : age - 1;
}

/** Returns what is wrong with the preferred ages, or null when they are fine. */
export function findAgeRangeProblem(youngest: string, oldest: string): string | null {
  const isAllowed = (age: string) => /^\d+$/.test(age) && Number(age) >= MINIMUM_AGE && Number(age) <= MAXIMUM_AGE;
  if (!isAllowed(youngest) || !isAllowed(oldest)) return `Ages go from ${MINIMUM_AGE} to ${MAXIMUM_AGE}.`;
  if (Number(youngest) > Number(oldest)) return 'The first age should be the younger one.';
  return null;
}
