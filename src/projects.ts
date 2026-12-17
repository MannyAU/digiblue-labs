import {
  Activity, BarChart3, Blocks, Boxes, ChartNoAxesCombined, Cloud, Database,
  FileSpreadsheet, GitBranch, GitFork, Kanban, ListChecks, Mail, Network,
  NotebookPen, BookOpen, SquareTerminal, type LucideIcon,
} from 'lucide-react'

export const categories = [
  'Frontend', 'Backend', 'Databases', 'Networking', 'Cloud Infrastructure',
  'Data Analytics', 'DevOps', 'Security', 'Algorithms', 'Mobile and Offline',
] as const

export const statuses = ['Planned', 'In Development', 'Available', 'Maintenance', 'Archived'] as const
export type Status = typeof statuses[number]
export type Category = typeof categories[number]
type ProjectUrl = `/${string}` | `https://${string}`

export interface Project {
  id: string
  name: string
  slug: string
  description: string
  category: Category
  technologies: string[]
  learningObjectives: string[]
  status: Status
  milestone: number
  icon: LucideIcon
  accent: 'blue' | 'cyan' | 'purple' | 'green' | 'orange' | 'pink'
  version?: string
  repositoryUrl?: `https://${string}`
  applicationUrl?: ProjectUrl
  documentationUrl?: ProjectUrl
  notes?: {
    howItWorks: string
    architecture: string
    decisions: string
    limitations: string
    installation: string
    security: string
  }
}

export const milestoneLabel = (number: number) => 'M' + String(number).padStart(2, '0')
const source = 'https://github.com/MannyAU/digiblue-labs'

export const foundation: Project = {
  id: 'platform', slug: 'platform-foundation', name: 'Platform Foundation',
  milestone: 0, category: 'Frontend', status: 'Available', icon: Blocks, accent: 'blue',
  description: 'The portfolio you’re browsing connects each project to its roadmap entry and engineering notes.',
  technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router', 'Cloudflare Workers'],
  learningObjectives: ['Model a catalogue with TypeScript', 'Make filters shareable through the URL', 'Test responsive navigation'],
  applicationUrl: '/', documentationUrl: '/about', repositoryUrl: source,
  notes: {
    howItWorks: 'Search runs in your browser. Each filter updates the address bar so you can bookmark the results.',
    architecture: 'Vite bundles React and the project registry into static files. React Router handles navigation, including direct links served through the Workers SPA fallback.',
    decisions: 'Keeping the registry in Git gives every update a reviewable history and lets the site work without a database.',
    limitations: 'Changing the catalogue requires a rebuild. The application requires JavaScript.',
    installation: 'From a local copy of digiblue-labs, use Node.js 24 and run npm ci followed by npm run dev.',
    security: 'Search terms appear in the URL. Avoid entering sensitive information. Only your theme preference is saved in local storage.',
  },
}

export const projects: Project[] = [
  {
    id: 'developer', slug: 'developer-toolkit', name: 'Developer Toolkit',
    milestone: 1, category: 'Frontend', status: 'Available', icon: SquareTerminal, accent: 'blue',
    description: 'Format JSON, encode text, generate UUIDs, test regex and convert timestamps locally.',
    technologies: ['TypeScript', 'Browser APIs'],
    applicationUrl: '/tools/json', repositoryUrl: source, documentationUrl: '/projects/developer-toolkit',
    learningObjectives: [
      'Validate JSON and preserve numeric precision', 'Encode URL components and UTF-8 Base64',
      'Generate version 4 UUIDs with Web Crypto', 'Test regular expressions in a Web Worker',
      'Convert Unix timestamps to UTC and local time',
    ],
    notes: {
      howItWorks: 'Choose a tool, replace the example or enter your own text, then run the action. Copy the result before switching tools. For timestamps, choose seconds or milliseconds and enter a whole number, or start with a UTC date.',
      architecture: 'React renders six browser tools. TypeScript functions handle validation and conversion. A dedicated Web Worker runs each regular expression away from the interface.',
      decisions: 'JSON formatting changes whitespace only, so large numbers keep their original digits. Encoding uses UTF-8. Regex runs stop after one second to keep the page responsive.',
      limitations: 'Text tools accept up to 65,536 input characters before encoding. JSON supports 64 levels. Regex shows the first 100 matches. UUID and clipboard APIs need HTTPS or localhost. URL encoding handles one component at a time.',
      installation: 'With Node.js 24, run npm ci and npm run dev in digiblue-labs. Open /tools/json on the local site. No API key or database is needed.',
      security: 'Tool values stay in page memory. Copying writes to your device clipboard. Use sample data and keep secrets out of shared devices. Base64 is reversible and provides no encryption.',
    },
  },
  {
    id: 'network', slug: 'network-toolkit', name: 'Network Toolkit',
    milestone: 2, category: 'Networking', status: 'Available', icon: Network, accent: 'purple',
    description: 'Calculate IPv4 subnets, inspect IP addresses and look up DNS records.',
    technologies: ['TypeScript', 'DNS', 'CIDR'],
    applicationUrl: '/network/subnet', repositoryUrl: source, documentationUrl: '/projects/network-toolkit',
    learningObjectives: [
      'Read a CIDR prefix as a count of fixed network bits', 'Calculate network and broadcast addresses and usable host ranges',
      'Query DNS over HTTPS and interpret record lifetimes', 'Relate a public IPv4 prefix to its originating autonomous system',
    ],
    notes: {
      howItWorks: 'Move the prefix slider to divide the 32 address bits between the network and its hosts. A /26 leaves six host bits, so each subnet contains 64 addresses. Setting those bits to zero gives the network address. Setting them all to one gives the broadcast address for ordinary multi-access subnets.',
      architecture: 'TypeScript calculates subnets locally. Separate forms query Google Public DNS for public records and RIPEstat for the prefix and autonomous system numbers (ASNs) seen in public routing data.',
      decisions: 'A /31 point-to-point link uses both endpoints. A /32 identifies one address. Neither needs a directed broadcast. A contiguous dotted mask and the equivalent prefix produce the same results.',
      limitations: 'The calculator and IP lookup support IPv4. DNS accepts ASCII domain names and returns one record type per query. Answers vary with cache lifetime and routing visibility. The announcing network cannot identify a person or pinpoint their location.',
      installation: 'With Node.js 24, run npm ci and npm run dev in digiblue-labs. Open /network/subnet. Public lookups require internet access and no API key.',
      security: 'The app keeps input out of page URLs and storage. Submitting a public lookup shares the query and your IP address with the named provider. Use public examples only. Private and special-use IP addresses are classified locally.',
    },
  },
  {
    id: 'csv', slug: 'csv-comparison-tool', name: 'CSV Comparison Tool',
    milestone: 3, category: 'Data Analytics', status: 'Available', icon: FileSpreadsheet, accent: 'green',
    description: 'Find added, removed and modified rows in two CSV files and export the differences.',
    technologies: ['TypeScript', 'File API', 'CSV'],
    applicationUrl: '/csv', repositoryUrl: source, documentationUrl: '/projects/csv-comparison-tool',
    learningObjectives: ['Parse local CSV files with quoted fields', 'Match rows by a unique key', 'Export structured differences'],
    notes: {
      howItWorks: 'Choose an original and an updated file, then select a unique identifier such as SKU. A new identifier adds a row and a missing one removes it. Matching identifiers reveal individual field changes. Try the fictional stationery stock example to see all three cases.',
      architecture: 'The browser decodes UTF-8 files and parses comma-separated records. TypeScript maps each identifier to a row, aligns columns by header name and compares text values. The result table displays 20 changed rows at a time.',
      decisions: 'Exact text matching preserves leading zeros, case and whitespace. Row order does not matter. Blank or duplicate identifiers stop the comparison. The CSV export pairs original and updated values for every changed row, including rows outside the current filter.',
      limitations: 'Use matching headers with 2 to 50 columns, up to 10,000 data rows and 2 MiB per file. Header names are trimmed. Changing an identifier counts as a removal and an addition. Excel workbooks and other delimiters are unsupported.',
      installation: 'Use Node.js 24 and run npm ci followed by npm run dev in digiblue-labs. Open /csv. No additional service or account is required.',
      security: 'Files stay in page memory until you reset or leave. Downloads remain on your device. Formula-like values receive a leading apostrophe in exports. Import untrusted CSV columns as text and check them before use.',
    },
  },
  {
    id: 'rest', slug: 'rest-api-playground', name: 'REST API Playground',
    milestone: 4, category: 'Backend', status: 'Available', icon: Boxes, accent: 'orange',
    description: 'Send requests to a sample products API and inspect response codes and data.',
    technologies: ['Cloudflare Workers', 'OpenAPI'],
    applicationUrl: '/playground', repositoryUrl: source, documentationUrl: '/projects/rest-api-playground',
    learningObjectives: ['Validate REST requests', 'Handle pagination and errors', 'Describe endpoints with OpenAPI', 'Create, read, update and delete fictional products'],
    notes: {
      howItWorks: 'Choose an operation and send a request. GET lists or reads products, POST creates one, PATCH updates fields and DELETE removes a product. Inspect the JSON, HTTP status and elapsed time, then try invalid input.',
      architecture: 'A Cloudflare Worker handles the products API on this site. The interface keeps the latest fictional collection in memory and returns it with subsequent requests. Resetting the sample, reloading or leaving clears the changes.',
      decisions: 'A fixed API path and structured parameters keep requests on this site. Integer cents avoid rounding monetary amounts. The OpenAPI JSON linked in the playground documents request bodies, pagination, responses and the temporary state header.',
      limitations: 'Use up to 12 products and 2 KiB of JSON per write. A page holds up to 10 products. The measured time includes the network round trip. This temporary demo has no authentication or durable storage.',
      installation: 'With Node.js 24, run npm ci and npm run dev, then open /playground. Run npm run build followed by npm run preview to test the Worker locally with Wrangler.',
      security: 'Only use fictional input. Requests send sample data to the Worker. It validates the body and client-supplied state on every relevant request. The state is encoded, provides no access rights and must never contain secrets. The Worker does not forward requests to other services.',
    },
  },
  {
    id: 'inventory', slug: 'inventory-manager', name: 'Inventory Manager',
    milestone: 5, category: 'Databases', status: 'Planned', icon: Database, accent: 'cyan',
    description: 'Track stock levels, calculate inventory value and review transactions for a fictional business.',
    technologies: ['Cloudflare D1', 'SQL'],
    learningObjectives: ['Model inventory transactions', 'Run parameterised queries', 'Isolate visitor data'],
  },
  {
    id: 'storage', slug: 'object-storage-explorer', name: 'Object Storage Explorer',
    milestone: 6, category: 'Cloud Infrastructure', status: 'Planned', icon: Cloud, accent: 'pink',
    description: 'Upload sample files, inspect object metadata and track storage use in a temporary session.',
    technologies: ['Cloudflare R2', 'Workers'],
    learningObjectives: ['Limit uploads', 'Scope object access to a visitor', 'Expire temporary files'],
  },
  {
    id: 'tasks', slug: 'supabase-task-manager', name: 'Supabase Task Manager',
    milestone: 7, category: 'Security', status: 'Planned', icon: ListChecks, accent: 'green',
    description: 'Manage personal tasks with sign-in and database policies that keep each user’s list private.',
    technologies: ['Supabase', 'PostgreSQL'],
    learningObjectives: ['Authenticate users', 'Enforce row-level security', 'Manage schema migrations'],
  },
  {
    id: 'board', slug: 'firebase-real-time-board', name: 'Firebase Real-Time Board',
    milestone: 8, category: 'Databases', status: 'Planned', icon: Kanban, accent: 'orange',
    description: 'Move cards between Kanban columns and see changes across sessions in real time.',
    technologies: ['Firebase', 'Firestore'],
    learningObjectives: ['Subscribe to changes', 'Restrict writes with security rules', 'Synchronise sessions'],
  },
  {
    id: 'email', slug: 'transactional-email-lab', name: 'Transactional Email Lab',
    milestone: 9, category: 'Backend', status: 'Planned', icon: Mail, accent: 'purple',
    description: 'Preview welcome, notification and password recovery emails with fictional account data.',
    technologies: ['Resend', 'TypeScript'],
    learningObjectives: ['Render templates', 'Verify recipients', 'Limit delivery requests'],
  },
  {
    id: 'knowledge', slug: 'knowledge-base', name: 'Knowledge Base',
    milestone: 10, category: 'Frontend', status: 'Planned', icon: BookOpen, accent: 'cyan',
    description: 'Search technical articles by category and read Markdown guides with highlighted code.',
    technologies: ['Next.js', 'Markdown', 'Vercel'],
    learningObjectives: ['Generate static pages', 'Render on the server', 'Structure document metadata'],
  },
  {
    id: 'monitor', slug: 'containerised-status-monitor', name: 'Containerised Status Monitor',
    milestone: 11, category: 'DevOps', status: 'Planned', icon: Activity, accent: 'green',
    description: 'Review uptime, HTTP responses and latency for a fixed list of permitted services.',
    technologies: ['Python', 'FastAPI', 'Docker'],
    learningObjectives: ['Schedule health checks', 'Store response history', 'Run non-root containers'],
  },
  {
    id: 'observability', slug: 'observability-dashboard', name: 'Observability Dashboard',
    milestone: 12, category: 'DevOps', status: 'Planned', icon: ChartNoAxesCombined, accent: 'blue',
    description: 'Investigate application health through request latency, error rates and structured logs.',
    technologies: ['Metrics', 'Structured logs'],
    learningObjectives: ['Measure latency', 'Relate errors to releases', 'Redact sensitive information'],
  },
  {
    id: 'algorithms', slug: 'algorithm-visualiser', name: 'Algorithm Visualiser',
    milestone: 13, category: 'Algorithms', status: 'Planned', icon: GitFork, accent: 'purple',
    description: 'Step through sorting and graph search algorithms at different playback speeds.',
    technologies: ['TypeScript', 'Data structures'],
    learningObjectives: ['Compare sorting complexity', 'Explore breadth-first search', 'Trace Dijkstra’s algorithm'],
  },
  {
    id: 'bi', slug: 'business-intelligence-dashboard', name: 'Business Intelligence Dashboard',
    milestone: 14, category: 'Data Analytics', status: 'Planned', icon: BarChart3, accent: 'pink',
    description: 'Explore sales, gross margin and customer segments using synthetic wholesale data.',
    technologies: ['SQL', 'Charts', 'CSV'],
    learningObjectives: ['Generate reproducible data', 'Aggregate revenue by date', 'Visualise margins'],
  },
  {
    id: 'github', slug: 'github-portfolio-integration', name: 'GitHub Portfolio Integration',
    milestone: 15, category: 'DevOps', status: 'Planned', icon: GitBranch, accent: 'orange',
    description: 'Browse public repositories, languages, releases, issues and workflow results.',
    technologies: ['GitHub API', 'CI/CD'],
    learningObjectives: ['Cache public metadata', 'Handle rate limits', 'Read continuous integration results'],
  },
  {
    id: 'notes', slug: 'offline-notes-application', name: 'Offline Notes Application',
    milestone: 16, category: 'Mobile and Offline', status: 'Planned', icon: NotebookPen, accent: 'blue',
    description: 'Write, search and export notes on your device, even without a network connection.',
    technologies: ['PWA', 'IndexedDB', 'Service workers'],
    learningObjectives: ['Persist notes locally', 'Cache application files', 'Support offline access'],
  },
]

export const roadmap = [foundation, ...projects]

export function filterProjects(entries: Project[], query: string, category: string, status: string) {
  const terms = query.toLowerCase().trim().split(/\s+/)
  return entries.filter(project => {
    if (category && project.category !== category) return false
    if (status && project.status !== status) return false
    const text = [
      project.name, project.description, project.category, milestoneLabel(project.milestone),
      ...project.technologies, ...project.learningObjectives,
    ].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
}
