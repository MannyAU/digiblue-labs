import { useEffect, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import {
  ChevronDown, ChevronRight, CircleCheck, CircleDashed, Clock3, FolderOpen,
  Layers, LayoutGrid, List, Search, SearchX, X, type LucideIcon,
} from 'lucide-react'
import { categories, filterProjects, milestoneLabel, projects, statuses, type Project, type Status } from './projects'

export function Badge({ status }: { status: Status }) {
  const Icon = status === 'Available' ? CircleCheck : status === 'Planned' ? Clock3 : CircleDashed
  return <span className="badge" data-status={status}><Icon size={14} />{status}</span>
}

export function Stack({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
      {project.technologies.map(tech => <li key={tech} className="tag">{tech}</li>)}
    </ul>
  )
}

export function ProjectLinks({ project }: { project: Project }) {
  const { pathname } = useLocation()
  const { status, applicationUrl, repositoryUrl, documentationUrl } = project
  const launch = status === 'Available' && applicationUrl
  if (!launch && !repositoryUrl && !documentationUrl) return null
  return (
    <div className="actions flex flex-wrap gap-4">
      {launch && <Link to={launch}>Launch application</Link>}
      {repositoryUrl && <a href={repositoryUrl}>GitHub</a>}
      {documentationUrl && documentationUrl !== pathname && <Link to={documentationUrl}>Documentation</Link>}
    </div>
  )
}

function ProjectCard({ project, search }: { project: Project; search: string }) {
  return (
    <article className="project panel" data-accent={project.accent}>
      <div className="card-head flex items-center justify-between">
        <span className="project-icon"><project.icon size={25} /></span>
        <Badge status={project.status} />
      </div>
      <div className="card-body">
        <h3><Link to={'/projects/' + project.slug} state={{ search }}>{project.name}</Link></h3>
        <p>{project.description}</p>
      </div>
      <Stack project={project} />
      <ProjectLinks project={project} />
      <div className="card-foot flex items-center gap-3">
        <span className="mono">{milestoneLabel(project.milestone)}</span>
        <span className="separator" />
        {project.category}
        <ChevronRight className="ml-auto" size={18} />
      </div>
    </article>
  )
}

interface FilterProps {
  label: string
  icon: LucideIcon
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}

function Filter({ label, icon: Icon, options, value, onChange }: FilterProps) {
  return (
    <label className="filter control">
      <Icon size={18} />
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        <option value="">{label}</option>
        {options.map(item => <option key={item}>{item}</option>)}
      </select>
      <ChevronDown size={16} />
    </label>
  )
}

export function Catalogue() {
  const [params, setParams] = useSearchParams()
  const input = useRef<HTMLInputElement>(null)
  const query = params.get('q') ?? ''
  const category = categories.find(item => item === params.get('category')) ?? ''
  const status = statuses.find(item => item === params.get('status')) ?? ''
  const list = params.get('view') === 'list'
  const results = filterProjects(projects, query, category, status)

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function reset() {
    setParams(list ? { view: 'list' } : {}, { replace: true })
    input.current?.focus()
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input,select,textarea,[contenteditable]')) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <>
      <section className="hero">
        <div className="wrap relative">
          <div className="hero-art" aria-hidden="true" />
          <div className="relative">
            <div className="eyebrow">Technology portfolio</div>
            <h1>Explore. Build. <span>Understand.</span></h1>
            <p>TheDigiBlue Labs is a collection of hands-on projects exploring software development, cloud infrastructure, networking and data.</p>
          </div>
        </div>
      </section>
      <section className="wrap catalogue" aria-labelledby="catalogue">
        <div className="flex items-center gap-3">
          <h2 id="catalogue">Project catalogue</h2>
          <span className="count mono" role="status">{results.length}<span className="sr-only"> projects</span></span>
          {(category || status || query) && <button className="reset" onClick={reset}>Clear filters</button>}
        </div>
        <div className="toolbar">
          <div className="control search">
            <Search size={19} />
            <input type="search" ref={input} placeholder="Search projects, technologies..." aria-label="Search projects" aria-keyshortcuts="/"
              value={query} onChange={event => update('q', event.target.value)} />
            {query
              ? <button aria-label="Clear search" onClick={() => { update('q', ''); input.current?.focus() }}><X size={18} /></button>
              : <kbd aria-hidden="true">/</kbd>}
          </div>
          <Filter icon={Layers} label="All categories" options={categories} value={category} onChange={value => update('category', value)} />
          <Filter icon={CircleDashed} label="All statuses" options={statuses} value={status} onChange={value => update('status', value)} />
          <div role="group" aria-label="Catalogue layout" className="view control">
            <button aria-label="Grid view" aria-pressed={!list} onClick={() => update('view', '')}><LayoutGrid size={18} /></button>
            <button aria-label="List view" aria-pressed={list} onClick={() => update('view', 'list')}><List size={21} /></button>
          </div>
        </div>
        {results.length ? (
          <div className={list ? 'cards list' : 'cards'}>
            {results.map(project => <ProjectCard key={project.id} project={project} search={params.toString()} />)}
          </div>
        ) : (
          <div className="empty panel">
            <SearchX size={34} />
            <h3>No matching projects</h3>
            <p>Try another search or remove a filter.</p>
            <button className="button" onClick={reset}><FolderOpen size={18} />Show all projects</button>
          </div>
        )}
      </section>
    </>
  )
}
