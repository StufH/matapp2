import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { validateRecipeFiles } from '../../scripts/validate-recipes'
import { foods } from '../../src/data/foods'

const example = JSON.parse(readFileSync('docs/recipe-example.json', 'utf8')) as Record<string, unknown>[]
const middag = example[0]

function withChange(change: Record<string, unknown>) {
  return { ...middag, ...change }
}

function issuesFor(files: { file: string; data: unknown }[]) {
  return validateRecipeFiles(files, foods).issues
}

function single(data: unknown) {
  return issuesFor([{ file: 'a.json', data: [data] }])
}

describe('validateRecipeFiles', () => {
  it('godtar eksempeloppskriftene', () => {
    const report = validateRecipeFiles([{ file: 'docs/recipe-example.json', data: example }], foods)
    expect(report.issues).toEqual([])
    expect(report.count).toBe(2)
    expect(report.byCategory.middag).toBe(1)
    expect(report.byMainProtein.kylling).toBe(1)
  })

  it('melder ukjent foodId', () => {
    const issues = single(withChange({ ingredients: [...(middag.ingredients as object[]), { foodId: '99.999', qty: 1, unit: 'g' }] }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('ukjent foodId 99.999')
  })

  it('melder matvare som ikke er i kokelisten', () => {
    const issues = single(withChange({ ingredients: [...(middag.ingredients as object[]), { foodId: '10.227', qty: 100, unit: 'g' }] }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('ikke i kokelisten')
  })

  it('melder enhet som ikke kan regnes om', () => {
    const ings = (middag.ingredients as object[]).map((ing, i) => (i === 0 ? { foodId: '03.205', qty: 2, unit: 'stk' } : ing))
    const issues = single(withChange({ ingredients: ings }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('enhet stk kan ikke regnes om')
  })

  it('melder for lite protein', () => {
    const ings = (middag.ingredients as object[]).map((ing, i) => (i === 0 ? { foodId: '03.205', qty: 30, unit: 'g' } : ing))
    const issues = single(withChange({ ingredients: ings }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toMatch(/protein \d+ g < 30 g/)
  })

  it('melder kcal utenfor området', () => {
    const issues = single(withChange({ ingredients: [...(middag.ingredients as object[]), { foodId: '08.235', qty: 2, unit: 'dl' }] }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toMatch(/kcal \d+ utenfor 300–1200/)
  })

  it('melder duplikat tittel på tvers av filer', () => {
    const issues = issuesFor([
      { file: 'a.json', data: [middag] },
      { file: 'b.json', data: [withChange({ id: 'annen-id', title: '  hvitløkskylling MED ris og  brokkoli ' })] },
    ])
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('duplikat tittel')
    expect(issues[0].file).toBe('b.json')
  })

  it('melder duplikat id', () => {
    const issues = issuesFor([
      { file: 'a.json', data: [middag] },
      { file: 'b.json', data: [withChange({ title: 'Noe helt annet' })] },
    ])
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('duplikat id')
  })

  it('melder samme matvare flere ganger', () => {
    const issues = single(withChange({ ingredients: [...(middag.ingredients as object[]), { foodId: '06.038', qty: 1, unit: 'fedd' }] }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('samme matvare flere ganger')
  })

  it('melder brudd på skjemaet', () => {
    const issues = single(withChange({ servings: 0 }))
    expect(issues).toHaveLength(1)
    expect(issues[0].message).toContain('servings')
  })

  it('melder fil som ikke er en liste', () => {
    const issues = issuesFor([{ file: 'a.json', data: { id: 'x' } }])
    expect(issues).toHaveLength(1)
  })
})
