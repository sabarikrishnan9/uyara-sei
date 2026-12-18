export const NGO_INFO = {
  name: 'Uyara Sei',
  tamilSubtitle: 'உயர செய்',
  mission: 'Providing support for growth and success',
  yearsActive: 2,
  phoneDisplay: '91500 30069',
  phoneRaw: '+919150030069',
};

export const CURRENCIES = {
  INR: {
    code: 'INR',
    symbol: '₹',
    sliderMax: 15000,
    sliderStep: 100,
    unitCost: 500,
    nudges: [500, 1000],
    amounts: [
      { value: 500, impact: 'Learning kit for 1 student.' },
      { value: 1500, popular: true, impact: '1 month of guided mentorship.' },
      { value: 3500, impact: 'Career readiness toolkit for 1 youth.' },
      { value: 7500, impact: '3-month growth cohort for 3 learners.' },
    ],
  },
  USD: {
    code: 'USD',
    symbol: '$',
    sliderMax: 300,
    sliderStep: 5,
    unitCost: 15,
    nudges: [10, 25],
    amounts: [
      { value: 15, impact: 'Learning kit for 1 student.' },
      { value: 35, popular: true, impact: '1 month of guided mentorship.' },
      { value: 75, impact: 'Career readiness toolkit for 1 youth.' },
      { value: 150, impact: '3-month growth cohort for 3 learners.' },
    ],
  },
};

export const CAUSE_OPTIONS = [
  { id: 'general', title: 'All Growth Programs', short: 'All' },
  { id: 'mentorship', title: 'Mentorship', short: 'Mentorship' },
  { id: 'skills', title: 'Skill Labs', short: 'Skills' },
  { id: 'community', title: 'Community Circles', short: 'Community' },
];
