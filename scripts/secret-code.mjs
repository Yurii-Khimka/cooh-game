// Makes the print of a new secret code for src/app/secretCode.ts. The code itself never goes into the project.
// Usage: node scripts/secret-code.mjs four secret words here
import { printOf } from '../src/app/secretCode.ts'

const letters = process.argv.slice(2).join('').toLowerCase()
if (!/^[a-z]{12,60}$/.test(letters)) throw new Error('Only English letters, from 12 to 60')
console.log(await printOf(letters))
