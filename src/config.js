// Chapter settings. Officers: edit this file to update the site for Monroe DECA.
export const CHAPTER = {
  name: 'Monroe DECA',
  school: 'Monroe High School',
  city: 'Monroe, WA',
  mascot: 'Bearcats',
  tagline: 'Study smarter. Compete like a Bearcat.',
  // First week of the school year. Countdown progress bars measure the season from here.
  seasonStart: '2026-09-02',
  // Key competition dates. Confirm the Area date with your advisor.
  dates: [
    { id: 'exam', label: 'Cluster exam', date: '2026-12-14', place: 'Location: check with advisor', note: 'Cluster exam testing date.', secondary: true },
    { id: 'area', label: 'Area Competition', date: '2027-01-09', place: 'Confirm location with advisor', note: 'Area competition, January 9, 2027.' },
    { id: 'scdc', label: 'Washington DECA SCDC', date: '2027-02-25', place: 'Bellevue, WA', note: 'State Career Development Conference, Feb 25-27, 2027.' },
    { id: 'icdc-written', label: 'ICDC prepared event submissions due', date: '2027-03-30', place: 'Online', note: 'For ICDC qualifiers in prepared events.' },
    { id: 'icdc', label: 'DECA ICDC', date: '2027-04-17', place: 'Anaheim, CA', note: 'International Career Development Conference, April 17-20, 2027.' },
  ],
  links: [
    { label: 'DECA competitive events', url: 'https://www.deca.org/compete' },
    { label: '2026-27 DECA Guide', url: 'https://www.decadirect.org/articles/download-the-2026-2027-deca-guide' },
    { label: 'Washington DECA', url: 'https://www.wadeca.org' },
    { label: 'DECA Direct (weekly case study)', url: 'https://www.decadirect.org' },
  ],
};
