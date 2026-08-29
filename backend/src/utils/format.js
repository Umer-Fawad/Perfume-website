export const toCamel = (row) => {
  if (!row) return row
  if (Array.isArray(row)) return row.map(toCamel)
  const out = {}
  for (const k of Object.keys(row)) {
    out[k.replace(/_([a-z])/g, (_, l) => l.toUpperCase())] = row[k]
  }
  return out
}

export const toSnake = (obj) => {
  const out = {}
  for (const k of Object.keys(obj || {})) {
    out[k.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`)] = obj[k]
  }
  return out
}

// Never leak password_hash / passwordHash
export const sanitizeUser = (user) => {
  if (!user) return null
  const clean = { ...user }
  delete clean.password_hash
  delete clean.passwordHash
  return toCamel(clean)
}

export const paginate = (total, page, limit) => ({
  page,
  limit,
  total,
  pages: Math.max(1, Math.ceil(total / limit))
})