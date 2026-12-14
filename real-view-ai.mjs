import {X509Certificate, verify} from 'node:crypto';

const project = 'locklug-studio';
const model = 'gpt-image-2.6-sunburst';
const monthCap = 20_000_000;
const hold = 500_000;
const weeklyLimit = 5;
const sourceSizeLimit = 2 * 1024 * 1024;
const certificateURL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const prompt = 'Retouch this exact bicycle into a premium photorealistic studio product photograph. Preserve frame geometry, the position and angle of every tube and junction, distinctive staggered seatstay mounts and bridge when present, wheel proportions, colors, decals, all components, and camera composition. Change only lighting, realistic surface textures, shadows and backdrop. Use a charcoal cyclorama with a gentle spotlight behind the bicycle, dark tires, and clean brushed-metal highlights. Treat the source as exact geometry. No extra tubes, accessories, typography or unrelated objects. Show the entire bicycle without cropping.';

class AIError extends Error {
  constructor(status,message){
    super(message);
    this.status=status;
  }
}

export function periodKeys(date){
  const month=date.toISOString().slice(0,7);
  const monday=new Date(date);
  monday.setUTCHours(0,0,0,0);
  monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));
  return {month,week:monday.toISOString().slice(0,10)};
}

export function openRealViewLedger(db){
  db.exec(`
    CREATE TABLE IF NOT EXISTS real_view_ai (
      id INTEGER PRIMARY KEY, uid TEXT NOT NULL, week TEXT NOT NULL,
      month TEXT NOT NULL, cost INTEGER NOT NULL, state TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS real_view_ai_month ON real_view_ai(month);
    CREATE INDEX IF NOT EXISTS real_view_ai_week ON real_view_ai(uid,week);
  `);
  const monthTotal=db.prepare('SELECT COALESCE(SUM(cost),0) AS total FROM real_view_ai WHERE month=?');
  const userTotal=db.prepare("SELECT COUNT(*) AS total FROM real_view_ai WHERE uid=? AND week=? AND state!='rejected'");
  const insert=db.prepare("INSERT INTO real_view_ai(uid,week,month,cost,state) VALUES(?,?,?,?,'pending')");
  const update=db.prepare("UPDATE real_view_ai SET cost=?,state=? WHERE id=? AND state='pending'");
  const pause=db.prepare("INSERT INTO real_view_ai(uid,week,month,cost,state) VALUES('', '', ?, ?, 'paused')");
  return {
    status(uid,date=new Date()){
      const {month,week}=periodKeys(date);
      return {limit:weeklyLimit,remaining:Math.max(0,weeklyLimit-userTotal.get(uid,week).total),
        paused:monthTotal.get(month).total+hold>monthCap};
    },
    reserve(uid,date=new Date()){
      const {month,week}=periodKeys(date);
      db.exec('BEGIN IMMEDIATE');
      try{
        const total=monthTotal.get(month).total;
        if(total+hold>monthCap)throw new AIError(429,'Real View AI is paused for this month. Local Real View is free.');
        const used=userTotal.get(uid,week).total;
        if(used>=weeklyLimit)throw new AIError(429,'You’ve used your five Real View AI renders this week. Your allowance resets Monday at 00:00 UTC.');
        const {lastInsertRowid:id}=insert.run(uid,week,month,hold);
        db.exec('COMMIT');
        return {id,month,remaining:weeklyLimit-used-1};
      }catch(error){
        db.exec('ROLLBACK');
        throw error;
      }
    },
    settle(ticket,cost){
      if(cost===null)return;
      db.exec('BEGIN IMMEDIATE');
      try{
        update.run(cost,cost===0?'rejected':'complete',ticket.id);
        if(cost>hold)pause.run(ticket.month,monthCap);
        db.exec('COMMIT');
      }catch(error){
        db.exec('ROLLBACK');
        throw error;
      }
    }
  };
}

let certificates={},expiresAt=0,certRequest;
async function googleCertificates(){
  if(Date.now()<expiresAt)return certificates;
  certRequest??=(async()=>{
    const response=await fetch(certificateURL,{signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new AIError(503,'Could not verify your account right now.');
    certificates=await response.json();
    const seconds=Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]??300);
    expiresAt=Date.now()+seconds*1000;
    return certificates;
  })().finally(()=>{certRequest=undefined;});
  return certRequest;
}
async function verifiedUID(authorization){
  const failure=()=>new AIError(401,'Sign in with a verified LOCKLUG account to use Real View AI.');
  const token=authorization?.startsWith('Bearer ')?authorization.slice(7):'';
  if(!token||token.length>8192)throw failure();
  const parts=token.split('.');
  if(parts.length!==3||parts.some(part=>!/^[A-Za-z0-9_-]+$/.test(part)))throw failure();
  let header,claims;
  try{
    [header,claims]=parts.slice(0,2).map(part=>JSON.parse(Buffer.from(part,'base64url')));
  }catch{throw failure();}
  const now=Math.floor(Date.now()/1000);
  if(header?.alg!=='RS256'||typeof header.kid!=='string'||
    claims?.iss!=='https://securetoken.google.com/'+project||claims.aud!==project||
    typeof claims.sub!=='string'||!claims.sub||claims.sub.length>128||claims.email_verified!==true||
    !Number.isInteger(claims.exp)||claims.exp<=now||!Number.isInteger(claims.iat)||claims.iat>now||
    !Number.isInteger(claims.auth_time)||claims.auth_time>now)throw failure();
  const certs=await googleCertificates();
  if(!Object.hasOwn(certs,header.kid))throw failure();
  const key=new X509Certificate(certs[header.kid]).publicKey;
  if(!verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),key,Buffer.from(parts[2],'base64url')))throw failure();
  return claims.sub;
}

function jpegSize(data){
  if(data.length<16||data.readUInt16BE(0)!==0xffd8)return;
  let offset=2;
  while(offset+8<data.length&&data[offset]===0xff){
    while(data[offset]===0xff)offset++;
    const marker=data[offset++];
    if(offset+2>data.length||marker===0xda||marker===0xd9)return;
    const length=data.readUInt16BE(offset);
    if(length<2||offset+length>data.length)return;
    if([0xc0,0xc1,0xc2].includes(marker)&&length>=8)
      return {height:data.readUInt16BE(offset+3),width:data.readUInt16BE(offset+5)};
    offset+=length;
  }
}
async function readReference(req){
  if(req.headers['content-type']!=='image/jpeg')throw new AIError(415,'Expected a JPEG Studio reference.');
  const chunks=[];
  let count=0;
  for await(const chunk of req){
    count+=chunk.length;
    if(count>sourceSizeLimit)throw new AIError(413,'The reference image is too large.');
    chunks.push(chunk);
  }
  const image=Buffer.concat(chunks);
  const size=jpegSize(image);
  if(!size||!size.width||!size.height||size.width>1536||size.height>1152)throw new AIError(400,'The Studio reference must be a JPEG no larger than 1536 × 1152.');
  return image;
}

function usageCost(usage){
  const output=usage?.output_tokens;
  const input=usage?.input_tokens;
  if(!Number.isSafeInteger(output)||output<=0||!Number.isSafeInteger(input)||input<0)return null;
  // Conservatively bill all inputs at the image rate, even when text or cache is cheaper.
  return output*30+input*8;
}

export function createRealViewAI(db){
  const enabled=process.env.REAL_VIEW_AI_ENABLED==='1'&&Boolean(process.env.OPENAI_API_KEY)&&Boolean(process.env.STUDIO_DATA_DIR);
  const ledger=enabled?openRealViewLedger(db):null;
  return async function realViewAI(req,res,send){
    if(!ledger){
      send(res,503,{error:'Real View AI is offline. Local Real View is still available.'});
      return;
    }
    let ticket;
    try{
      const uid=await verifiedUID(req.headers.authorization);
      if(req.method==='GET'){
        send(res,200,ledger.status(uid));
        return;
      }
      const image=await readReference(req);
      const data=new FormData();
      data.set('image',new Blob([image],{type:'image/jpeg'}),'locklug-reference.jpg');
      data.set('model',model);
      data.set('prompt',prompt);
      data.set('size','1536x1152');
      data.set('quality','xhigh');
      data.set('n','1');
      data.set('output_format','jpeg');
      ticket=ledger.reserve(uid);
      const response=await fetch('https://api.openai.com/v1/images/edits',{
        method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:data,signal:AbortSignal.timeout(180000)
      });
      if(!response.ok){
        if([400,401,403,404,413,415,422,429].includes(response.status))ledger.settle(ticket,0);
        throw new AIError(502,'Real View AI could not finish this render. Local Real View is still available.');
      }
      const result=await response.json();
      ledger.settle(ticket,usageCost(result.usage));
      const encoded=result.data?.[0]?.b64_json;
      if(typeof encoded!=='string'||!encoded)throw new AIError(502,'Real View AI did not return an image.');
      send(res,200,{image:encoded,remaining:ticket.remaining});
    }catch(error){
      send(res,error instanceof AIError?error.status:502,{error:error instanceof AIError?error.message:'Real View AI is temporarily unavailable.'});
    }
  };
}
