// Packs the game into one HTML file, to show a task to the owner before the merge.
// Usage: node scripts/one-page.mjs <file.html>
import { writeFileSync } from 'node:fs'
import { build } from 'vite'

const target = process.argv[2]
if (!target) throw new Error('Name the file to write')

const { output } = await build({
  logLevel: 'error',
  // Turns on the T key (ten times faster) the G key (jumps ahead) and the M key (calls molecules), the I key (first minute).
  define: { 'import.meta.env.VITE_PLAY_TEST': 'true' },
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const code = output.find((file) => file.type === 'chunk').code.replaceAll('</script', '<\\/script')
const styles = output
  .filter((file) => file.fileName.endsWith('.css'))
  .map((file) => file.source)
  .join('\n')

writeFileSync(
  target,
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>COOH — play test</title>
<meta name="claude:search" content="A private build of the browser game COOH before the merge: living dark water, a glass atom of the player, other atoms that swim by, sparks of energy, a glass interface and real molecules that grow atom by atom into a chain of amino acids. Hold the mouse to lead the atom, let go to let it drift.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${styles}</style>
</head>
<body>
<div id="game"></div>
<script type="module">${code}</script>
</body>
</html>
`,
)
