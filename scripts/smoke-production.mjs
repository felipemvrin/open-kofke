const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.')
  process.exit(1)
}

const restaurantUrl = new URL('/rest/v1/restaurants?select=id&limit=1', url)
const response = await fetch(restaurantUrl, { headers: { apikey: key } })
if (!response.ok) throw new Error(`Anonymous restaurant read failed: ${response.status} ${await response.text()}`)

const forbiddenResponse = await fetch(new URL('/rest/v1/restaurants', url), {
  method: 'POST',
  headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
  body: JSON.stringify({ organization_id: '00000000-0000-0000-0000-000000000000', name: 'Unauthorized', slug: 'unauthorized' }),
})
if (![401, 403].includes(forbiddenResponse.status)) {
  throw new Error(`Anonymous insert was not rejected: ${forbiddenResponse.status}`)
}

console.log('Production Supabase smoke test passed: API reachable, public RLS read works, anonymous writes are rejected.')
