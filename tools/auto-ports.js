import { spawn } from 'node:child_process'
import { existsSync, watchFile, unwatchFile } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

function run(root, args = []) {
  return new Promise(resolveResult => {
    const child = spawn(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
      ['tools/auto-ports.py', ...args], { cwd:root, windowsHide:true, stdio:['ignore', 'pipe', 'inherit'] })
    let output = ''
    child.stdout.setEncoding('utf8').on('data', data => { output += data })
    child.on('error', error => console.warn('[ports]', error.message))
    child.on('close', code => {
      if (!args.includes('--inputs') && output) process.stdout.write(output)
      resolveResult({ code:code ?? 2, output })
    })
  })
}

function configured(root) {
  return existsSync(resolve(root, '.env.ports.local'))
}

export function autoPorts() {
  const cleanup = []
  let enabled = false
  return {
    name:'tandem-local-exports',
    async configResolved(config) {
      enabled = !config.isPreview && process.env.TANDEM_PORTS !== 'off' && configured(config.root)
      if (enabled && (await run(config.root)).code)
        console.warn('[ports] Some local exports could not refresh. Using the saved snapshots for those games.')
    },
    async configureServer(server) {
      if (!enabled) return
      const root = server.config.root
      const { output } = await run(root, ['--inputs'])
      if (!output) return
      // Watch only known files. Do not add external projects to Vite's serving roots.
      let queue = Promise.resolve()
      // Do not serve a half-swapped multi-file game during a dev refresh.
      server.middlewares.use('/ports/', (_req, _res, next) => {
        queue.then(() => next(), next)
      })
      for (const [game, paths] of Object.entries(JSON.parse(output))) {
        let timer
        const changed = () => {
          clearTimeout(timer)
          timer = setTimeout(() => {
            queue = queue.then(() => run(root, ['--game', game]))
          }, 1500)
        }
        for (const path of paths) watchFile(path, { interval:1500, persistent:false }, changed)
        cleanup.push(() => {
          clearTimeout(timer)
          for (const path of paths) unwatchFile(path, changed)
        })
      }
    },
    closeBundle() {
      for (const stop of cleanup.splice(0)) stop()
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = resolve(import.meta.dirname, '..')
  if (configured(root)) {
    process.exitCode = (await run(root, process.argv.slice(2))).code
  } else {
    console.warn('[ports] No local exports configured. See PORTS.md.')
    process.exitCode = 2
  }
}
