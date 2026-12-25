const path = require('node:path')
const jsonServer = require('json-server')

const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
server.use(jsonServer.defaults())
server.use(jsonServer.bodyParser)

// Unwrap Strapi relations while evaluating the project's filter expressions.
function unwrap(value) {
  if (value && typeof value === 'object' && 'data' in value) return unwrap(value.data)
  if (value && typeof value === 'object' && 'attributes' in value) return value.attributes
  return value
}

function matches(value, condition) {
  if (condition === null || typeof condition !== 'object') return value === condition
  const current = unwrap(value)
  if (Array.isArray(current)) return current.some(item => matches(item, condition))
  return Object.entries(condition).every(([key, expected]) => {
    switch (key) {
      case '$eq': return current === expected
      case '$ne': return current !== expected
      case '$containsi': return String(current ?? '').toLowerCase().includes(String(expected).toLowerCase())
      case '$contains': return String(current ?? '').includes(String(expected))
      case '$notNull': return (current !== null && current !== undefined) === expected
      case '$null': return (current === null || current === undefined) === expected
      case '$gt': return current > expected
      case '$gte': return current >= expected
      case '$lt': return current < expected
      case '$lte': return current <= expected
      case '$and': return Array.isArray(expected) && expected.every(item => matches(current, item))
      case '$or': return Array.isArray(expected) && expected.some(item => matches(current, item))
      default: return current != null && matches(current[key], expected)
    }
  })
}

// These endpoints only simulate the UI response. No credentials are stored
// and the returned token has no authentication or authorization meaning.
function demoSession(req, res) {
  const { username, identifier, email, password } = req.body || {}
  const name = username || identifier
  if (!name || !password || (req.path.endsWith('/register') && !email)) {
    return res.status(400).json({ error: { message: 'Please fill in the required fields.' } })
  }
  return res.json({
    jwt: 'local-demo-session',
    user: { id: 1, username: name, email: email || (name.includes('@') ? name : ''), provider: 'local', confirmed: true, blocked: false,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  })
}
server.post('/auth/local/register', demoSession)
server.post('/auth/local', demoSession)

server.use((req, res, next) => {
  if (req.method !== 'GET') return next()
  const parts = req.path.split('/').filter(Boolean)
  const collection = router.db.get(parts[0]).value()
  if (!Array.isArray(collection) || parts.length > 2) return next()
  if (parts.length === 2) {
    const item = collection.find(entry => String(entry.id) === parts[1])
    return item ? res.json({ data: item, meta: {} }) : res.status(404).json({ error: { message: 'Not found' } })
  }
  let query = {}
  try {
    if (req.query.__query) query = JSON.parse(String(req.query.__query))
  } catch {
    return res.status(400).json({ error: { message: 'Invalid query' } })
  }
  let items = collection.filter(item => matches(item.attributes, query.filters || {}))
  const sorts = Array.isArray(query.sort) ? query.sort : []
  if (sorts.length) {
    items = [...items].sort((a, b) => {
      for (const sort of sorts) {
        const [field, direction] = String(sort).split(':')
        const left = a.attributes?.[field] ?? a[field]
        const right = b.attributes?.[field] ?? b[field]
        if (left < right) return direction === 'desc' ? 1 : -1
        if (left > right) return direction === 'desc' ? -1 : 1
      }
      return 0
    })
  }
  const p = query.pagination || {}
  const positive = (value, fallback) => Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : fallback
  const pageSize = positive(p.pageSize || p.limit, 25)
  const page = positive(p.page, 1)
  const start = Number.isInteger(Number(p.start)) && Number(p.start) >= 0 ? Number(p.start) : (page - 1) * pageSize
  const total = items.length
  return res.json({
    data: items.slice(start, start + pageSize),
    meta: { pagination: { page, pageSize, pageCount: Math.ceil(total / pageSize), total } }
  })
})

server.use(router)
const port = Number(process.env.MOCK_API_PORT || 4000)
server.listen(port, '127.0.0.1', () => console.log(`Mock API listening on http://127.0.0.1:${port}`))
