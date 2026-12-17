const DAY = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jerusalem",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const MAX = 22, MIN_ORDER = 75, LIFE = 7*24*60*60*1000;
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{"Cache-Control":"no-store",...headers}});
const token=()=>crypto.randomUUID().replace(/-/g,"");
const cleanId=(str)=>/^[a-f0-9]{32}$/.test(str||"");
const cleanCode=(str)=>/^[a-f0-9]{32}$/.test(str||"");
const rewardAt=n=>n>=22?15:n>=16?10:n>=10?5:0;
const period=n=>Math.max(940,2450-n*70);
const tolerance=n=>Math.max(.041,.135-n*.004);
const position=(step,t)=>{const f=(((t-step.startAt)/step.period+step.phase)%1+1)%1;return (f<.5?f*4-1:3-f*4);};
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
    const key="player:"+id, nk="net:"+day+":"+net;
    let body={};if(request.method==="POST"){try{body=await request.json();}catch{return json({error:"invalid"},400);}}
    const out=await this.storage.transaction(async tx=>{
      let p=await tx.get(key)||{day,count:0,reward:null,run:null};
      if(p.day!==day){p.day=day;p.count=0;p.run=null;}
      let c=p.reward?await tx.get("coupon:"+p.reward):null;
      if(c&&!couponView(c)){p.reward=null;c=null;}
      const status=()=>({remaining:Math.max(0,3-p.count),reward:couponView(c),serverNow:Date.now()});
      if(path==="/api/game/status"){await tx.put(key,p);return status();}
      if(path==="/api/game/start"){
        if(p.count>=3||p.redeemedDay===day)return {...status(),error:"limit"};
        const n=await tx.get(nk)||0;
        if(n>=12)return {...status(),remaining:0,error:"limit"};
        p.count++;await tx.put(nk,n+1);
        p.run={id:token(),level:0,step:{startAt:now+850,period:period(0),phase:crypto.getRandomValues(new Uint32Array(1))[0]/4294967296,tolerance:tolerance(0)},finished:false};
        await tx.put(key,p);return {...status(),run:p.run};
      }
      if(path==="/api/game/place"){
        const r=p.run;
        if(!r||r.finished||r.id!==body.runId||r.level!==body.level)return {...status(),error:"invalid"};
        const s=r.step,at=now, x=position(s,at);
        const hit=at>=s.startAt&&at<=s.startAt+20000&&Math.abs(x)<=s.tolerance;
        if(!hit){r.finished=true;await tx.put(key,p);return {...status(),hit:false,run:r,x};}
        r.level++;
        const amount=rewardAt(r.level);
        if(amount>(c?.amount||0)&&p.redeemedDay!==day){
          if(c){c.used=true;await tx.put("coupon:"+c.code,c);}
          c={code:token(),amount,expires:now+LIFE,used:false,player:id};
          p.reward=c.code;await tx.put("coupon:"+c.code,c);
        }
        if(r.level>=MAX)r.finished=true;
        else r.step={startAt:now+850,period:period(r.level),phase:crypto.getRandomValues(new Uint32Array(1))[0]/4294967296,tolerance:tolerance(r.level)};
        await tx.put(key,p);
        return {...status(),hit:true,run:r,x};
      }
      return {error:"invalid"};
    });
    return json(out,out.error&&out.error!=="limit"?400:200);
  }
}
export default {async fetch(request,env){
  const url=new URL(request.url);
  if(!url.pathname.startsWith("/api/game/")&&url.pathname!=="/game/redeem")return env.ASSETS.fetch(request);
  if(url.pathname.startsWith("/api/game/")&&!["/api/game/status","/api/game/start","/api/game/place"].includes(url.pathname))return json({error:"invalid"},404);
  if(request.method!=="GET"&&request.method!=="POST")return json({error:"invalid"},405);
  if(url.pathname==="/api/game/status"&&request.method!=="GET"||["/api/game/start","/api/game/place"].includes(url.pathname)&&request.method!=="POST")return json({error:"invalid"},405);
  if(request.method==="POST"&&request.headers.get("Origin")!==url.origin)return json({error:"invalid"},403);
  const id=cookieRead(request)||token(),headers=new Headers(request.headers);
  headers.set("X-Game-Player",id);
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  headers.set("X-Game-Network",await hash(DAY()+":"+ip));
  const destination=env.GAME_STATE.get(env.GAME_STATE.idFromName("print-game-v1"));
  const response=await destination.fetch(new Request(request,{headers}));
  const out=new Response(response.body,response);
  if(!cookieRead(request))out.headers.append("Set-Cookie",cookie(id));
  return out;
}};
