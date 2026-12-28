import { parseCompanies, type ParsedCompanies } from './validateCompanies'

const URL = `${import.meta.env.BASE_URL}data/companies.csv`

export async function loadCompanies(signal: AbortSignal): Promise<ParsedCompanies> {
  const response = await fetch(URL, { signal })
  if (!response.ok) throw new Error(`The company list returned status ${response.status}`)
  return parseCompanies(await response.text())
}
