import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { z } from 'zod'
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import Database from 'better-sqlite3'
import { chmod, mkdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scrypt = promisify(scryptCallback)
const app = express()
app.use(helmet())
const allowedOrigins = (process.env.APP_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

function isPrivateIPv4(hostname) {
  const octets = hostname.split('.').map(Number)
  if (octets.length !== 4 || octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return false
  }
  return octets[0] === 10
    || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
    || (octets[0] === 192 && octets[1] === 168)
}

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    if (process.env.NODE_ENV !== 'production') {
      try {
        const hostname = new URL(origin).hostname
        if (hostname === 'localhost'
          || hostname === '127.0.0.1'
          || hostname === '[::1]'
          || isPrivateIPv4(hostname)) {
          return callback(null, true)
        }
      } catch {
        return callback(new Error('Origin is not allowed'))
      }
    }
    return callback(new Error('Origin is not allowed'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '10kb' }))

const authDatabaseFile = process.env.AUTH_DB_PATH
  ? resolve(process.env.AUTH_DB_PATH)
  : fileURLToPath(new URL('../data/earsight.sqlite', import.meta.url))
const legacyUserFile = fileURLToPath(new URL('../data/users.json', import.meta.url))
const sessionCookie = 'earsight_session'
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000
const sessions = new Map()
const authAttempts = new Map()
let db
let userWriteQueue = Promise.resolve()

const publicUser = ({ id, email, role, createdAt }) => ({ id, email, role, createdAt })

function serializeUserWrite(callback) {
  const operation = userWriteQueue.then(callback)
  userWriteQueue = operation.catch(() => {})
  return operation
}

const userColumns = 'id, email, role, created_at AS createdAt, password_salt AS salt, password_hash AS hash'

function findUserById(id) {
  return db.prepare(`SELECT ${userColumns} FROM users WHERE id = ?`).get(id)
}

function findUserByEmail(email) {
  return db.prepare(`SELECT ${userColumns} FROM users WHERE email = ?`).get(email)
}

async function hashPassword(password, salt = randomBytes(16)) {
  const hash = await scrypt(password, salt, 64)
  return { salt: salt.toString('hex'), hash: hash.toString('hex') }
}

async function initializeAuth() {
  await mkdir(dirname(authDatabaseFile), { recursive: true })
  db = new Database(authDatabaseFile)
  db.pragma('journal_mode = WAL')
  db.pragma('busy_timeout = 5000')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('user', 'admin')),
      created_at TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL
    )
  `)
  await chmod(authDatabaseFile, 0o600)

  let legacyUsers = []
  try {
    legacyUsers = JSON.parse(await readFile(legacyUserFile, 'utf8'))
    if (!Array.isArray(legacyUsers)) throw new Error('Legacy user data must be an array')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  const legacyUserSchema = z.object({
    id: z.string(),
    email: z.string().email(),
    role: z.enum(['user', 'admin']),
    createdAt: z.string(),
    salt: z.string(),
    hash: z.string(),
  })
  const importLegacyUsers = db.transaction((records) => {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO users (id, email, role, created_at, password_salt, password_hash)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    for (const record of records) {
      const parsed = legacyUserSchema.safeParse(record)
      if (!parsed.success) throw new Error('Legacy user data contains an invalid account')
      const user = parsed.data
      insert.run(user.id, user.email, user.role, user.createdAt, user.salt, user.hash)
    }
  })
  importLegacyUsers(legacyUsers)

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD
  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD to provision the admin account')
  }
  if (adminEmail) {
    if (!z.string().email().max(254).safeParse(adminEmail).success) {
      throw new Error('ADMIN_EMAIL must be a valid email address')
    }
    if (adminPassword.length < 8) throw new Error('ADMIN_PASSWORD must contain at least 8 characters')
    await serializeUserWrite(async () => {
      const credentials = await hashPassword(adminPassword)
      const existing = findUserByEmail(adminEmail)
      if (existing) {
        db.prepare(`
          UPDATE users SET role = 'admin', password_salt = ?, password_hash = ? WHERE id = ?
        `).run(credentials.salt, credentials.hash, existing.id)
        return
      }
      db.prepare(`
        INSERT INTO users (id, email, role, created_at, password_salt, password_hash)
        VALUES (?, ?, 'admin', ?, ?, ?)
      `).run(
        randomBytes(16).toString('hex'),
        adminEmail,
        new Date().toISOString(),
        credentials.salt,
        credentials.hash,
      )
    })
  } else if (process.env.NODE_ENV === 'production'
    && !db.prepare("SELECT 1 FROM users WHERE role = 'admin' LIMIT 1").get()) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD to provision the production admin account')
  } else if (process.env.NODE_ENV !== 'production'
    && !db.prepare("SELECT 1 FROM users WHERE role = 'admin' LIMIT 1").get()) {
    const firstUser = db.prepare('SELECT id FROM users ORDER BY created_at, rowid LIMIT 1').get()
    if (firstUser) db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(firstUser.id)
  }
}

function getCookie(req, name) {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null
}

function sessionKey(token) {
  return createHash('sha256').update(token).digest('hex')
}

function setSessionCookie(res, token) {
  res.cookie(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: sessionLifetimeMs,
    path: '/',
  })
}

function cleanExpiredSessions() {
  const now = Date.now()
  for (const [key, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(key)
  }
}

function requireAuth(req, res, next) {
  cleanExpiredSessions()
  const token = getCookie(req, sessionCookie)
  const key = token && sessionKey(token)
  const session = key && sessions.get(key)
  const user = session && findUserById(session.userId)
  if (!session || !user) return res.status(401).json({ message: 'Please log in to continue' })
  session.lastSeenAt = new Date().toISOString()
  req.user = user
  req.sessionKey = key
  return next()
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' })
  return next()
}

function limitAuthAttempts(req, res, next) {
  const key = req.ip
  const now = Date.now()
  const attempt = authAttempts.get(key)
  if (attempt && now - attempt.startedAt < 15 * 60 * 1000 && attempt.count >= 20) {
    return res.status(429).json({ message: 'Too many authentication attempts. Try again in 15 minutes.' })
  }
  if (!attempt || now - attempt.startedAt >= 15 * 60 * 1000) {
    authAttempts.set(key, { startedAt: now, count: 1 })
  } else {
    attempt.count += 1
  }
  if (authAttempts.size > 10000) {
    for (const [attemptIp, entry] of authAttempts) {
      if (now - entry.startedAt >= 15 * 60 * 1000) authAttempts.delete(attemptIp)
    }
  }
  return next()
}

app.get('/api/health', (_req, res) => res.json({ ok: true }))

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
})

app.post('/api/auth/register', limitAuthAttempts, async (req, res, next) => {
  const parsed = credentialsSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and a password of at least 8 characters' })
  try {
    const user = await serializeUserWrite(async () => {
      if (findUserByEmail(parsed.data.email)) return null
      const credentials = await hashPassword(parsed.data.password)
      const id = randomBytes(16).toString('hex')
      const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count
      const role = process.env.NODE_ENV !== 'production' && userCount === 0 ? 'admin' : 'user'
      const result = db.prepare(`
        INSERT OR IGNORE INTO users (id, email, role, created_at, password_salt, password_hash)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, parsed.data.email, role, new Date().toISOString(), credentials.salt, credentials.hash)
      return result.changes ? findUserById(id) : null
    })
    if (!user) return res.status(409).json({ message: 'An account with this email already exists' })
    const token = randomBytes(32).toString('hex')
    const key = sessionKey(token)
    const now = new Date().toISOString()
    sessions.set(key, { userId: user.id, createdAt: now, lastSeenAt: now, expiresAt: Date.now() + sessionLifetimeMs })
    setSessionCookie(res, token)
    return res.status(201).json({ user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
})

app.post('/api/auth/login', limitAuthAttempts, async (req, res, next) => {
  const parsed = credentialsSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and password' })
  try {
    const user = findUserByEmail(parsed.data.email)
    const credentials = user
      ? await hashPassword(parsed.data.password, Buffer.from(user.salt, 'hex'))
      : await hashPassword(parsed.data.password, Buffer.from('earsight-login-dummy-salt'))
    const valid = user && timingSafeEqual(Buffer.from(credentials.hash, 'hex'), Buffer.from(user.hash, 'hex'))
    if (!valid) return res.status(401).json({ message: 'Email or password is incorrect' })
    const token = randomBytes(32).toString('hex')
    const key = sessionKey(token)
    const now = new Date().toISOString()
    sessions.set(key, { userId: user.id, createdAt: now, lastSeenAt: now, expiresAt: Date.now() + sessionLifetimeMs })
    setSessionCookie(res, token)
    return res.json({ user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
})

app.post('/api/auth/logout', requireAuth, (req, res) => {
  sessions.delete(req.sessionKey)
  res.clearCookie(sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  })
  res.json({ ok: true })
})

app.use('/api', requireAuth)

app.get('/api/auth/me', (req, res) => res.json({ user: publicUser(req.user) }))

app.get('/api/auth/sessions', requireAdmin, (req, res) => {
  cleanExpiredSessions()
  const activeSessions = []
  for (const session of sessions.values()) {
    const user = findUserById(session.userId)
    if (user) {
      activeSessions.push({
        ...publicUser(user),
        loggedInAt: session.createdAt,
        lastSeenAt: session.lastSeenAt,
      })
    }
  }
  activeSessions.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt))
  res.json({ sessions: activeSessions })
})

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  cleanExpiredSessions()
  const activeUsers = new Map()
  for (const session of sessions.values()) {
    const lastSeenAt = activeUsers.get(session.userId)
    if (!lastSeenAt || session.lastSeenAt > lastSeenAt) {
      activeUsers.set(session.userId, session.lastSeenAt)
    }
  }
  const allUsers = db.prepare(`
    SELECT id, email, role, created_at AS createdAt
    FROM users
    ORDER BY created_at DESC, rowid DESC
  `).all()
  res.json({
    users: allUsers.map((user) => ({
      ...user,
      isOnline: activeUsers.has(user.id),
      lastSeenAt: activeUsers.get(user.id) || null,
    })),
  })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ message: 'Something went wrong' })
})

const port = process.env.PORT || 3001
await initializeAuth()
app.listen(port, () => console.log(`EarSight API listening on http://localhost:${port}`))
