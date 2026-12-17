import { Component, StrictMode, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router'
import { ChevronLeft, ChevronRight, CircleAlert, Info, LayoutGrid, Map, Moon, Sun } from 'lucide-react'
import { Badge, Catalogue, ProjectLinks, Stack } from './Catalogue'
import { foundation, milestoneLabel, roadmap } from './projects'
import './style.css'
import { Playground } from './api/Playground'
import { CsvComparison } from './csv/CsvComparison'
import { NetworkToolkit } from './network/NetworkToolkit'
import { Toolkit } from './toolkit/Toolkit'

function Header() {
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem('theme') === 'light' } catch { return false }
  })
  useEffect(() => {
    const theme = light ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* Storage is optional. */ }
  }, [light])

  return (
    <header>
      <div className="wrap header-row">
        <Link to="/" className="brand flex items-center">
          <img src="/mark.svg" width="38" height="38" alt="" />
          TheDigiBlue<span>Labs</span>
        </Link>
        <nav className="flex" aria-label="Main">
          <NavLink to="/" end><LayoutGrid />Projects</NavLink>
          <NavLink to="/roadmap"><Map />Roadmap</NavLink>
          <NavLink to="/about"><Info />About</NavLink>
        </nav>
        <button className="theme" aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} onClick={() => setLight(!light)}>
          {light ? <Moon size={20} /> : <Sun size={21} />}
        </button>
      </div>
    </header>
  )
}

function Roadmap() {
  return (
    <section className="wrap inner">
      <h1>Roadmap</h1>
      <p className="lead">Follow the platform and its projects in development order.</p>
      <ol className="timeline panel">
        {roadmap.map(project => (
          <li key={project.id}>
            <Link to={'/projects/' + project.slug} state={{ fromRoadmap: true }} className="flex items-center" data-accent={project.accent}>
              <span className="mono">{milestoneLabel(project.milestone)}</span>
              <project.icon className="accent" size={21} />
              {project.name}
              <Badge status={project.status} />
              <ChevronRight size={18} />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function About() {
  return (
    <section className="wrap inner prose">
      <h1>About TheDigiBlue Labs</h1>
      <p className="lead">Explore. Build. Understand.</p>
      <h2>Why this portfolio exists</h2>
      <p>Much of my development work lives in private repositories. I built TheDigiBlue Labs to share the techniques behind that work through independent examples, using original code and fictional business data.</p>
      <h2>Exploring a project</h2>
      <p>Search the <Link to="/">catalogue</Link> by technology or concept. Each planned project outlines what it will teach. As projects become available, their pages will include a working tool or launch link, engineering decisions and known limitations.</p>
      <h2>Inside the platform</h2>
      <p>React renders the catalogue from a TypeScript registry. Search and filtering run in your browser. The platform needs no account or database.</p>
      <Stack project={foundation} />
      <Link to="/projects/platform-foundation" className="button">Platform engineering notes</Link>
    </section>
  )
}

function ProjectPage() {
  const { slug } = useParams()
  const { state } = useLocation()
  const project = roadmap.find(item => item.slug === slug)
  if (!project) return <Missing />
  const { notes } = project
  return (
    <article className="wrap inner prose" data-accent={project.accent}>
      <Link className="back" to={state?.fromRoadmap ? '/roadmap' : { pathname: '/', search: state?.search ?? '' }}>
        <ChevronLeft size={18} />{state?.fromRoadmap ? 'Back to roadmap' : 'Back to projects'}
      </Link>
      <div className="flex items-center flex-wrap gap-3">
        <span className="project-icon"><project.icon /></span>
        <span className="mono">{milestoneLabel(project.milestone)}</span>
        {project.category}
        <Badge status={project.status} />
        {project.version && <span className="mono">{project.version}</span>}
      </div>
      <h1>{project.name}</h1>
      <p>{project.description}</p>
      <ProjectLinks project={project} />
      {project.status === 'Planned' && <p className="notice">This project is on the <Link to="/roadmap">roadmap</Link>. Development hasn’t started.</p>}
      <h2>Technologies</h2>
      <Stack project={project} />
      <h2>Technical concepts</h2>
      <ul className="list-disc pl-5 space-y-2">{project.learningObjectives.map(item => <li key={item}>{item}</li>)}</ul>
      {notes && <>
        <h2>How it works</h2><p>{notes.howItWorks}</p>
        <h2>Architecture</h2><p>{notes.architecture}</p>
        <h2>Engineering decisions</h2><p>{notes.decisions}</p>
        <h2>Known limitations</h2><p>{notes.limitations}</p>
        <h2>Installation</h2><p>{notes.installation}</p>
        <h2>Security</h2><p>{notes.security}</p>
      </>}
    </article>
  )
}

function Missing() {
  return (
    <section className="wrap empty">
      <CircleAlert size={36} />
      <h1>Page not found</h1>
      <p>This link doesn’t match a page in TheDigiBlue Labs.</p>
      <Link to="/" className="button">Browse projects</Link>
    </section>
  )
}

class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return (
      <section className="empty" role="alert">
        <h1>Couldn’t display this page</h1>
        <a className="button" href="/">Reload projects</a>
      </section>
    )
    return this.props.children
  }
}

function App() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  useEffect(() => {
    document.title = (document.querySelector('h1')?.textContent ?? 'Projects') + ' | TheDigiBlue Labs'
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    document.getElementById('main')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Routes>
            <Route path="/" element={<Catalogue />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="/tools/:tool" element={<Toolkit />} />
            <Route path="/network/:tool" element={<NetworkToolkit />} />
            <Route path="/csv" element={<CsvComparison />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="*" element={<Missing />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <footer className="wrap flex justify-between gap-4 flex-wrap">
        <Link to="/">TheDigiBlue Labs</Link>
        <Link to="/projects/platform-foundation">Platform Foundation</Link>
      </footer>
    </>
  )
}

// The URL controls the search input. Deferring navigation can discard rapid keystrokes.
createRoot(document.getElementById('root')!).render(
  <StrictMode><BrowserRouter useTransitions={false}><App /></BrowserRouter></StrictMode>,
)
