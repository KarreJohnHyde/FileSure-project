/** Real searches against the supplied list. The browser tests check that each one finds something. */
export const EXAMPLES = [
  {
    label: 'Misspelt',
    title: 'A misspelt name',
    query: 'Manthn Logstics',
    why: 'Small spelling mistakes still find the company.',
  },
  {
    label: 'Old name',
    title: 'An old name',
    query: 'Everline Foods',
    why: 'Finds the company that used to have it.',
  },
  {
    label: 'Shared name',
    title: 'A shared name',
    query: 'Kaveriya Trading Pvt Ltd',
    why: 'Lists every company with the name, ready to compare.',
  },
  {
    label: 'Part of a number',
    title: 'Part of a number',
    query: '100274',
    why: 'A few digits of a CIN are enough.',
  },
] as const
