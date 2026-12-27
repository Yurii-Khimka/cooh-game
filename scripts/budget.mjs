// The first load must stay small. Limit: discovering/08_TECH.md → Performance.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { isForAccount } from './offline.mjs'

const LIMIT_KB = 350
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter(
  (f) => f.isFile() && !isForAccount(f.name),
)
const total =
  files.reduce((sum, f) => sum + gzipSync(readFileSync(join(f.parentPath, f.name))).length, 0) / 1024

console.log(`Build: ${total.toFixed(0)} KB gzip of ${LIMIT_KB} KB`)
if (total > LIMIT_KB) process.exitCode = 1
