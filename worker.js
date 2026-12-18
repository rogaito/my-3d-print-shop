const DAY = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jerusalem",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const PRACTICE_DIGEST="fa3421f336457696c92a8b3f0147b2f350598b833958d44ea9fa83a762fda4e9";
const MIN_ORDER = 75, LIFE = 7*24*60*60*1000;
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{"Cache-Control":"no-store",...headers}});
const token=()=>crypto.randomUUID().replace(/-/g,"");
const cleanId=(str)=>/^[a-f0-9]{32}$/.test(str||"");
const cleanCode=(str)=>/^[a-f0-9]{32}$/.test(str||"");
const rewardAt=n=>n>=150?15:n>=100?10:n>=50?5:0;
const period=n=>Math.max(1100,2200-n*9);
const tolerance=n=>Math.max(.10,.16-n*.0004);
const baseTop=()=>({x:0,z:0,w:1,d:1});
const makeStep=(n,now)=>({startAt:now,period:period(n),phase:crypto.getRandomValues(new Uint8Array(1))[0]%2 ? .5 : 0,axis:n%2?"z":"x",tolerance:tolerance(n),span:1.35});
function land(top,step,delta){
  const axis=step.axis,dim=axis==="x"?"w":"d";
  const overlap=top[dim]-Math.abs(delta);
  if(overlap<=0)return null;
  if(Math.abs(delta)<=step.tolerance)return {top:{...top},perfect:true};
  if(overlap<.075)return null;
  return {top:{...top,[axis]:top[axis]+delta/2,[dim]:overlap},perfect:false};
}
const position=(step,t)=>{const f=(((t-step.startAt)/step.period+step.phase)%1+1)%1;return (f<.5?f*4-1:3-f*4)*step.span;};
const couponView=c=>c&&!c.used&&c.expires>Date.now()?{code:c.code,amount:c.amount,expires:c.expires}:null;
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))).map(v=>v.toString(16).padStart(2,"0")).join("");
const cookieRead=r=>r.headers.get("Cookie")?.match(/(?:^|;\s*)print_game=([a-f0-9]{32})(?:;|$)/)?.[1];
const cookie=id=>"print_game="+id+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000";
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function redeemPage(c,code,done=false){
  const good=c&&c.expires>Date.now()&&!c.used;
  const status=done?"הקופון סומן כמומש":good?"קופון תקף":c?.used?"הקופון כבר מומש":"הקופון אינו תקף או שפג תוקפו";
  return new Response(`<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>בדיקת קופון | 3D Print Studio</title><style>body{font:17px Arial;background:#f4f1eb;color:#24221e;padding:22px;margin:0}main{max-width:420px;margin:30px auto;padding:24px;background:white;border:1px solid #d5c6a7;border-radius:22px}h1{font-size:1.5rem}button,a{display:block;padding:12px;margin-top:12px}button{background:#c7a655;border:0;border-radius:10px;font-weight:bold;width:100%;cursor:pointer}code{overflow-wrap:anywhere;direction:ltr;display:block}</style><main><h1>${status}</h1>${c?`<p>סכום ההנחה: <strong>₪${c.amount}</strong></p><p>מינימום קנייה: ₪75 לפני משלוח. אין כפל מבצעים. קופון חד־פעמי.</p><code>${esc(code)}</code>`:""}${good?`<p>לשימוש בעל החנות לאחר אימות ההזמנה והתשלום בפועל בלבד. המימוש אינו הפיך.</p><form method="post" action="/game/redeem?code=${esc(code)}"><button>סמן כמומש</button></form>`:""}<a href="/">חזרה לחנות</a></main></html>`,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"}});
}
export class GameState {
  constructor(ctx){this.ctx=ctx;this.storage=ctx.storage;}
  async fetch(request){
    const url=new URL(request.url),path=url.pathname,now=Date.now(),day=DAY();
    const id=request.headers.get("X-Game-Player"),net=request.headers.get("X-Game-Network");
    if(path==="/game/redeem"){
      const code=url.searchParams.get("code")||"";
      if(!cleanCode(code))return redeemPage(null,"");
      if(request.method==="POST"){
        const result=await this.storage.transaction(async tx=>{
          const c=await tx.get("coupon:"+code);
          if(!c||c.used||c.expires<=Date.now())return {c,done:false};
          c.used=true;await tx.put("coupon:"+code,c);
          const p=await tx.get("player:"+c.player);
          if(p?.reward===code){p.reward=null;p.redeemedDay=day;await tx.put("player:"+c.player,p);}
          return {c,done:true};
        });return redeemPage(result.c,code,result.done);
      }
      return redeemPage(await this.storage.get("coupon:"+code),code);
    }
    if(!cleanId(id)||!net)return json({error:"invalid"},400);
    const practice=request.headers.get("X-Game-Practice")==="1",limit=practice?20:3;
    const key=(practice?"practice:":"player:")+id, nk="net:"+day+":"+net;
    let body={};if(request.method==="POST"){try{body=await request.json();}catch{return json({error:"invalid"},400);}}
    const out=await this.storage.transaction(async tx=>{
      let p=await tx.get(key)||{day,count:0,reward:null,run:null};
      if(p.day!==day){p.day=day;p.count=0;p.run=null;}
      let c=!practice&&p.reward?await tx.get("coupon:"+p.reward):null;
      if(c&&!couponView(c)){p.reward=null;c=null;}
      const status=()=>({remaining:Math.max(0,limit-p.count),limit,practice,reward:practice?(rewardAt(p.run?.level||0)?{amount:rewardAt(p.run.level),practice:true}:null):couponView(c),serverNow:Date.now()});
      if(path==="/api/game/status"){await tx.put(key,p);return status();}
      if(path==="/api/game/start"){
        if(body.version!==2)return {...status(),error:"update"};
        if(p.count>=limit||(!practice&&p.redeemedDay===day))return {...status(),error:"limit"};
        if(!practice){
          const n=await tx.get(nk)||0;
          if(n>=12)return {...status(),remaining:0,error:"limit"};
          await tx.put(nk,n+1);
        }
        p.count++;
        p.run={id:token(),version:2,level:0,top:baseTop(),step:makeStep(0,now),finished:false};
        await tx.put(key,p);return {...status(),run:p.run};
      }
      if(path==="/api/game/place"){
        const r=p.run;
        if(!r||r.version!==2||r.finished||r.id!==body.runId||r.level!==body.level)return {...status(),error:"invalid"};
        const s=r.step;
        // Validate the timestamp of the last displayed frame, not the later network response.
        // Reject unreasonably old/future timestamps; the server still owns the geometry and score.
        const hasTap=Number.isFinite(body.tapAt),at=hasTap?Math.round(body.tapAt):now;
        if(hasTap&&(at<s.startAt||Math.abs(at-now)>150))return {...status(),retry:true,run:r};
        const delta=position(s,at);
        const result=at>=s.startAt?land(r.top,s,delta):null;
        if(!result){r.finished=true;await tx.put(key,p);return {...status(),hit:false,run:r,delta};}
        r.top=result.top;r.level++;
        const amount=rewardAt(r.level);
        if(!practice&&amount>(c?.amount||0)&&p.redeemedDay!==day){
          if(c){c.used=true;await tx.put("coupon:"+c.code,c);}
          c={code:token(),amount,expires:now+LIFE,used:false,player:id};
          p.reward=c.code;await tx.put("coupon:"+c.code,c);
        }
        r.step=makeStep(r.level,now);
        await tx.put(key,p);
        return {...status(),hit:true,perfect:result.perfect,run:r,delta};
      }
      return {error:"invalid"};
    });
    return json(out,out.error&&out.error!=="limit"?400:200);
  }
}
export default {async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname.startsWith("/api/game/"))return json({error:"game-closed"},410);
  if(!url.pathname.startsWith("/api/game/")&&url.pathname!=="/game/redeem")return env.ASSETS.fetch(request);
  if(url.pathname.startsWith("/api/game/")&&!["/api/game/status","/api/game/start","/api/game/place"].includes(url.pathname))return json({error:"invalid"},404);
  if(request.method!=="GET"&&request.method!=="POST")return json({error:"invalid"},405);
  if(url.pathname==="/api/game/status"&&request.method!=="GET"||["/api/game/start","/api/game/place"].includes(url.pathname)&&request.method!=="POST")return json({error:"invalid"},405);
  if(request.method==="POST"&&request.headers.get("Origin")!==url.origin)return json({error:"invalid"},403);
  const headers=new Headers(request.headers);
  headers.delete("X-Game-Practice");
  const provided=headers.get("X-Game-Test");headers.delete("X-Game-Test");
  let practice=false;
  if(provided&&url.pathname.startsWith("/api/game/")){
    if(!/^[a-f0-9]{48}$/.test(provided)||await hash(provided)!==PRACTICE_DIGEST)return json({error:"practice-key"},403);
    practice=true;headers.set("X-Game-Practice","1");
  }
  const id=practice?PRACTICE_DIGEST.slice(0,32):cookieRead(request)||token();
  headers.set("X-Game-Player",id);
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  headers.set("X-Game-Network",await hash(DAY()+":"+ip));
  const destination=env.GAME_STATE.get(env.GAME_STATE.idFromName("print-game-v1"));
  const response=await destination.fetch(new Request(request,{headers}));
  const out=new Response(response.body,response);
  if(!practice&&!cookieRead(request))out.headers.append("Set-Cookie",cookie(id));
  return out;
}};
