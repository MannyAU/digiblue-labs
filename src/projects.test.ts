import { describe, expect, it } from 'vitest'
import { categories, filterProjects, milestoneLabel, projects, roadmap } from './projects'

describe('project registry', () => {
  it('lists one entry per milestone, including the foundation', () => {
    expect(roadmap.map(item => item.milestone)).toEqual(Array.from({ length: 17 }, (_, i) => i))
    expect(milestoneLabel(0)).toBe('M00')
    expect(milestoneLabel(16)).toBe('M16')
  })

  it('uses unique IDs and stable route segments', () => {
    for (const key of ['id', 'slug'] as const) {
      expect(new Set(roadmap.map(item => item[key])).size).toBe(roadmap.length)
    }
    for (const item of roadmap) expect(item.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('provides content for all categories', () => {
    for (const category of categories) {
      const result = filterProjects(projects, '', category, '')
      expect(result.length).toBeGreaterThan(0)
      expect(result.every(item => item.category === category)).toBe(true)
    }
  })

  it('only links to real applications and trusted URL formats', () => {
    for (const item of roadmap) {
      if (item.status === 'Planned') expect(item.applicationUrl).toBeUndefined()
      if (item.status === 'Available') {
        expect(item.applicationUrl).toBeTruthy()
        expect(item.notes).toBeDefined()
      }
      for (const url of [item.applicationUrl, item.repositoryUrl, item.documentationUrl]) {
        if (url) expect(url).toMatch(/^(https:\/\/|\/(?![\\/]))/)
      }
    }
  })
})

describe('catalogue search', () => {
  it('preserves order on blank searches', () => {
    expect(filterProjects(projects, '   ', '', '')).toEqual(projects)
  })

  it('matches words across name, stack, milestone and objectives', () => {
    expect(filterProjects(projects, '  M02   ipv4 DNS   broadcast ', '', '')).toEqual([projects[1]])
  })

  it('combines query, category and status', () => {
    expect(filterProjects(projects, 'TypeScript', 'Frontend', 'Available')).toEqual([projects[0]])
    expect(filterProjects(projects, 'TypeScript', 'Frontend', 'Planned')).toEqual([])
    expect(filterProjects(roadmap, '', '', 'Available')).toEqual(roadmap.slice(0, 3))
  })

  it('treats punctuation literally and supports an empty registry', () => {
    expect(filterProjects(projects, '.*', '', '')).toEqual([])
    expect(filterProjects([], '', '', '')).toEqual([])
  })
})
