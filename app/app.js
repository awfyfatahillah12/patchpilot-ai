const samples={
express:`diff --git a/routes/admin.js b/routes/admin.js
+app.get('/admin/users', async (req, res) => {
+  const role = req.query.role;
+  const users = await db.query("SELECT * FROM users WHERE role = '" + role + "'");
+  res.json(users);
+});
+
+app.post('/admin/reset-password', async (req, res) => {
+  const { userId } = req.body;
+  await db.query('UPDATE users SET password = "changeme" WHERE id = ' + userId);
+  res.send('ok');
+});`,
python:`diff --git a/app/search.py b/app/search.py
+def search_users(conn, q):
+    sql = "select id,email,name from users where email like '%" + q + "%'"
+    return conn.execute(sql).fetchall()
+
+def export_report(path):
+    import os
+    os.system('cat ' + path)
+    return True
+
+API_KEY = "sk-live-123456789"`,
react:`diff --git a/src/BillingForm.jsx b/src/BillingForm.jsx
+export function BillingForm({ user }) {
+  const amount = parseInt(document.querySelector('#amount').value)
+  fetch('/api/charge', { method: 'POST', body: JSON.stringify({ amount, userId: user.id }) })
+  return <button>Pay now</button>
+}
+
+// TODO add tests later`
};
const rules=[
{cat:'security',sev:'high',re:/SELECT .*\+|UPDATE .*\+|like.*\+|query\([^`]*\+/i,title:'Possible SQL injection',fix:'Use parameterized queries / prepared statements instead of string concatenation.'},
{cat:'security',sev:'high',re:/app\.(get|post|put|delete)\(['"]\/admin/i,title:'Admin route without visible auth guard',fix:'Add authentication and authorization middleware before handler execution.'},
{cat:'security',sev:'high',re:/(API_KEY|SECRET|TOKEN|PASSWORD)\s*=\s*['"][^'"]{8,}/i,title:'Hardcoded secret detected',fix:'Move secrets to environment variables and rotate exposed credentials.'},
{cat:'security',sev:'high',re:/os\.system|exec\(|child_process/i,title:'Dangerous shell execution',fix:'Avoid shell interpolation; use safe APIs or argument arrays with validation.'},
{cat:'bug',sev:'medium',re:/parseInt\(/i,title:'parseInt without explicit validation',fix:'Validate numeric input and specify radix; reject NaN and invalid ranges.'},
{cat:'bug',sev:'medium',re:/fetch\(/i,title:'Network request lacks error handling',fix:'Wrap request with try/catch, check response.ok, and handle user-visible failure states.'},
{cat:'testing',sev:'medium',re:/TODO add tests|test later|no tests/i,title:'Missing tests acknowledged in diff',fix:'Add unit/integration tests covering new behavior and failure cases.'},
{cat:'maintainability',sev:'low',re:/document\.querySelector/i,title:'Direct DOM access in component logic',fix:'Use controlled component state instead of querying DOM directly.'}
];
function analyze(diff){
 const lines=diff.split('\n');let file='unknown';const findings=[];
 lines.forEach((line,i)=>{if(line.startsWith('diff --git')){const m=line.match(/ b\/(\S+)/);if(m)file=m[1]} if(!line.startsWith('+')||line.startsWith('+++'))return; for(const r of rules){if(r.re.test(line)){findings.push({file,line:i+1,code:line.slice(1),...r})}}});
 if(diff.trim()&&!findings.some(f=>f.cat==='testing')) findings.push({file:'review',line:0,cat:'testing',sev:'low',title:'Add validation tests for changed behavior',fix:'Include tests for success, failure, and edge cases touched by this diff.',code:''});
 return findings;
}
function md(findings){
 const high=findings.filter(f=>f.sev==='high').length, med=findings.filter(f=>f.sev==='medium').length, low=findings.filter(f=>f.sev==='low').length;
 let out=`# PatchPilot AI Review\n\nRisk summary: **${high?'HIGH':med?'MEDIUM':'LOW'}**\n\n- High: ${high}\n- Medium: ${med}\n- Low: ${low}\n\n## Findings\n`;
 findings.forEach((f,n)=>{out+=`\n### ${n+1}. ${f.title}\n\n- File: \`${f.file}\`\n- Line: ${f.line||'n/a'}\n- Severity: **${f.sev.toUpperCase()}**\n- Category: ${f.cat}\n\n**Evidence**\n\n\`\`\`\n${f.code||'context-level finding'}\n\`\`\`\n\n**Suggested fix**\n\n${f.fix}\n`;});
 out+='\n## Test recommendations\n\n- Add regression tests for every security or bug-risk finding.\n- Add negative-path tests for invalid input and failed network/database operations.\n- Run linting, unit tests, and integration tests before merge.\n';return out;
}
async function render(){const diff=document.getElementById('diffInput').value;const box=document.getElementById('scoreBox');const wrap=document.getElementById('findings');if(!diff.trim()){box.textContent='Waiting for diff';wrap.innerHTML='';document.getElementById('markdownReport').textContent='Run the analyzer to generate a GitHub-ready PR review.';return}box.textContent='Analyzing via /api/analyze...';let findings,report,source='backend';try{const r=await fetch('/patchpilot-ai/api/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({diff})});if(!r.ok)throw new Error('HTTP '+r.status);const data=await r.json();findings=data.findings||[];report=data.markdown||md(findings);source=data.ai_used?'backend + AI reasoning':'backend rules';}catch(e){findings=analyze(diff);report=md(findings);source='local fallback';}document.getElementById('markdownReport').textContent=report;const risk=findings.some(f=>f.sev==='high')?'HIGH':findings.some(f=>f.sev==='medium')?'MEDIUM':'LOW';box.textContent=`${risk} risk · ${findings.length} findings · ${source}`;wrap.innerHTML=findings.map(f=>`<div class="finding ${f.sev}"><div class="meta"><span class="badge ${f.sev}">${f.sev.toUpperCase()}</span><span class="badge">${f.cat}</span><span class="badge">${f.file}:${f.line||'n/a'}</span></div><b>${f.title}</b><p>${f.fix}</p><pre>${f.code||'context-level finding'}</pre></div>`).join('')}
async function fetchPrAndReview(){const url=document.getElementById('prUrl').value.trim();const box=document.getElementById('scoreBox');if(!url){box.textContent='Paste a GitHub PR URL first';return}box.textContent='Fetching GitHub diff...';try{const r=await fetch('/patchpilot-ai/api/fetch-diff',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});const data=await r.json();if(!data.ok)throw new Error(data.error||'fetch failed');document.getElementById('diffInput').value=data.diff;box.textContent='Diff fetched. Running review...';await render();}catch(e){box.textContent='GitHub diff fetch failed: '+e.message}}
document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{document.getElementById('diffInput').value=samples[b.dataset.sample];render()});document.getElementById('demoBtn').onclick=()=>{document.getElementById('diffInput').value=samples.express;render();document.getElementById('demo').scrollIntoView({behavior:'smooth'})};document.getElementById('fetchPrBtn').onclick=fetchPrAndReview;document.getElementById('analyzeBtn').onclick=render;document.getElementById('downloadBtn').onclick=()=>{const blob=new Blob([document.getElementById('markdownReport').textContent],{type:'text/markdown'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='patchpilot-review.md';a.click()};document.getElementById('diffInput').value=samples.express;render();