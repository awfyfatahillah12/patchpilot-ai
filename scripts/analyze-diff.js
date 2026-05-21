#!/usr/bin/env node
const fs=require('fs');
const p=process.argv[2];
if(!p){console.error('Usage: node scripts/analyze-diff.js <diff-file>');process.exit(1)}
const diff=fs.readFileSync(p,'utf8');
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
function analyze(diff){const lines=diff.split('\n');let file='unknown';const findings=[];lines.forEach((line,i)=>{if(line.startsWith('diff --git')){const m=line.match(/ b\/(\S+)/);if(m)file=m[1]} if(!line.startsWith('+')||line.startsWith('+++'))return; for(const r of rules){if(r.re.test(line))findings.push({file,line:i+1,code:line.slice(1),...r})}});return findings}
function md(findings){let out='# PatchPilot AI Review\n\n';out+=`Findings: ${findings.length}\n\n`;findings.forEach((f,i)=>{out+=`## ${i+1}. ${f.title}\n- File: ${f.file}\n- Line: ${f.line}\n- Severity: ${f.sev}\n- Category: ${f.cat}\n\nEvidence:\n\`\`\`\n${f.code}\n\`\`\`\n\nFix: ${f.fix}\n\n`});return out}
console.log(md(analyze(diff)));
