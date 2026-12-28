const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LAKH = 100_000
const CRORE = 10_000_000

/** Built from the text, not a Date, so no time zone can move it by a day. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  return `${day} ${MONTHS[month! - 1]} ${year}`
}

const trim = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

/** 42900000 becomes "₹4.29 crore", the way it is said. */
export function formatCapital(rupees: number): string {
  if (rupees >= CRORE) return `₹${trim(rupees / CRORE)} crore`
  if (rupees >= LAKH) return `₹${trim(rupees / LAKH)} lakh`
  return formatRupees(rupees)
}

export const formatRupees = (rupees: number) => `₹${rupees.toLocaleString('en-IN')}`

export const formatCount = (n: number) => n.toLocaleString('en-IN')

export const plural = (n: number, one: string, many: string) => `${formatCount(n)} ${n === 1 ? one : many}`
