import { AppWindow, Database, FileSpreadsheet, Server, type LucideIcon } from 'lucide-react'
import { apiEnabled } from '../data/client'

interface Part {
  icon: LucideIcon
  name: string
  job: string
  /** What passes between this part and the next one. */
  link?: string
}

const LIST: Part = {
  icon: FileSpreadsheet,
  name: 'companies.csv',
  job: 'FileSure’s list. Every row is checked and none is changed.',
}

/** The page can also be built without a server. Then the search runs in the browser, and the diagram says so. */
const PARTS: Part[] = apiEnabled
  ? [
      {
        icon: AppWindow,
        name: 'Page in your browser',
        job: 'Shows the results and keeps the search in the web address.',
        link: 'sends the search, gets back 25 companies at a time',
      },
      {
        icon: Server,
        name: 'Search service',
        job: 'Runs on Vercel in Mumbai. Corrects the spelling, ranks, then filters.',
        link: 'reads all 600 companies',
      },
      { icon: Database, name: 'Company register', job: 'A PostgreSQL database, only ever read.', link: 'is filled from' },
      LIST,
    ]
  : [
      {
        icon: AppWindow,
        name: 'Page in your browser',
        job: 'Corrects the spelling, ranks, filters and shows the results.',
        link: 'loads once',
      },
      LIST,
    ]

export function HowItWorks() {
  return (
    <>
      <h3 id="parts-title">How the parts connect</h3>
      <ol className="parts" aria-labelledby="parts-title">
        {PARTS.map(({ icon: Icon, name, job, link }) => (
          <li key={name}>
            <div className="parts__box">
              <Icon aria-hidden="true" />
              <p>
                <strong>{name}</strong>
                {job}
              </p>
            </div>
            {link && <p className="parts__link">{link}</p>}
          </li>
        ))}
      </ol>

      <h3 id="steps-title">One search, step by step</h3>
      <ol className="steps" aria-labelledby="steps-title">
        <li>
          You type <b>Manthn Logstics</b>.
        </li>
        <li>It is not a company number, so it is read as a name.</li>
        <li>
          Each word is compared with the words in the list: <b>Manthn</b> becomes <b>Manthan</b>, and <b>Logstics</b>{' '}
          becomes <b>Logistics</b>.
        </li>
        <li>All 600 companies are scored on their current and former names. 7 match.</li>
        <li>Filters come last. Choosing Telangana leaves 2.</li>
        <li>The page says how it read your search, and puts companies that share a name together.</li>
      </ol>
    </>
  )
}
