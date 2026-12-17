(()=>{
  const by=id=>document.getElementById(id),modal=by("tower-modal"),launch=by("tower-open"),action=by("tower-action"),canvas=by("tower-canvas"),ctx=canvas.getContext("2d");
  const en=document.documentElement.lang==="en";
  const testKey=location.hash.match(/^#tower-test=([a-f0-9]{48})$/)?.[1]||"",practice=!!testKey,limit=practice?20:3;
  const t=(he,eng)=>en?eng:he;
  let run=null,attempts=limit,reward=undefined,offset=0,lead=0,busy=false,open=false,frame=0,lastFocus=null,hitX=0,placed=[],fragment=null,camY=0,camX=0,camZ=0,generation=0,renderedAt=0,renderedKey="",renderedFrame=0;
  const wording={start:t("התחל משחק","Start game"),place:t("הנח שכבה","Place layer"),again:t("נסה שוב","Try again"),wait:t("מכין את השכבה…","Preparing layer…"),fail:t("המגדל נפל!","You missed the tower!"),end:t("המגדל הושלם!","Tower completed!"),ready:t("לחצו כשהשכבה מעל המגדל","Tap when the layer is above the tower"),offline:t("לא הצלחנו להתחבר למשחק. נסו שוב.","Could not connect. Try again."),limit:t("הניסיונות להיום הסתיימו","No attempts left today")};
  function getFlag(){try{return localStorage.getItem("tower-reward")}catch{return null}}
  function setFlag(value){try{if(value)localStorage.setItem("tower-reward","1");else localStorage.removeItem("tower-reward")}catch{}}
  if(en){
    by("tower-title").textContent="Tower challenge";by("tower-close").setAttribute("aria-label","Close game");canvas.setAttribute("aria-label","3D tower game board");
    by("tower-guide").textContent="Tap to place each 3D layer. Overhangs are cut away, shrinking the tower. Perfect placement keeps its size. Miss the tower and the run ends!";
    by("tower-rules").textContent="3 attempts per day · ₪75 minimum purchase · no combined discounts · one-time coupon valid for a week.";
    modal.querySelectorAll(".tower-prizes span").forEach(x=>x.textContent="layers");
  }
  if(practice){
    by("tower-title").textContent=t("אתגר המגדל – בדיקה אישית","Tower challenge – private test");
    by("tower-rules").textContent=t("20 ניסיונות ביום · מצב בדיקה בלבד · הפרסים להמחשה ולא ניתנים למימוש.","20 attempts per day · private test · simulated rewards cannot be redeemed.");
  }
  function updateReward(r){
    const next=r||null;if(reward!==undefined&&reward?.code===next?.code&&reward?.expires===next?.expires&&reward?.amount===next?.amount)return;
    reward=next;if(!practice){setFlag(!!reward);window.setTowerReward?.(reward);}
    const el=by("tower-reward");el.hidden=!reward;el.textContent=reward?(practice?t("פרס לדוגמה: ₪"+reward.amount+" הנחה (ללא קופון אמיתי)","Test reward: ₪"+reward.amount+" off (not a real coupon)"):t("זכית ב־₪"+reward.amount+" הנחה! הקופון נשמר לסל.","You won ₪"+reward.amount+" off! Your coupon is saved in the cart.")):"";
  }
  function setStatus(data){
    if(Number.isFinite(data.remaining))attempts=data.remaining;
    if(Object.hasOwn(data,"reward"))updateReward(data.reward);
    by("tower-attempts").textContent=t("נותרו "+attempts+" / "+limit,attempts+" / "+limit+" left");
  }
  async function call(path,body){
    const start=Date.now();
    const r=await fetch("/api/game/"+path,{method:body?"POST":"GET",credentials:"same-origin",cache:"no-store",headers:{...(body?{"Content-Type":"application/json"}:{}),...(practice?{"X-Game-Test":testKey}:{})},...(body?{body:JSON.stringify(body)}:{})});
    const data=await r.json(),end=Date.now();
    if(Number.isFinite(data.serverNow)){lead=Math.min(180,(end-start)/2);offset=data.serverNow-(start+end)/2;}
    if(!r.ok&&(!data.error||data.error==="practice-key"))throw new Error("game");
    return data;
  }
  const showFeedback=s=>by("tower-feedback").textContent=s;
  const position=(s,now)=>{const f=(((now-s.startAt)/s.period+s.phase)%1+1)%1;return (f<.5?f*4-1:3-f*4)*s.span};
  function updateScore(){by("tower-score").textContent=(run?.level||0).toString()}
  function setButton(){
    const active=run&&!run.finished;
    action.textContent=active?wording.place:busy?wording.wait:run?wording.again:wording.start;
    action.disabled=busy||(!active&&attempts<=0);
  }
  function resize(){
    const bounds=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    if(!bounds.width||!bounds.height)return;
    const w=Math.round(bounds.width*dpr),h=Math.round(bounds.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  }
  function path(points,color,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.75;ctx.stroke();}}
  const base=()=>({x:0,z:0,w:1,d:1});
  const layerHeight=13;
  function projection(x,z,y){return [180+(x-camX-z+camZ)*77,298+(x-camX+z-camZ)*37-y+camY]}
  function slab(s,level,colors,fall=0,alpha=1){
    const y=level*layerHeight-fall,x1=s.x-s.w/2,x2=s.x+s.w/2,z1=s.z-s.d/2,z2=s.z+s.d/2;
    const a=projection(x1,z1,y),b=projection(x2,z1,y),c=projection(x2,z2,y),d=projection(x1,z2,y);
    const down=p=>[p[0],p[1]+layerHeight];
    ctx.globalAlpha=alpha;
    path([b,c,down(c),down(b)],colors[2],"#a79a78");
    path([d,c,down(c),down(d)],colors[1],"#a79a78");
    path([a,b,c,d],colors[0],"#a79a78");
    ctx.globalAlpha=1;
  }
  function moved(top,step,delta){return {...top,[step.axis]:top[step.axis]+delta};}
  function makeFragment(top,step,delta,level,miss){
    const axis=step.axis,dim=axis==="x"?"w":"d",pos=Math.abs(delta),sign=Math.sign(delta)||1;
    const shape=miss?moved(top,step,delta):{...top,[axis]:top[axis]+sign*(top[dim]+pos)/2,[dim]:Math.min(pos,top[dim])};
    fragment={shape,axis,sign,level,started:performance.now()};
  }
  function draw(){
    if(!open)return;
    resize();const w=canvas.width,h=canvas.height;if(!w||!h){frame=requestAnimationFrame(draw);return;}
    const scale=Math.min(w/360,h/345);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
    ctx.setTransform(scale,0,0,scale,(w-360*scale)/2,(h-345*scale)/2);
    const level=run?.level||0,top=run?.top||base();
    camY+=(Math.max(0,level-10)*layerHeight-camY)*.13;
    camX+=(top.x-camX)*.12;camZ+=(top.z-camZ)*.12;
    if(level<22){
      ctx.strokeStyle="rgba(149,126,75,.18)";ctx.lineWidth=1;
      for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(...projection(i/2,-1.25,-16));ctx.lineTo(...projection(i/2,1.25,-16));ctx.stroke();ctx.beginPath();ctx.moveTo(...projection(-1.25,i/2,-16));ctx.lineTo(...projection(1.25,i/2,-16));ctx.stroke();}
      slab({x:0,z:0,w:1.22,d:1.22},-1,["#fffdf5","#d6ccb5","#b5a88b"]);
    }
    const first=Math.max(0,level-24);
    if(first===0)slab(base(),0,["#f4dc98","#c2a350","#9a7837"]);
    for(let i=first;i<placed.length;i++){
      const palette=i%5===4?["#eed6a0","#bca05f","#94773b"]:["#f4e4b5","#c2a45e","#9f8245"];
      slab(placed[i],i+1,palette);
    }
    if(!run||!run.finished){
      if(run&&!busy){
        renderedAt=Math.max(run.step.startAt,Date.now()+offset+lead);
        renderedKey=run.id+":"+run.level;renderedFrame=performance.now();
      }
      const current=run?moved(top,run.step,busy?hitX:position(run.step,renderedAt)):top;
      slab(current,level+1,["#fffdf3","#e1d5b9","#b4a381"]);
    }
    if(fragment){
      const elapsed=(performance.now()-fragment.started)/1000;
      if(elapsed<.7){const shape={...fragment.shape,[fragment.axis]:fragment.shape[fragment.axis]+fragment.sign*elapsed*.35};slab(shape,fragment.level,["#e8d9b4","#bfa875","#a48d5c"],elapsed*elapsed*410,Math.max(0,1-elapsed/ .7));}
      else fragment=null;
    }
    ctx.setTransform(1,0,0,1,0,0);
    frame=requestAnimationFrame(draw);
  }
  async function refresh(){
    try{const data=await call("status");setStatus(data);if(!attempts)showFeedback(wording.limit);return true;}
    catch{showFeedback(wording.offline);return false;}
  }
  async function openGame(){
    if(open)return;const gen=++generation;open=true;lastFocus=document.activeElement;modal.hidden=false;document.body.classList.add("no-scroll");
    run=null;placed=[];fragment=null;camX=camY=camZ=0;busy=true;updateScore();setButton();showFeedback(wording.wait);by("tower-close").focus({preventScroll:true});
    cancelAnimationFrame(frame);draw();const ok=await refresh();
    if(!open||gen!==generation)return;busy=false;setButton();if(ok&&attempts)showFeedback(t("לחצו התחלה כדי לשחק","Press start to play"));
  }
  function closeGame(){
    if(!open)return;generation++;open=false;modal.hidden=true;document.body.classList.remove("no-scroll");cancelAnimationFrame(frame);lastFocus?.focus({preventScroll:true});
  }
  async function begin(){
    if(busy||!open||attempts<=0)return;const gen=generation;busy=true;setButton();showFeedback(wording.wait);
    try{
      const data=await call("start",{version:2});if(!open||gen!==generation)return;setStatus(data);
      if(data.run){run=data.run;placed=[];fragment=null;camX=camY=camZ=0;hitX=0;showFeedback(wording.ready);}
      else showFeedback(data.error==="limit"?wording.limit:wording.offline);
      updateScore();
    }catch{if(gen===generation)showFeedback(wording.offline);}
    finally{if(gen===generation){busy=false;if(open)setButton();}}
  }
  async function place(){
    if(!open||busy||!run||run.finished)return;
    const gen=generation,previous=run;
    if(renderedKey!==run.id+":"+run.level||performance.now()-renderedFrame>180)return;
    const tapAt=Math.round(renderedAt);
    hitX=position(run.step,tapAt);renderedKey="";busy=true;setButton();
    try{
      const data=await call("place",{runId:run.id,level:run.level,tapAt});if(!open||gen!==generation)return;setStatus(data);
      if(!data.run){run.finished=true;showFeedback(wording.offline);return;}
      run=data.run;
      if(data.retry){showFeedback(t("החיבור התעכב – נסו להניח שוב","Connection delayed – try placing again"));return;}
      if(data.hit){
        placed.push({...run.top});
        if(!data.perfect)makeFragment(previous.top,previous.step,data.delta,run.level,false);
        showFeedback(data.perfect?t("מדויק!","Perfect!"):t("השכבה הצטמצמה","Layer trimmed"));
      }else{
        makeFragment(previous.top,previous.step,data.delta,previous.level+1,true);
        showFeedback(wording.fail);
      }
      updateScore();
    }catch{if(gen===generation&&run){run.finished=true;showFeedback(wording.offline);}}
    finally{if(gen===generation){busy=false;if(open)setButton();}}
  }
  function press(){if(run&&!run.finished)place();else begin()}
  action.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();press();});
  action.addEventListener("click",e=>{if(e.detail===0)press();});
  canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();if(run&&!run.finished)place();});
  launch.addEventListener("click",openGame);by("tower-close").addEventListener("click",closeGame);
  document.addEventListener("keydown",e=>{if(!open)return;if(e.key==="Escape"){e.preventDefault();closeGame();}else if(e.code==="Space"&&!e.repeat&&e.target!==action){e.preventDefault();press();}});
  if(practice)openGame();else if(getFlag())refresh();
})();
