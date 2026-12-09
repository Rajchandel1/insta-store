const {test}=require('node:test');const assert=require('node:assert/strict');
const base=process.env.TEST_BASE_URL||'http://localhost:3000';
test('private API rejects unauthenticated request',async()=>{const r=await fetch(base+'/api/store');assert.equal(r.status,401);});
test('cross-origin write rejected',async()=>{const r=await fetch(base+'/api/store',{method:'PUT',headers:{origin:'https://example.invalid','content-type':'application/json'},body:'{}'});assert.equal(r.status,403);});
test('unpublished/nonexistent store not public',async()=>{const r=await fetch(base+'/api/public/not-a-real-store-9ab7');assert.equal(r.status,404);});
test('health endpoint verifies database',async()=>{const r=await fetch(base+'/api/health');assert.equal(r.status,200);});
test('admin inaccessible without login',async()=>{const r=await fetch(base+'/admin-ar');const html=await r.text();assert.ok(r.status===404||(r.status===200&&html.includes('NEXT_HTTP_ERROR_FALLBACK;404')));assert.ok(!html.includes('Recent stores'));assert.ok(!html.includes('Lum\u00e9 administration'));});
