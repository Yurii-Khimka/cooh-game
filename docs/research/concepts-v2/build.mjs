// Packs the gallery into one file: node docs/research/concepts-v2/build.mjs <file.html>
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

const root = import.meta.dirname
const { output } = await build({
  root,
  configFile: false,
  logLevel: 'error',
  build: { write: false, modulePreload: false, assetsInlineLimit: Number.MAX_SAFE_INTEGER, target: 'es2022', rolldownOptions: { output: { codeSplitting: false } } },
})
const code = output.find((file) => file.type === 'chunk').code.replaceAll('</script', '<\\/script')
const styles = output.filter((file) => file.fileName.endsWith('.css')).map((file) => file.source).join('\n')
const page = readFileSync(`${root}/index.html`, 'utf8')
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>${styles}</style>`)
  .replace('<script type="module" src="./main.js"></script>', () => `<script type="module">${code}</script>`)
writeFileSync(process.argv[2], page)
