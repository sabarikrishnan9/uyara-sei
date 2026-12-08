export const NGO_INFO = {
  name: 'Uyara Sei',
  tamilSubtitle: 'உயர செய் • Rise Higher',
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
    nudges: [250, 500, 1000],
    amounts: [
      {
        value: 500,
        label: 'Growth Starter',
        impact: 'Provides essential learning guides & growth stationery for 1 student.',
      },
      {
        value: 1500,
        label: 'Most Chosen',
        popular: true,
        impact: 'Sponsors 1 month of structured mentorship & skill-building sessions.',
      },
      {
        value: 3500,
        label: 'Skill Accelerator',
        impact: 'Equips 1 young builder with a complete career readiness toolkit.',
      },
      {
        value: 7500,
        label: 'Success Fellowship',
        impact: 'Supports a 3-month growth cohort for 3 learners from start to placement.',
      },
    ],
    milestones: [
      { threshold: 500, title: 'Learning Kit', icon: '📘' },
      { threshold: 1500, title: '1-on-1 Mentorship', icon: '🧭' },
      { threshold: 3500, title: 'Career Toolkit', icon: '💼' },
      { threshold: 7500, title: 'Cohort Sponsor', icon: '☀' },
    ],
  },
  USD: {
    code: 'USD',
    symbol: '$',
    sliderMax: 300,
    sliderStep: 5,
    unitCost: 15,
    nudges: [10, 25, 50],
    amounts: [
      {
        value: 15,
        label: 'Growth Starter',
        impact: 'Provides essential learning guides & growth stationery for 1 student.',
      },
      {
        value: 35,
        label: 'Most Chosen',
        popular: true,
        impact: 'Sponsors 1 month of structured mentorship & skill-building sessions.',
      },
      {
        value: 75,
        label: 'Skill Accelerator',
        impact: 'Equips 1 young builder with a complete career readiness toolkit.',
      },
      {
        value: 150,
        label: 'Success Fellowship',
        impact: 'Supports a 3-month growth cohort for 3 learners from start to placement.',
      },
    ],
    milestones: [
      { threshold: 15, title: 'Learning Kit', icon: '📘' },
      { threshold: 35, title: '1-on-1 Mentorship', icon: '🧭' },
      { threshold: 75, title: 'Career Toolkit', icon: '💼' },
      { threshold: 150, title: 'Cohort Sponsor', icon: '☀' },
    ],
  },
};

export const CAUSE_OPTIONS = [
  {
    id: 'general',
    title: 'Where Growth Needs It Most',
    short: 'All Programs',
  },
  {
    id: 'mentorship',
    title: 'Learning & Mentorship Bridges',
    short: 'Mentorship',
  },
  {
    id: 'skills',
    title: 'Skill & Career Readiness',
    short: 'Skill Building',
  },
  {
    id: 'community',
    title: 'Community Upliftment Circles',
    short: 'Community',
  },
];

export const INITIAL_SUPPORTERS = [
  {
    id: 'sup-1',
    name: 'Ananya R. [Sample]',
    amountText: '₹1,500',
    frequency: 'Monthly',
    cause: 'Learning & Mentorship Bridges',
    note: 'Wishing every learner steady growth!',
    timeAgo: '12 mins ago',
  },
  {
    id: 'sup-2',
    name: 'Praveen K. [Sample]',
    amountText: '₹3,500',
    frequency: 'One-time',
    cause: 'Skill & Career Readiness',
    note: 'Proud to support 2 years of Uyara Sei.',
    timeAgo: '1 hour ago',
  },
  {
    id: 'sup-3',
    name: 'Meenakshi V. [Sample]',
    amountText: '₹500',
    frequency: 'Monthly',
    cause: 'Where Growth Needs It Most',
    note: 'Small steps create big futures.',
    timeAgo: '3 hours ago',
  },
];
