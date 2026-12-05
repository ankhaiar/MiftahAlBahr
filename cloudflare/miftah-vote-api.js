// Miftah Vote API - Cloudflare Worker
// Bind D1 as DB. Configure TURNSTILE_SECRET, ACCESS_TEAM_DOMAIN,
// ACCESS_AUD and ADMIN_EMAIL as Worker secrets/variables.
// Public writes remain disabled unless TURNSTILE_SECRET is set.
// Admin routes require a valid Cloudflare Access JWT.
const ORIGIN = "https://ankhaiar.github.io";
const JSON_HEADERS = {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"};
const encode = x => new TextEncoder().encode(x);
const decodeB64Url = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
function respond(body,status=200,origin=""){const h=new Headers(JSON_HEADERS);if(origin===ORIGIN){h.set("access-control-allow-origin",ORIGIN);h.set("vary","Origin");h.set("access-control-allow-headers","content-type");h.set("access-control-allow-methods","GET, POST, OPTIONS")}return new Response(JSON.stringify(body),{status,headers:h})}
async function verifyAdmin(request,env){
 const jwt=request.headers.get("Cf-Access-Jwt-Assertion");
 if(!jwt||!env.ACCESS_TEAM_DOMAIN||!env.ACCESS_AUD||!env.ADMIN_EMAIL)return false;
 try{
  const [a,b,c]=jwt.split(".");if(!a||!b||!c)return false;
  const header=JSON.parse(new TextDecoder().decode(decodeB64Url(a)));
  const payload=JSON.parse(new TextDecoder().decode(decodeB64Url(b)));
  const domain=env.ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//,"").replace(/\/$/,"");
  const issuer="https://"+domain;
  const now=Math.floor(Date.now()/1000);
  if(header.alg!=="RS256"||!header.kid||payload.iss!==issuer||!Array.isArray(payload.aud)||!payload.aud.includes(env.ACCESS_AUD)||!Number.isFinite(payload.exp)||payload.exp<=now||!Number.isFinite(payload.iat)||payload.iat>now+60||String(payload.email||"").toLowerCase()!==String(env.ADMIN_EMAIL).toLowerCase())return false;
  const response=await fetch(issuer+"/cdn-cgi/access/certs");
  if(!response.ok)return false;
  const jwks=await response.json();const jwk=jwks.keys?.find(k=>k.kid===header.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256"));if(!jwk)return false;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decodeB64Url(c),encode(a+"."+b));
 }catch{return false}
}
async function verifyTurnstile(token,env,request){
 if(!env.TURNSTILE_SECRET||!token||typeof token!=="string"||token.length>2048)return false;
 const form=new FormData();form.set("secret",env.TURNSTILE_SECRET);form.set("response",token);
 const ip=request.headers.get("CF-Connecting-IP");if(ip)form.set("remoteip",ip);
 const r=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:form});
 if(!r.ok)return false;
 const result=await r.json();
 return result.success===true&&result.hostname==="ankhaiar.github.io";
}
export default {async fetch(request,env){
 const url=new URL(request.url);const origin=request.headers.get("Origin")||"";
 if(request.method==="OPTIONS")return origin===ORIGIN?new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"content-type","Vary":"Origin"}}):respond({error:"Forbidden"},403);
 if(!env.DB)return respond({error:"D1 binding DB missing"},503,origin);
 try{
  if(url.pathname==="/health"&&request.method==="GET"){await env.DB.prepare("SELECT 1 AS connected").first();return respond({status:"ok",database:"connected"},200,origin)}
  if(url.pathname==="/api/commissions"&&request.method==="GET"){const x=await env.DB.prepare("SELECT id,label_fr,label_en,label_ar,seats FROM commissions ORDER BY id").all();return respond({commissions:x.results},200,origin)}
  if(url.pathname==="/api/results"&&request.method==="GET"){
   const [ballots,choices,candidates]=await Promise.all([
    env.DB.prepare("SELECT commission_id,COUNT(*) AS total FROM ballots GROUP BY commission_id").all(),
    env.DB.prepare("SELECT b.commission_id,bc.candidate_id,COUNT(*) AS votes FROM ballot_choices bc JOIN ballots b ON b.id=bc.ballot_id GROUP BY b.commission_id,bc.candidate_id").all(),
    env.DB.prepare("SELECT id,commission_id,display_name FROM candidates WHERE status='approved' ORDER BY created_at ASC").all()
   ]);
   const totals=new Map(ballots.results.map(r=>[r.commission_id,Number(r.total)]));
   const counts=new Map(choices.results.map(r=>[r.commission_id+":"+r.candidate_id,Number(r.votes)]));
   const results=["legal","fence","quality"].map(id=>({
    commission_id:id,ballots:totals.get(id)||0,
    candidates:candidates.results.filter(c=>c.commission_id===id).map(c=>({
     id:c.id,name:c.display_name,votes:counts.get(id+":"+c.id)||0
    })).sort((a,b)=>b.votes-a.votes||a.name.localeCompare(b.name))
   }));
   return respond({results,updated_at:new Date().toISOString()},200,origin);
  }
  if(url.pathname==="/api/candidates"&&request.method==="GET"){const x=await env.DB.prepare("SELECT id,commission_id,display_name FROM candidates WHERE status='approved' ORDER BY created_at ASC").all();return respond({candidates:x.results},200,origin)}
  if(url.pathname==="/api/applications"&&request.method==="POST"){
   if(origin!==ORIGIN)return respond({error:"Forbidden origin"},403,origin);
   if(!env.TURNSTILE_SECRET)return respond({error:"Applications not enabled"},503,origin);
   if(Number(request.headers.get("content-length")||0)>12000)return respond({error:"Payload too large"},413,origin);
   let body;try{body=await request.json()}catch{return respond({error:"Invalid JSON"},400,origin)}
   const name=String(body.full_name||"").trim(),building=String(body.building||"").trim(),apartment=String(body.apartment||"").trim(),motivation=String(body.motivation||"").trim(),commission=String(body.commission_id||"");
   if(name.length<3||name.length>120||building.length<1||building.length>70||apartment.length>40||motivation.length>500||!["legal","fence","quality"].includes(commission))return respond({error:"Invalid fields"},400,origin);
   if(!(await verifyTurnstile(body.turnstile_token,env,request)))return respond({error:"Verification failed"},403,origin);
   const id=crypto.randomUUID();
   await env.DB.prepare("INSERT INTO candidates(id,commission_id,full_name,display_name,building,apartment,motivation,source,status) VALUES(?,?,?,?,?,?,?,'volunteer','pending')").bind(id,commission,name,name,building,apartment,motivation).run();
   return respond({status:"pending",message:"Application received for review"},201,origin);
  }
  if(url.pathname.startsWith("/api/admin/")){
   if(!(await verifyAdmin(request,env)))return respond({error:"Unauthorized"},401,origin);
   if(url.pathname==="/api/admin/applications"&&request.method==="GET"){const x=await env.DB.prepare("SELECT id,commission_id,full_name,building,apartment,motivation,source,status,created_at FROM candidates ORDER BY created_at DESC LIMIT 500").all();return respond({applications:x.results},200,origin)}
   const match=url.pathname.match(/^\/api\/admin\/applications\/([0-9a-f-]{36})\/(approve|reject)$/);
   if(match&&request.method==="POST"){
    if(origin!==ORIGIN)return respond({error:"Forbidden origin"},403,origin);
    const status=match[2]==="approve"?"approved":"rejected";
    const result=await env.DB.prepare("UPDATE candidates SET status=?,reviewed_at=CURRENT_TIMESTAMP,reviewed_by=? WHERE id=? AND status='pending'").bind(status,env.ADMIN_EMAIL,match[1]).run();
    if(!result.meta?.changes)return respond({error:"Pending application not found"},404,origin);
    await env.DB.prepare("INSERT INTO audit_logs(actor_id,action,target_type,target_id) VALUES(?,?,?,?)").bind(env.ADMIN_EMAIL,status,"candidate",match[1]).run();
    return respond({status},200,origin);
   }
  }
  return respond({error:"Not found"},404,origin);
 }catch(error){console.error("Miftah API error:",error);return respond({error:"Server error"},500,origin)}
}};
