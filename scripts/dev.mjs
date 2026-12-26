import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const processes = [
  {
    name: 'client',
    command: process.execPath,
    args: [
      join(root, 'node_modules', 'vite', 'bin', 'vite.js'),
      '--host',
      '0.0.0.0',
      '--bypass-lock',
    ],
    cwd: join(root, 'client'),
  },
  {
    name: 'server',
    command: process.execPath,
    args: ['--watch', 'src/index.js'],
    cwd: join(root, 'server'),
  },
]

let stopping = false
const children = processes.map(({ name, command, args, cwd }) => {
  const child = spawn(command, args, { cwd, stdio: 'inherit' })
  child.once('error', (error) => {
    console.error(`${name} failed to start:`, error)
    process.exitCode = 1
    stopAll()
  })
  child.once('exit', (code) => {
    if (stopping) return
    process.exitCode = code || 1
    stopAll()
  })
  return child
})

function stopAll() {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (child.exitCode === null) child.kill()
  }
}

process.once('SIGINT', stopAll)
process.once('SIGTERM', stopAll)
