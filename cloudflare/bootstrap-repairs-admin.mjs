import {webcrypto} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const ask=async(prompt)=>{const rl=createInterface({input:stdin,output:stdout});try{return (await rl.question(prompt)).trim()}finally{rl.close()}};
const secret=prompt=>new Promise((resolve,reject)=>{
  if(!stdin.isTTY||typeof stdin.setRawMode!=='function')return reject(new Error('Lancez ce script dans un terminal interactif afin de masquer le mot de passe.'));
  stdout.write(prompt);stdin.setRawMode(true);stdin.resume();let value='';
  const done=(err)=>{stdin.off('data',onData);stdin.setRawMode(false);stdout.write('\n');err?reject(err):resolve(value)};
  const onData=chunk=>{for(const byte of chunk){if(byte===3)return done(new Error('Interrompu.'));if(byte===10||byte===13)return done();if(byte===8||byte===127){value=[...value].slice(0,-1).join('');continue}if(byte>=32)value+=String.fromCharCode(byte)}};
  stdin.on('data',onData);
});
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
if(!account||!token){console.error('Les variables CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN sont nécessaires.');process.exit(1)}
const config=await readFile(new URL('../wrangler.toml',import.meta.url),'utf8');
const db=config.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
if(!db||db.includes('REPLACE')){console.error('database_id absent dans wrangler.toml.');process.exit(1)}
const username=(await ask('Identifiant admin (3 à 48 caractères): ')).toLowerCase();
const display=(await ask('Nom affiché: '));
const password=await secret('Mot de passe (12 caractères minimum, saisie masquée): ');
if(!/^[a-z0-9._-]{3,48}$/.test(username)||!display||password.length<12){console.error('Valeurs invalides.');process.exit(1)}
const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
let passwordBytes=new TextEncoder().encode(password);
const saltBytes=Uint8Array.from(salt.match(/.{2}/g),x=>parseInt(x,16));
for(let round=0;round<6;round++){
  const roundKey=await webcrypto.subtle.importKey('raw',passwordBytes,'PBKDF2',false,['deriveBits']);
  const roundSalt=new Uint8Array(saltBytes.length+1);roundSalt.set(saltBytes);roundSalt[saltBytes.length]=round;
  passwordBytes=new Uint8Array(await webcrypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:roundSalt,iterations:100000},roundKey,256));
}
const digest=hex(passwordBytes);
const base=`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/d1/database/${encodeURIComponent(db)}/query`;
async function query(sql,params=[]){const dir=await mkdtemp(join(tmpdir(),'miftah-admin-'));const file=join(dir,'request.json');try{await writeFile(file,JSON.stringify({sql,params}),{mode:0o600});const output=execFileSync('curl',['--config','-','--data-binary',`@${file}`],{input:`url = "${base}"\nrequest = "POST"\nheader = "Authorization: Bearer ${token}"\nheader = "Content-Type: application/json"\nsilent\nshow-error\nfail-with-body\n`,encoding:'utf8',maxBuffer:1024*1024});const d=JSON.parse(output);if(!d.success)throw new Error('La requête D1 a échoué. Vérifiez les droits D1 du jeton Cloudflare.');return d.result?.[0]}catch{throw new Error('La requête D1 a échoué. Vérifiez les droits D1 et la connexion réseau.')}finally{await rm(dir,{recursive:true,force:true})}}
const count=await query("SELECT COUNT(*) AS n FROM repair_staff WHERE role='admin'");
if(Number(count?.results?.[0]?.n)>0){console.error('Un compte admin existe déjà. Aucun changement effectué.');process.exit(1)}
await query("INSERT INTO repair_staff(id,username,display_name,role,password_salt,password_hash,enabled) VALUES(?,?,?,'admin',?,?,1)",[crypto.randomUUID(),username,display,salt,digest]);
console.log('Compte administrateur créé. Le mot de passe n’a pas été transmis ni enregistré en clair.');
