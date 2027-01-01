const {test}=require('node:test');const assert=require('node:assert/strict');
const base=process.env.TEST_BASE_URL||'http://localhost:3000';
test('private API rejects unauthenticated request',async()=>{const r=await fetch(base+'/api/store');assert.equal(r.status,401);});
test('cross-origin write rejected',async()=>{const r=await fetch(base+'/api/store',{method:'PUT',headers:{origin:'https://example.invalid','content-type':'application/json'},body:'{}'});assert.equal(r.status,403);});
test('unpublished/nonexistent store not public',async()=>{const r=await fetch(base+'/api/public/not-a-real-store-9ab7');assert.equal(r.status,404);});
test('health endpoint verifies database',async()=>{const r=await fetch(base+'/api/health');assert.equal(r.status,200);});
test('admin page presents login but protects admin data',async()=>{const [page,api]=await Promise.all([fetch(base+'/admin-ar'),fetch(base+'/api/admin?section=overview')]);const html=await page.text();assert.equal(page.status,200);assert.ok(html.includes('Admin console'));assert.ok(html.includes('Sign in to admin'));assert.equal(api.status,401);});
