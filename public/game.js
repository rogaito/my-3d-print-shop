(()=>{
  const by=id=>document.getElementById(id),modal=by("tower-modal"),launch=by("tower-open"),action=by("tower-action"),canvas=by("tower-canvas"),ctx=canvas.getContext("2d");
  const en=document.documentElement.lang==="en";
  const t=(he,eng)=>en?eng:he;
  let run=null,attempts=3,reward=null,offset=0,lead=0,busy=false,open=false,frame=0,lastFocus=null,hitX=0,placed=[];
  const wording={start:t("התחל משחק","Start game"),place:t("עצור שכבה","Stop layer"),again:t("נסה שוב","Try again"),wait:t("מכין את השכבה…","Preparing layer…"),fail:t("פספסת את המרכז!","You missed the center!"),end:t("המגדל הושלם!","Tower completed!"),ready:t("עצרו את השכבה במרכז","Stop the layer at the center"),offline:t("לא הצלחנו להתחבר למשחק. נסו שוב.","Could not connect. Try again."),limit:t("הניסיונות להיום הסתיימו","No attempts left today")};
  function getFlag(){try{return localStorage.getItem("tower-reward")}catch{return null}}
  function setFlag(value){try{if(value)localStorage.setItem("tower-reward","1");else localStorage.removeItem("tower-reward")}catch{}}
  if(en){
    by("tower-title").textContent="Tower challenge";by("tower-close").setAttribute("aria-label","Close game");canvas.setAttribute("aria-label","3D tower game board");
    by("tower-guide").textContent="Build a 3D tower: stop each moving layer exactly at the center. Speed increases and the target gets narrower. One miss ends your attempt!";
    by("tower-rules").textContent="3 attempts per day · ₪75 minimum purchase · no combined discounts · one-time coupon valid for a week.";
    modal.querySelectorAll(".tower-prizes span").forEach(x=>x.textContent="layers");
  }
  function updateReward(r){
    reward=r||null;setFlag(!!reward);window.setTowerReward?.(reward);
    const el=by("tower-reward");el.hidden=!reward;el.textContent=reward?t("זכית ב־₪"+reward.amount+" הנחה! הקופון נשמר לסל.","You won ₪"+reward.amount+" off! Your coupon is saved in the cart."):"";
  }
  function setStatus(data){
    if(Number.isFinite(data.remaining))attempts=data.remaining;
    if(Object.hasOwn(data,"reward"))updateReward(data.reward);
    by("tower-attempts").textContent=t("נותרו "+attempts+" / 3",""+attempts+" / 3 left");
  }
  async function call(path,body){
    const start=Date.now();
    const r=await fetch("/api/game/"+path,{method:body?"POST":"GET",credentials:"same-origin",cache:"no-store",...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
    const data=await r.json(),end=Date.now();
    if(Number.isFinite(data.serverNow)){lead=Math.min(180,(end-start)/2);offset=data.serverNow-(start+end)/2;}
    if(!r.ok&&!data.error)throw new Error("game");
    return data;
  }
  const showFeedback=s=>by("tower-feedback").textContent=s;
  const position=(s,now)=>{const f=(((now-s.startAt)/s.period+s.phase)%1+1)%1;return f<.5?f*4-1:3-f*4};
  function updateScore(){by("tower-score").textContent=(run?.level||0)+" / 22"}
  function setButton(){
    const active=run&&!run.finished;
    action.textContent=busy?wording.wait:active?wording.place:run?wording.again:wording.start;
    action.disabled=busy||(!active&&attempts<=0);
  }
  function resize(){
    const bounds=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    if(!bounds.width||!bounds.height)return;
    const w=Math.round(bounds.width*dpr),h=Math.round(bounds.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  }
  function path(points,color,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.75;ctx.stroke();}}
  function cube(x,y,w,depth,h,shade){
    const dx=depth*.65,dy=depth*.34,left=x-w/2,right=x+w/2;
    path([[left,y],[right,y],[right+dx,y-dy],[left+dx,y-dy]],shade[0],"#a79a78");
    path([[left,y],[right,y],[right,y+h],[left,y+h]],shade[1],"#a79a78");
    path([[right,y],[right+dx,y-dy],[right+dx,y-dy+h],[right,y+h]],shade[2],"#a79a78");
  }
  function draw(){
    if(!open)return;
    resize();const w=canvas.width,h=canvas.height;if(!w||!h)return;
    const sx=w/360,sy=h/345;ctx.setTransform(sx,0,0,sy,0,0);ctx.clearRect(0,0,360,345);
    const cx=169,base=309,layer=11.1,level=run?.level||0;
    // A fixed isometric view, always entirely on screen through level 22.
    ctx.strokeStyle="rgba(149,126,75,.22)";ctx.lineWidth=1;
    for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(25+i*50,324);ctx.lineTo(92+i*35,277);ctx.stroke();}
    cube(cx,base,150,51,9,["#fffdf5","#c9bc9a","#a89b7c"]);
    for(let i=0;i<level;i++){const width=110-i*1.05;cube(cx+(placed[i]||0)*22,base-(i+1)*layer,width,47-i*.32,layer,["#f4dc98","#c2a350","#9a7837"]);}
    if(!run||!run.finished){
      const y=base-(level+1)*layer,span=112;
      ctx.setLineDash([4,4]);ctx.strokeStyle="#816f45";ctx.beginPath();ctx.moveTo(cx+13,y-26);ctx.lineTo(cx+13,y+20);ctx.stroke();ctx.setLineDash([]);
      const target=run?.step?.tolerance||.135;
      ctx.fillStyle="rgba(63,124,78,.30)";ctx.fillRect(cx+13-span*target,y+13,span*target*2,7);
      ctx.fillStyle="rgba(101,88,52,.25)";ctx.fillRect(cx+13-span,y+15,2*span,2);
      let x=0;if(run){x=busy?hitX:position(run.step,Math.max(run.step.startAt,Date.now()+offset+lead));}
      cube(cx+x*span,y,110-level*1.05,47-level*.32,layer,["#faf8ed","#d9ceb1","#b2a17c"]);
    }
    ctx.setTransform(1,0,0,1,0,0);
    frame=requestAnimationFrame(draw);
  }
  async function refresh(){
    try{const data=await call("status");setStatus(data);if(!attempts)showFeedback(wording.limit);return true;}
    catch{showFeedback(wording.offline);return false;}
  }
  async function openGame(){
    if(open)return;open=true;lastFocus=document.activeElement;modal.hidden=false;document.body.classList.add("no-scroll");
    run=null;placed=[];busy=true;updateScore();setButton();showFeedback(wording.wait);by("tower-close").focus({preventScroll:true});
    cancelAnimationFrame(frame);draw();const ok=await refresh();
    if(!open)return;busy=false;setButton();if(ok&&attempts)showFeedback(t("לחצו התחלה כדי לשחק","Press start to play"));
  }
  function closeGame(){
    if(!open)return;open=false;modal.hidden=true;document.body.classList.remove("no-scroll");cancelAnimationFrame(frame);lastFocus?.focus({preventScroll:true});
  }
  async function begin(){
    if(busy||!open||attempts<=0)return;busy=true;setButton();showFeedback(wording.wait);
    try{
      const data=await call("start",{});setStatus(data);
      if(!open)return;
      if(data.run){run=data.run;placed=[];hitX=0;showFeedback(wording.ready);}
      else showFeedback(data.error==="limit"?wording.limit:wording.offline);
      updateScore();
    }catch{showFeedback(wording.offline);}
    finally{busy=false;if(open)setButton();}
  }
  async function place(){
    if(!open||busy||!run||run.finished)return;
    const now=Date.now()+offset+lead;if(now<run.step.startAt)return;
    hitX=position(run.step,now);busy=true;setButton();
    try{
      const data=await call("place",{runId:run.id,level:run.level});setStatus(data);
      if(!open)return;
      if(!data.run){run.finished=true;showFeedback(wording.offline);return;}
      run=data.run;
      if(data.hit)placed.push(data.x||0);
      updateScore();showFeedback(run.finished?(data.hit?wording.end:wording.fail):t("מעולה! השכבה הבאה מהירה יותר","Great! Next layer is faster"));
    }catch{if(run)run.finished=true;showFeedback(wording.offline);}
    finally{busy=false;if(open)setButton();}
  }
  function press(){if(run&&!run.finished)place();else begin()}
  action.addEventListener("click",press);canvas.addEventListener("pointerdown",e=>{e.preventDefault();if(run&&!run.finished)place();});
  launch.addEventListener("click",openGame);by("tower-close").addEventListener("click",closeGame);
  document.addEventListener("keydown",e=>{if(!open)return;if(e.key==="Escape"){e.preventDefault();closeGame();}else if(e.code==="Space"&&!e.repeat&&e.target!==action){e.preventDefault();press();}});
  if(getFlag())refresh();
})();
