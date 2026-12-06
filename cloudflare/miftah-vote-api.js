// Miftah Al Bahr candidate API. Configure DB, TURNSTILE_SECRET, ADMIN_API_KEY.
// ADMIN_API_KEY must be a long random secret (32+ bytes). Never put it in GitHub.
const ORIGIN="https://ankhaiar.github.io";
const HEAD={"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"};
function reply(data,status=200,origin=""){const h=new Headers(HEAD);if(origin===ORIGIN){h.set("access-control-allow-origin",ORIGIN);h.set("access-control-allow-methods","GET, POST, OPTIONS");h.set("access-control-allow-headers","content-type, authorization");h.set("vary","Origin")}return new Response(JSON.stringify(data),{status,headers:h})}
async function equalKey(candidate,expected){if(!candidate||!expected||candidate.length>512)return false;const enc=new TextEncoder();const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(candidate)),crypto.subtle.digest("SHA-256",enc.encode(expected))]);const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0}
async function adminAllowed(req,env){const auth=req.headers.get("authorization")||"";return auth.startsWith("Bearer ")&&await equalKey(auth.slice(7),env.ADMIN_API_KEY)}
async function captcha(token,env,req){if(!env.TURNSTILE_SECRET||typeof token!=="string"||token.length<10||token.length>2048)return false;const fd=new FormData();fd.set("secret",env.TURNSTILE_SECRET);fd.set("response",token);const ip=req.headers.get("CF-Connecting-IP");if(ip)fd.set("remoteip",ip);const res=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:fd});if(!res.ok)return false;const data=await res.json();return data.success===true&&data.hostname==="ankhaiar.github.io"}

const canonical=x=>String(x||"").normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase();
async function voterIdentity(env,building,apartment){
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.VOTE_ID_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const data=new TextEncoder().encode(JSON.stringify([canonical(building),canonical(apartment)]));
 const bytes=new Uint8Array(await crypto.subtle.sign("HMAC",key,data));
 return Array.from(bytes,x=>x.toString(16).padStart(2,"0")).join("");
}

export default {async fetch(req,env){
 const u=new URL(req.url),origin=req.headers.get("origin")||"";
 if(req.method==="OPTIONS")return origin===ORIGIN?new Response(null,{status:204,headers:{"access-control-allow-origin":ORIGIN,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"content-type, authorization","vary":"Origin"}}):reply({error:"Forbidden"},403);
 if(!env.DB)return reply({error:"Missing D1 binding"},503,origin);
 try{
 if(req.method==="GET"&&u.pathname==="/health"){await env.DB.prepare("SELECT 1").first();return reply({status:"ok",database:"connected"},200,origin)}
 if(req.method==="GET"&&u.pathname==="/api/election-status")return reply({voting_open:env.VOTING_ENABLED==="true",applications_open:env.VOTING_ENABLED!=="true"},200,origin);
 if(req.method==="GET"&&u.pathname==="/api/results"){
  const [bs,cs,ns]=await Promise.all([
   env.DB.prepare("SELECT commission_id,COUNT(*) AS total FROM ballots GROUP BY commission_id").all(),
   env.DB.prepare("SELECT b.commission_id,bc.candidate_id,COUNT(*) AS votes FROM ballot_choices bc JOIN ballots b ON b.id=bc.ballot_id GROUP BY b.commission_id,bc.candidate_id").all(),
   env.DB.prepare("SELECT id,commission_id,display_name,display_name_ar,building,apartment FROM candidates WHERE status='approved' ORDER BY created_at").all()
  ]);
  const totals=new Map(bs.results.map(x=>[x.commission_id,Number(x.total)])),votes=new Map(cs.results.map(x=>[x.commission_id+":"+x.candidate_id,Number(x.votes)]));
  return reply({results:["legal","fence","quality"].map(id=>({commission_id:id,ballots:totals.get(id)||0,candidates:ns.results.filter(c=>c.commission_id===id).map(c=>({id:c.id,name:c.display_name,name_ar:c.display_name_ar||null,building:c.building||"",apartment:c.apartment||"",votes:votes.get(id+":"+c.id)||0})).sort((a,b)=>b.votes-a.votes||a.name.localeCompare(b.name))})),provisional:true,updated_at:new Date().toISOString()},200,origin);
 }
 if(req.method==="GET"&&u.pathname==="/api/commissions"){const r=await env.DB.prepare("SELECT id,label_fr,label_en,label_ar,seats FROM commissions ORDER BY id").all();return reply({commissions:r.results},200,origin)}
 if(req.method==="GET"&&u.pathname==="/api/candidates"){const r=await env.DB.prepare("SELECT id,commission_id,display_name,display_name_ar,building,apartment FROM candidates WHERE status='approved' ORDER BY created_at").all();return reply({candidates:r.results},200,origin)}
 if(req.method==="POST"&&u.pathname==="/api/applications"){
  if(env.VOTING_ENABLED==="true")return reply({code:"APPLICATIONS_CLOSED",error:"Applications closed"},403,origin);
  if(origin!==ORIGIN)return reply({error:"Forbidden origin"},403,origin);
  if(!env.TURNSTILE_SECRET)return reply({error:"Submissions disabled"},503,origin);
  const size=Number(req.headers.get("content-length")||0);if(size>10000)return reply({error:"Too large"},413,origin);
  let b;try{b=await req.json()}catch{return reply({error:"Invalid JSON"},400,origin)}
  if(JSON.stringify(b).length>10000)return reply({error:"Too large"},413,origin);
  const name=String(b.full_name||"").trim(),building=String(b.building||"").trim(),apartment=String(b.apartment||"").trim(),motivation=String(b.motivation||"").trim(),committee=String(b.commission_id||"");
  if(name.length<3||name.length>120||building.length<1||building.length>80||apartment.length<1||apartment.length>40||motivation.length>500||!["legal","fence","quality"].includes(committee)||b.consent!==true)return reply({error:"Invalid fields"},400,origin);
  if(!(await captcha(b.turnstile_token,env,req)))return reply({error:"Verification failed"},403,origin);
  const normalized=name.normalize("NFKC").replace(/\s+/g," ").trim().toLocaleLowerCase();
  const normalizedBuilding=building.normalize("NFKC").trim().toLowerCase();
  const normalizedApartment=apartment.normalize("NFKC").trim().toLowerCase();
  const existing=await env.DB.prepare("SELECT id FROM candidates WHERE status IN ('pending','approved') AND lower(trim(building))=? AND lower(trim(apartment))=? LIMIT 1").bind(normalizedBuilding,normalizedApartment).first();
  if(existing)return reply({code:"ALREADY_REGISTERED",error:"This apartment is already registered."},409,origin);
  const id=crypto.randomUUID();
  let result;try{result=await env.DB.prepare("INSERT INTO candidates(id,commission_id,full_name,display_name,building,apartment,motivation,source,status) SELECT ?,?,?,?,?,?,?,'volunteer','approved' WHERE NOT EXISTS (SELECT 1 FROM candidates WHERE commission_id=? AND status IN ('pending','approved') AND lower(trim(full_name))=?)")
   .bind(id,committee,name,name,building,apartment,motivation,committee,normalized).run()}catch(error){if(String(error.message||'').includes('APARTMENT_ALREADY_REGISTERED'))return reply({code:'ALREADY_REGISTERED',error:'This apartment is already registered.'},409,origin);throw error}
  if(!result.meta?.changes)return reply({code:"ALREADY_REGISTERED",error:"This candidate is already registered in this committee."},409,origin);
  return reply({status:"approved",message:"Candidate registered and published"},201,origin)
 }

 if(req.method==="POST"&&u.pathname==="/api/vote"){
  if(origin!==ORIGIN)return reply({error:"Forbidden origin"},403,origin);
  if(env.VOTING_ENABLED!=="true"||!env.VOTE_ID_SECRET||!env.TURNSTILE_SECRET)return reply({code:"VOTING_CLOSED",error:"Voting is not open"},503,origin);
  if(Number(req.headers.get("content-length")||0)>10000)return reply({error:"Payload too large"},413,origin);
  let b;try{b=await req.json()}catch{return reply({error:"Invalid JSON"},400,origin)}
  if(JSON.stringify(b).length>10000)return reply({error:"Payload too large"},413,origin);
  const name=String(b.full_name||"").trim(),building=String(b.building||"").trim(),apartment=String(b.apartment||"").trim();
  if(name.length<3||name.length>120||building.length<1||building.length>80||apartment.length<1||apartment.length>40)return reply({error:"Invalid voter details"},400,origin);
  if(!b.choices||typeof b.choices!=="object"||Array.isArray(b.choices))return reply({error:"Invalid ballot"},400,origin);
  const selected=Object.entries(b.choices).filter(([_,ids])=>Array.isArray(ids)&&ids.length>0);
  if(!selected.length||selected.length>3||Object.keys(b.choices).some(k=>!["legal","fence","quality"].includes(k)))return reply({error:"Select at least one committee"},400,origin);
  if(selected.some(([_,ids])=>ids.length>4||new Set(ids).size!==ids.length||ids.some(x=>typeof x!=="string"||x.length>100)))return reply({error:"Up to four different candidates per committee"},400,origin);
  if(b.named_vote_consent!==true)return reply({error:"You must accept that the administrator can see your identity and candidate choices."},400,origin);
  if(!(await captcha(b.turnstile_token,env,req)))return reply({error:"Verification failed"},403,origin);
  const voterId=await voterIdentity(env,building,apartment);
  const existing=await env.DB.prepare("SELECT commission_id FROM ballots WHERE voter_id=?").bind(voterId).all();
  const already=new Set(existing.results.map(x=>x.commission_id));
  if(selected.some(([id])=>already.has(id)))return reply({code:"ALREADY_VOTED",error:"This building and apartment have already voted in a selected committee."},409,origin);
  const ids=selected.flatMap(([_,arr])=>arr);
  const valid=await env.DB.prepare("SELECT id,commission_id FROM candidates WHERE status='approved'").all();
  const allowed=new Map(valid.results.map(c=>[c.id,c.commission_id]));
  if(selected.some(([committee,arr])=>arr.some(id=>allowed.get(id)!==committee)))return reply({error:"Candidate selection is no longer valid"},409,origin);
  const statements=[];
  statements.push(env.DB.prepare("INSERT OR IGNORE INTO voters(id,owner_reference_hash,eligibility_status) VALUES(?,?,'pending')").bind(voterId,voterId));
  statements.push(env.DB.prepare("INSERT OR IGNORE INTO voter_identity(voter_id,full_name,building,apartment) VALUES(?,?,?,?)").bind(voterId,name,building,apartment));
  for(const [committee,arr] of selected){
   const ballotId=crypto.randomUUID();
   statements.push(env.DB.prepare("INSERT INTO ballots(id,voter_id,commission_id) VALUES(?,?,?)").bind(ballotId,voterId,committee));
   for(const candidateId of arr)statements.push(env.DB.prepare("INSERT INTO ballot_choices(ballot_id,candidate_id) VALUES(?,?)").bind(ballotId,candidateId));
  }
  try{await env.DB.batch(statements)}catch(e){
   if(String(e.message||"").includes("UNIQUE"))return reply({code:"ALREADY_VOTED",error:"This building and apartment have already voted in a selected committee."},409,origin);
   throw e;
  }
  return reply({status:"recorded_unverified",message:"Ballot recorded provisionally; voter identity has not been verified"},201,origin);
 }
 if(u.pathname.startsWith("/api/admin/")){
  if(origin&&origin!==ORIGIN)return reply({error:"Forbidden origin"},403,origin);
  if(!env.ADMIN_API_KEY||!(await adminAllowed(req,env)))return reply({error:"Unauthorized"},401,origin);
  if(req.method==="GET"&&u.pathname==="/api/admin/applications"){const r=await env.DB.prepare("SELECT id,commission_id,full_name,building,apartment,motivation,source,status,created_at FROM candidates ORDER BY created_at DESC LIMIT 500").all();return reply({applications:r.results},200,origin)}
  const m=u.pathname.match(/^\/api\/admin\/applications\/([0-9a-f-]{36})\/(approve|reject)$/);
  if(m&&req.method==="POST"){const state=m[2]==="approve"?"approved":"rejected";const result=await env.DB.prepare("UPDATE candidates SET status=?,reviewed_at=CURRENT_TIMESTAMP,reviewed_by='admin' WHERE id=? AND status='pending'").bind(state,m[1]).run();if(!result.meta?.changes)return reply({error:"Pending application not found"},404,origin);await env.DB.prepare("INSERT INTO audit_logs(actor_id,action,target_type,target_id) VALUES('admin',?,'candidate',?)").bind(state,m[1]).run();return reply({status:state},200,origin)}
 }
 return reply({error:"Not found"},404,origin);
 }catch(err){console.error("Miftah API error",err);return reply({error:"Server error"},500,origin)}
}};