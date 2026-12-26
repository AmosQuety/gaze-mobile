import { ageFrom, findAgeRangeProblem, firstUnfinishedStep, toBirthDate, type MyProfile } from '@/lib/profile';

const emptyProfile: MyProfile = {
  profileComplete: false,
  firstName: null,
  birthDate: null,
  gender: null,
  interestedIn: null,
  agePreferenceMin: null,
  agePreferenceMax: null,
  city: null,
  maxDistanceKm: null,
  relationshipGoal: null,
  bio: null,
};

test.each([
  ['3', '4', '1998', '1998-04-03'],
  ['29', '2', '2000', '2000-02-29'],
  ['29', '2', '2001', null],
  ['31', '2', '1998', null],
  ['1', '13', '1998', null],
  ['', '4', '1998', null],
  ['3', '4', '98', null],
])('reads the birth date %s/%s/%s as %s', (day, month, year, expected) => {
  expect(toBirthDate(day, month, year)).toBe(expected);
});

test('counts someone as 18 from their birthday, not the day before', () => {
  expect(ageFrom('2008-12-27', new Date('2026-12-26T12:00:00Z'))).toBe(17);
  expect(ageFrom('2008-12-27', new Date('2026-12-27T00:00:00Z'))).toBe(18);
});

test.each([
  ['18', '30', null],
  ['25', '25', null],
  ['17', '30', 'Ages go from 18 to 120.'],
  ['18', '', 'Ages go from 18 to 120.'],
  ['40', '30', 'The first age should be the younger one.'],
])('checks the age range %s to %s', (youngest, oldest, expected) => {
  expect(findAgeRangeProblem(youngest, oldest)).toBe(expected);
});

test('continues at the first step that is not finished', () => {
  const afterAbout = { ...emptyProfile, firstName: 'Amina', birthDate: '1998-04-23' };
  const afterMeet = { ...afterAbout, gender: 'WOMAN', interestedIn: 'MEN' };
  const afterPlace = { ...afterMeet, city: 'Kampala', relationshipGoal: 'LONG_TERM' };

  expect([emptyProfile, afterAbout, afterMeet, afterPlace].map(firstUnfinishedStep)).toEqual([
    'about',
    'meet',
    'place',
    'bio',
  ]);
});
