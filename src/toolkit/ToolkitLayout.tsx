import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useParams } from 'react-router'
import { BookOpen, Check, ChevronLeft, CircleAlert, CircleCheck, Copy, LockKeyhole, type LucideIcon } from 'lucide-react'
import { projects } from '../projects'
import './toolkit.css'

interface Tool {
  id: string
  name: string
  icon: LucideIcon
  hint: string
}

export function ToolkitLayout({ projectId, base, tools, local, children }: {
  projectId: 'network' | 'developer'
  base: string
  tools: Tool[]
  local: boolean
  children: ReactNode
}) {
  const project = projects.find(item => item.id === projectId)!
  const { tool } = useParams()
  const current = tools.find(item => item.id === tool)
  return (
    <section className="wrap toolkit">
      <Link to="/" className="back"><ChevronLeft size={17} />Back to projects</Link>
      <div className="tool-title">
        <span className="project-icon" data-accent={project.accent}><project.icon size={27} /></span>
        <h1>{project.name}</h1>
        <Link to={'/projects/' + project.slug}><BookOpen size={17} />Project notes</Link>
      </div>
      <div className="tool-layout">
        <aside>
          <div className="tool-menu" role="navigation" aria-label={projectId === 'developer' ? 'Developer tools' : 'Network tools'}>
            {tools.map(({ id, name, icon: Icon }) => (
              <NavLink key={id} to={base + id}><Icon size={19} />{name}</NavLink>
            ))}
          </div>
          {local && <p className="privacy"><LockKeyhole size={16} />Runs in your browser</p>}
        </aside>
        {current ? (
          <section key={tool} className="workbench panel" aria-labelledby="tool-heading">
            <h2 id="tool-heading">{current.name}</h2>
            <p className="tool-hint">{current.hint}</p>
            {children}
          </section>
        ) : (
          <section className="empty panel"><h2>Tool not found</h2><Link className="button" to={project.applicationUrl!}>Open {tools[0]!.name}</Link></section>
        )}
      </div>
    </section>
  )
}

export function Feedback({ error, children }: { error: string; children?: ReactNode }) {
  if (error) return <p className="feedback error" role="alert"><CircleAlert size={17} />{error}</p>
  return <p className="feedback" role="status">{children && <CircleCheck size={17} />}{children}</p>
}

export function CopyButton({ value }: { value: string }) {
  const [label, setLabel] = useState('Copy')
  useEffect(() => {
    if (label === 'Copy') return
    const timeout = window.setTimeout(() => setLabel('Copy'), 2500)
    return () => clearTimeout(timeout)
  }, [label])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setLabel('Copied')
    } catch {
      setLabel('Select and copy manually')
    }
  }
  return (
    <button disabled={!value} onClick={copy} aria-live="polite">
      {label === 'Copied' ? <Check size={15} /> : <Copy size={15} />}{label}
    </button>
  )
}
