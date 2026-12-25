// Reads the molecule table of discovering/10_MOLECULES.md and writes src/rules/moleculeTable.ts.
// Usage: node scripts/molecules.mjs          writes the file
//        node scripts/molecules.mjs --check  only says if the file is out of date
import { readFileSync, writeFileSync } from 'node:fs'
import { format, resolveConfig } from 'prettier'

const source = 'discovering/10_MOLECULES.md'
const target = 'src/rules/moleculeTable.ts'

const text = readFileSync(source, 'utf8')
const [, rest] = text.split('\n## Molecules\n')
const [molecules, fragments] = rest.split('\n## Fragments\n')

function readRows(part, stable) {
  const row = /^\| ([^|]+) \| ([^|]+) \| (\d) (\d) (\d) (\d) \| `([^`]+)` \| ([^|]+) \| (\d+) \|$/gm
  return [...part.matchAll(row)].map(([, formula, name, c, h, n, o, bonds, joins]) => ({
    formula,
    name,
    counts: { C: +c, H: +h, N: +n, O: +o },
    bonds,
    stable,
    rules: joins === '—' ? [] : joins.split('; ').map(readRule),
  }))
}

function readRule(rule) {
  const found = /^(?:\+([CHNO])|\*\*([CHNO]) for ([CHNO])\*\*) → (\S+)$/.exec(rule)
  if (!found) throw new Error(`Cannot read the rule "${rule}"`)
  const [, added, taker, out, result] = found
  return { kind: added ?? taker, out: out ?? null, result }
}

const rows = [...readRows(molecules, true), ...readRows(fragments, false)]
const byFormula = new Map(rows.map((row) => [row.formula, row]))
if (byFormula.size !== rows.length) throw new Error('Two entries have the same formula')
for (const { formula, counts, rules } of rows) {
  for (const { kind, out, result } of rules) {
    const expected = { ...counts, [kind]: counts[kind] + 1 }
    if (out) expected[out] -= 1
    const real = byFormula.get(result)?.counts
    if (JSON.stringify(real) !== JSON.stringify(expected))
      throw new Error(`${formula} + ${kind} → ${result} does not add up`)
  }
}

const lines = rows.map(({ formula, name, bonds, stable, rules }) => {
  const joins = rules.map(({ kind, out, result }) => `${kind}: ['${result}', ${out ? `'${out}'` : null}]`)
  return `'${formula}': { name: '${name}', bonds: '${bonds}', stable: ${stable}, joins: { ${joins.join(', ')} } },`
})
const code = `// Made by scripts/molecules.mjs from ${source}. Do not edit by hand.
import type { AtomKind } from './atoms'

export interface TableRow {
  name: string
  bonds: string
  /** False for a fragment: a particle with a free bond. */
  stable: boolean
  /** What each kind of atom does: the result, and the atom it knocks out. */
  joins: Partial<Record<AtomKind, readonly [result: string, out: AtomKind | null]>>
}

export const MOLECULE_TABLE: Readonly<Record<string, TableRow>> = {
${lines.join('\n')}
}
`
const pretty = await format(code, { ...(await resolveConfig(target)), parser: 'typescript' })
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== pretty) {
    console.error(`${target} is out of date: run node scripts/molecules.mjs`)
    process.exit(1)
  }
} else {
  writeFileSync(target, pretty)
}
console.log(`Molecules: ${rows.length} entries`)
