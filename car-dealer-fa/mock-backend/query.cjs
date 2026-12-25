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

function queryCollection(collection, query = {}) {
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
  const start = p.start != null && Number.isInteger(Number(p.start)) && Number(p.start) >= 0 ? Number(p.start) : (page - 1) * pageSize
  const total = items.length
  return { data: items.slice(start, start + pageSize), meta: { pagination: { page, pageSize, pageCount: Math.ceil(total / pageSize), total } } }
}

module.exports = { queryCollection }
