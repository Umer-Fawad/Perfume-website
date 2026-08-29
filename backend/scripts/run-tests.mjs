// API smoke tests — run with: node scripts/run-tests.mjs
const BASE = 'http://localhost:3001/api'
let passed = 0, failed = 0
const results = []
const log = (ok, label, detail) => {
  console.log(`  ${ok ? '✓' : '✗'} ${label}${detail ? ' — ' + detail : ''}`)
  results.push({ ok, label, detail })
  ok ? passed++ : failed++
}
const tryJson = async (r) => { try { return await r.json() } catch { return null } }

let adminToken, customerToken, createdProductId, createdOrderId, quizResult

// 1. Health
try {
  const res = await fetch(`${BASE}/health`)
  const b = await tryJson(res)
  log(res.ok && b?.success === true, 'GET /health', b?.message || res.status)
} catch (e) { log(false, 'GET /health', e.message) }

// 2. Register customer
try {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Customer', email: `customer_${Date.now()}@test.com`, password: 'Password123' })
  })
  const b = await tryJson(res)
  customerToken = b?.data?.token
  log(res.status === 201 && !!customerToken, 'POST /auth/register (customer)', b?.data?.user?.email || res.status)
} catch (e) { log(false, 'POST /auth/register', e.message) }

// 3. Login admin
try {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@maisonaurelie.com', password: 'ChangeMe123!' })
  })
  const b = await tryJson(res)
  adminToken = b?.data?.token
  log(res.ok && !!adminToken, 'POST /auth/login (admin)', b?.data?.user?.role || res.status)
} catch (e) { log(false, 'POST /auth/login', e.message) }

// 4. Get me
try {
  const res = await fetch(`${BASE}/auth/me`, { headers: { Authorization: `Bearer ${adminToken}` } })
  const b = await tryJson(res)
  log(res.ok && b?.data?.user?.role === 'admin', 'GET /auth/me (admin)', b?.data?.user?.email || res.status)
} catch (e) { log(false, 'GET /auth/me', e.message) }
// 5. Products public
try {
  const res = await fetch(`${BASE}/products`)
  const b = await tryJson(res)
  log(res.ok && Array.isArray(b?.data?.products), 'GET /products (public)', `${b?.data?.products?.length} products`)
} catch (e) { log(false, 'GET /products', e.message) }

// 6. Create product (admin)
try {
  const res = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'TEST FRAGRANCE', slug: `test-fragrance-${Date.now()}`, description: 'Test perfume',
      price: 99, category: 'Fresh', gender: 'unisex', fragrance_family: 'Fresh',
      top_notes: ['Bergamot'], heart_notes: ['Jasmine'], base_notes: ['Musk'], stock: 10
    })
  })
  const b = await tryJson(res)
  createdProductId = b?.data?.product?.id
  log(res.status === 201 && !!createdProductId, 'POST /products (admin)', b?.data?.product?.name || res.status)
} catch (e) { log(false, 'POST /products (admin)', e.message) }

// 7. Customer create product → 403
try {
  const res = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ name: 'HACK', slug: 'hack', description: 'x', price: 1, category: 'x', fragrance_family: 'x', top_notes: ['a'], heart_notes: ['b'], base_notes: ['c'] })
  })
  log(res.status === 403, 'POST /products (customer → 403)', `status ${res.status}`)
} catch (e) { log(false, 'POST /products (customer)', e.message) }

// 8. Add to cart
try {
  const res = await fetch(`${BASE}/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ productId: createdProductId, quantity: 2 })
  })
  const b = await tryJson(res)
  log(res.status === 201 && b?.data?.count >= 1, 'POST /cart (customer)', `count: ${b?.data?.count}`)
} catch (e) { log(false, 'POST /cart', e.message) }

// 9. View cart
try {
  const res = await fetch(`${BASE}/cart`, { headers: { Authorization: `Bearer ${customerToken}` } })
  const b = await tryJson(res)
  log(res.ok && Array.isArray(b?.data?.items), 'GET /cart (customer)', `${b?.data?.items?.length} items`)
} catch (e) { log(false, 'GET /cart', e.message) }

// 10. Create order
try {
  const res = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ shippingAddress: { fullName: 'Test User', address: '123 Test St', city: 'Paris', country: 'France' } })
  })
  const b = await tryJson(res)
  createdOrderId = b?.data?.order?.id
  log(res.status === 201 && !!createdOrderId, 'POST /orders (customer)', `total: $${b?.data?.order?.total}`)
// 11. Quiz
try {
  const res = await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ environment: 'night', mood: 'mysterious', preferredTime: 'night', preferredNotes: ['Oud', 'Vanilla'], personality: 'confident' })
  })
  const b = await tryJson(res)
  quizResult = b?.data?.identity?.name
  log(res.status === 201 && !!quizResult, 'POST /quiz', `identity: ${quizResult}`)
} catch (e) { log(false, 'POST /quiz', e.message) }

// 12. Journal public
try {
  const res = await fetch(`${BASE}/journal`)
  const b = await tryJson(res)
  log(res.ok && Array.isArray(b?.data?.articles), 'GET /journal (public)', `${b?.data?.articles?.length} articles`)
} catch (e) { log(false, 'GET /journal', e.message) }

// 13. Contact public
try {
  const res = await fetch(`${BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', email: 'test@test.com', subject: 'Hi', message: 'Hello there' })
  })
  const b = await tryJson(res)
  log(res.status === 201, 'POST /contact (public)', b?.data?.notice || res.status)
} catch (e) { log(false, 'POST /contact', e.message) }

// 14. Admin dashboard
try {
  const res = await fetch(`${BASE}/admin/dashboard`, { headers: { Authorization: `Bearer ${adminToken}` } })
  const b = await tryJson(res)
  log(res.ok && typeof b?.data?.totalProducts === 'number', 'GET /admin/dashboard', `products: ${b?.data?.totalProducts}`)
} catch (e) { log(false, 'GET /admin/dashboard', e.message) }

// 15. Admin dashboard as customer → 403
try {
  const res = await fetch(`${BASE}/admin/dashboard`, { headers: { Authorization: `Bearer ${customerToken}` } })
  log(res.status === 403, 'GET /admin/dashboard (customer → 403)', `status ${res.status}`)
} catch (e) { log(false, 'GET /admin/dashboard (customer)', e.message) }

// 16. Validation error → 400
try {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' })
  })
  const b = await tryJson(res)
  log(res.status === 400 && !!b?.error, 'POST /auth/register (validation → 400)', b?.error?.message || res.status)
} catch (e) { log(false, 'POST /auth/register (validation)', e.message) }

// 17. Invalid token → 401
try {
  const res = await fetch(`${BASE}/cart`, { headers: { Authorization: 'Bearer invalid.token.here' } })
  log(res.status === 401, 'GET /cart (invalid token → 401)', `status ${res.status}`)
} catch (e) { log(false, 'GET /cart (invalid token)', e.message) }

// 18. No token → 401
try {
  const res = await fetch(`${BASE}/cart`)
  log(res.status === 401, 'GET /cart (no token → 401)', `status ${res.status}`)
} catch (e) { log(false, 'GET /cart (no token)', e.message) }

console.log('\n' + '═'.repeat(50))
console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`)
if (failed > 0) {
  console.log('\nFailed tests:')
  results.filter((r) => !r.ok).forEach((r) => console.log(`  ✗ ${r.label}: ${r.detail}`))
  process.exitCode = 1
} else {
  console.log('All tests passed!')
}
} catch (e) { log(false, 'POST /orders', e.message) }