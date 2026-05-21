const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 5066);
const AI_PROVIDER = process.env.AI_PROVIDER || 'rules';
const AI_BASE_URL = process.env.AI_BASE_URL || '';
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'mimo-reasoning';

const rules = [
  {cat:'security',sev:'high',re:/SELECT .*\+|UPDATE .*\+|like.*\+|query\([^`]*\+/i,title:'Possible SQL injection',fix:'Use parameterized queries / prepared statements instead of string concatenation.'},
  {cat:'security',sev:'high',re:/app\.(get|post|put|delete)\(['"]\/admin/i,title:'Admin route without visible auth guard',fix:'Add authentication and authorization middleware before handler execution.'},
  {cat:'security',sev:'high',re:/(API_KEY|SECRET|TOKEN|PASSWORD)\s*=\s*['"][^'"]{8,}/i,title:'Hardcoded secret detected',fix:'Move secrets to environment variables and rotate exposed credentials.'},
  {cat:'security',sev:'high',re:/os\.system|exec\(|child_process/i,title:'Dangerous shell execution',fix:'Avoid shell interpolation; use safe APIs or argument arrays with validation.'},
  {cat:'bug',sev:'medium',re:/parseInt\(/i,title:'parseInt without explicit validation',fix:'Validate numeric input and specify radix; reject NaN and invalid ranges.'},
  {cat:'bug',sev:'medium',re:/fetch\(/i,title:'Network request lacks error handling',fix:'Wrap request with try/catch, check response.ok, and handle user-visible failure states.'},
  {cat:'testing',sev:'medium',re:/TODO add tests|test later|no tests/i,title:'Missing tests acknowledged in diff',fix:'Add unit/integration tests covering new behavior and failure cases.'},
  {cat:'maintainability',sev:'low',re:/document\.querySelector/i,title:'Direct DOM access in component logic',fix:'Use controlled component state instead of querying DOM directly.'}
];
function sanitize(s){return String(s||'').replace(/sk-[A-Za-z0-9_-]{6,}/g,'sk-***').replace(/(api[_-]?key\s*=\s*["']?)[^"'\s]+/ig,'$1***')}
function analyzeRules(diff){
  const lines=diff.split('\n'); let file='unknown'; const findings=[];
  lines.forEach((line,i)=>{
    if(line.startsWith('diff --git')){const m=line.match(/ b\/(\S+)/); if(m) file=m[1]}
    if(!line.startsWith('+') || line.startsWith('+++')) return;
    for(const r of rules){ if(r.re.test(line)) findings.push({file,line:i+1,code:sanitize(line.slice(1)),...r}) }
  });
  if(diff.trim() && !findings.some(f=>f.cat==='testing')) findings.push({file:'review',line:0,cat:'testing',sev:'low',title:'Add validation tests for changed behavior',fix:'Include tests for success, failure, and edge cases touched by this diff.',code:'context-level finding'});
  return findings;
}
function makeMarkdown(findings, aiSummary){
  const high=findings.filter(f=>f.sev==='high').length, med=findings.filter(f=>f.sev==='medium').length, low=findings.filter(f=>f.sev==='low').length;
  let out = `# PatchPilot AI Review\n\nRisk summary: **${high?'HIGH':med?'MEDIUM':'LOW'}**\n\n- High: ${high}\n- Medium: ${med}\n- Low: ${low}\n`;
  if(aiSummary) out += `\n## AI reasoning summary\n\n${aiSummary}\n`;
  out += `\n## Findings\n`;
  findings.forEach((f,n)=>{out += `\n### ${n+1}. ${f.title}\n\n- File: \`${f.file}\`\n- Line: ${f.line||'n/a'}\n- Severity: **${f.sev.toUpperCase()}**\n- Category: ${f.cat}\n\n**Evidence**\n\n\`\`\`\n${f.code}\n\`\`\`\n\n**Suggested fix**\n\n${f.fix}\n`;});
  out += '\n## Test recommendations\n\n- Add regression tests for every security or bug-risk finding.\n- Add negative-path tests for invalid input and failed network/database operations.\n- Run linting, unit tests, and integration tests before merge.\n';
  return out;
}
async function askAI(diff, findings){
  if(!AI_BASE_URL || !AI_API_KEY || AI_PROVIDER === 'rules') return null;
  const prompt = `Review this diff using the preliminary findings. Return a concise senior-engineer summary with top risks and patch strategy.\n\nFINDINGS:\n${JSON.stringify(findings,null,2)}\n\nDIFF:\n${diff.slice(0,12000)}`;
  const resp = await fetch(`${AI_BASE_URL.replace(/\/$/,'')}/chat/completions`, {method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${AI_API_KEY}`},body:JSON.stringify({model:AI_MODEL,messages:[{role:'system',content:'You are PatchPilot AI, a senior code review agent.'},{role:'user',content:prompt}],temperature:0.2})});
  if(!resp.ok) throw new Error(`AI provider HTTP ${resp.status}`);
  const data = await resp.json();
  return data.choices?.[0]?.message?.content || null;
}
function json(res, code, data){res.writeHead(code, {'content-type':'application/json','access-control-allow-origin':'*'}); res.end(JSON.stringify(data,null,2));}
function normalizeGithubDiffUrl(input){
  const u = new URL(String(input||''));
  if(!['github.com','www.github.com'].includes(u.hostname)) throw new Error('Only github.com URLs are supported');
  let pathname = u.pathname;
  if(pathname.includes('/pull/') && !pathname.endsWith('.diff')) pathname += '.diff';
  if(!pathname.endsWith('.diff') && !pathname.endsWith('.patch')) throw new Error('Use a GitHub PR URL, .diff URL, or .patch URL');
  return `https://github.com${pathname}`;
}
async function fetchGithubDiff(input){
  const url = normalizeGithubDiffUrl(input);
  const resp = await fetch(url, {headers:{'user-agent':'PatchPilotAI/1.1'}});
  if(!resp.ok) throw new Error(`GitHub HTTP ${resp.status}`);
  const text = await resp.text();
  if(text.length > 250000) throw new Error('Diff too large for demo limit');
  return {url, diff:text};
}
function serveStatic(req,res){
  const root = path.join(__dirname,'..','app');
  const urlPath = decodeURIComponent(new URL(req.url,'http://x').pathname.replace(/^\/patchpilot-ai\/?/,'')) || 'index.html';
  const file = path.normalize(path.join(root,urlPath));
  if(!file.startsWith(root)) return json(res,403,{error:'forbidden'});
  fs.readFile(file,(err,buf)=>{ if(err) return json(res,404,{error:'not found'}); const ext=path.extname(file); const type=ext==='.html'?'text/html':ext==='.css'?'text/css':ext==='.js'?'application/javascript':'text/plain'; res.writeHead(200,{'content-type':type}); res.end(buf); });
}
const server=http.createServer(async (req,res)=>{
  if(req.method==='OPTIONS'){res.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type'});return res.end()}
  if(req.url.startsWith('/api/health')) return json(res,200,{ok:true,provider:AI_PROVIDER,ai_ready:!!(AI_BASE_URL&&AI_API_KEY),model:AI_MODEL});
  if(req.method==='POST' && req.url.startsWith('/api/fetch-diff')){
    let body=''; req.on('data',c=>body+=c); req.on('end',async()=>{ try{ const payload=JSON.parse(body||'{}'); const out=await fetchGithubDiff(payload.url); json(res,200,{ok:true,...out}); } catch(e){ json(res,400,{ok:false,error:e.message}) } }); return;
  }
  if(req.method==='POST' && req.url.startsWith('/api/analyze')){
    let body=''; req.on('data',c=>body+=c); req.on('end',async()=>{ try{ const payload=JSON.parse(body||'{}'); let diff=String(payload.diff||''); let source_url=null; if(!diff && payload.url){ const fetched=await fetchGithubDiff(payload.url); diff=fetched.diff; source_url=fetched.url; } const findings=analyzeRules(diff); let aiSummary=null, aiError=null; try{aiSummary=await askAI(diff, findings)}catch(e){aiError=e.message} const markdown=makeMarkdown(findings, aiSummary); json(res,200,{ok:true,provider:AI_PROVIDER,ai_used:!!aiSummary,ai_error:aiError,source_url,findings,markdown}); } catch(e){ json(res,400,{ok:false,error:e.message}) } }); return;
  }
  serveStatic(req,res);
});
server.listen(PORT,()=>console.log(`PatchPilot API listening on ${PORT}`));
