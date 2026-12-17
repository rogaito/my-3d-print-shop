(()=>{
  "use strict";
  const media=document.getElementById("product-modal-media");
  if(!media)return;
  const en=document.documentElement.lang==="en",t=(he,eng)=>en?eng:he;
  const TAU=Math.PI*2,H=2.16,TWIST=TAU*1.22;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const palette={"לבן":[.93,.91,.86],"שחור":[.09,.105,.12],"צהוב":[.95,.74,.10],"קשת":[.72,.49,.72]};
  let tabs,panel,canvas,photoBtn,modelBtn,zoomLabel,notice,renderer,mode="photo",color="לבן",active=false,failed=false;
  let yaw=-.22,pitch=.16,zoom=1,frame=0,drag=null,pointers=new Map(),pinch=0;
  const vec=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)};
  const radius=u=>.63*Math.pow(1-u,.88)+.028;
  function surface(mesh,fn,nu,nv,reverse=false){
    const grid=[];
    for(let i=0;i<=nu;i++){
      for(let j=0;j<=nv;j++){
        const u=i/nu,v=j/nv,e=.0005,p=fn(u,v);
        let n=unit(cross(vec(fn(clamp(u+e,0,1),v),fn(clamp(u-e,0,1),v)),vec(fn(u,clamp(v+e,0,1)),fn(u,clamp(v-e,0,1)))));
        if(reverse)n=n.map(a=>-a);grid.push([...p,...n]);
      }
    }
    function push(i){mesh.push(...grid[i]);}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      let a=i*(nv+1)+j,b=a+nv+1,c=b+1,d=a+1;
      if(reverse){push(a);push(d);push(b);push(d);push(c);push(b);}
      else{push(a);push(b);push(d);push(d);push(b);push(c);}
    }
  }
  function shellMesh(detail){
    const m=[],nu=detail?56:24,nv=detail?16:7,sector=TAU/3;
    for(let band=0;band<3;band++){
      const point=(u,v,depth)=>{
        const fill=clamp((u-.045)/.13,0,1);
        const width=sector*(1-.44*(fill*fill*(3-2*fill)));
        const a=band*sector+TWIST*u+(v-.5)*width,r=radius(u),thick=Math.min(.061,r*.57);
        const rr=r-depth*thick;return [rr*Math.cos(a),H*(u*.89-.5),rr*Math.sin(a)];
      };
      surface(m,(u,v)=>point(u,v,0),nu,nv);
      surface(m,(u,v)=>point(u,v,1),nu,nv,true);
      surface(m,(u,v)=>point(u,0,v),nu,2,true);
      surface(m,(u,v)=>point(u,1,v),nu,2);
      surface(m,(u,v)=>point(0,v,u),2,nv);
      surface(m,(u,v)=>point(1,v,u),2,nv,true);
    }
    return new Float32Array(m);
  }
  function innerMesh(detail){
    const m=[],nu=detail?64:28,nv=detail?108:45;
    function point(u,v){
      const a=v*TAU+TWIST*u,sector=((v*3)%1+1)%1;
      // Curved spiral fins with deeply recessed valleys, based on the reference photo.
      const high=Math.pow(Math.sin(Math.PI*sector),.62);
      const bias=.82+.18*Math.sin((sector-.2)*Math.PI);
      const r=radius(u)*.96*(.39+.61*high*bias);
      return [r*Math.cos(a),H*(u-.5),r*Math.sin(a)];
    }
    surface(m,point,nu,nv);
    surface(m,(u,v)=>{const p=point(0,v);return [p[0]*u,p[1],p[2]*u]},3,nv);
    surface(m,(u,v)=>{const p=point(1,v);return [p[0]*u,p[1],p[2]*u]},3,nv,true);
    return new Float32Array(m);
  }
  function rotation(){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    return [cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy];
  }
  function size(c){
    const r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
    const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
    return [w,h];
  }
  function webgl(c){
    const gl=c.getContext("webgl",{alpha:true,antialias:true,preserveDrawingBuffer:false});
    if(!gl)throw Error("WebGL unavailable");
    const vert="attribute vec3 aPos;attribute vec3 aNormal;uniform mat3 uRot;uniform vec2 uScale;uniform float uOffset;varying vec3 vNormal;varying vec3 vPos;varying float vHeight;void main(){vec3 p=uRot*aPos;vNormal=normalize(uRot*aNormal);vPos=p;vHeight=aPos.y; p.x+=uOffset;gl_Position=vec4(p.x*uScale.x,p.y*uScale.y,-p.z*.23,1.0);}";
    const frag="precision mediump float;varying vec3 vNormal;varying vec3 vPos;varying float vHeight;uniform vec3 uColor;uniform float uRainbow;void main(){vec3 n=normalize(vNormal);vec3 key=normalize(vec3(-.7,.95,.85));vec3 fill=normalize(vec3(.8,.35,-.6));float d=max(0.,dot(n,key));float f=max(0.,dot(n,fill));float shine=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),24.);vec3 color=uColor;if(uRainbow>.5){float k=(vHeight+1.08)/2.16; color=.57+.35*cos(6.28318*(k*.86+vec3(.02,.33,.64)));color=mix(color,vec3(.93),.12);}float lines=.99+.018*sin(vHeight*380.);vec3 lit=color*(.47+.49*d+.18*f)*lines+vec3(.15*shine+.018*f);gl_FragColor=vec4(clamp(lit,0.,1.),1.);}";
    const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
    const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vert));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
    const aPos=gl.getAttribLocation(pr,"aPos"),aNormal=gl.getAttribLocation(pr,"aNormal"),rot=gl.getUniformLocation(pr,"uRot"),scale=gl.getUniformLocation(pr,"uScale"),offset=gl.getUniformLocation(pr,"uOffset"),col=gl.getUniformLocation(pr,"uColor"),rainbow=gl.getUniformLocation(pr,"uRainbow");
    const buffers=[shellMesh(true),innerMesh(true)].map(m=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m,gl.STATIC_DRAW);return {b,n:m.length/6}});
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.enableVertexAttribArray(aPos);gl.enableVertexAttribArray(aNormal);
    return {draw(){
      const [w,h]=size(c),asp=w/h,s=Math.min(.76,asp*.60)*zoom;
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(pr);gl.uniformMatrix3fv(rot,false,new Float32Array(rotation()));gl.uniform2f(scale,s/asp,s);gl.uniform3fv(col,palette[color]||palette["לבן"]);gl.uniform1f(rainbow,color==="קשת"?1:0);
      buffers.forEach((b,i)=>{gl.uniform1f(offset,i===0?-.76:.76);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aNormal,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,b.n);});
    }};
  }
  function software(c){
    const ctx=c.getContext("2d");if(!ctx)throw Error("Canvas unavailable");
    const meshes=[shellMesh(false),innerMesh(false)];
    return {draw(){
      const [w,h]=size(c),asp=w/h,s=Math.min(.76,asp*.60)*zoom*h/2,m=rotation(),faces=[];
      ctx.clearRect(0,0,w,h);
      const rotate=(x,y,z)=>[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];
      meshes.forEach((mesh,k)=>{for(let i=0;i<mesh.length;i+=18){
        let v=[],n=[0,0,0],height=0;for(let j=0;j<3;j++){let p=i+j*6;{const a=rotate(mesh[p],mesh[p+1],mesh[p+2]);v.push(a);let b=rotate(mesh[p+3],mesh[p+4],mesh[p+5]);n=n.map((x,l)=>x+b[l]);height+=mesh[p+1]/3;}}
        const nn=unit(n),lum=.47+.49*Math.max(0,nn[0]*-.49+nn[1]*.66+nn[2]*.55)+.12*Math.max(0,nn[0]*.8-nn[2]*.45);
        let rgb=palette[color]||palette["לבן"];if(color==="קשת"){const f=(height+1.08)/2.16;rgb=[.02,.33,.64].map(a=>.57+.35*Math.cos(TAU*(f*.86+a)));}
        const fill="rgb("+rgb.map(a=>Math.round(clamp(a*lum+.018,0,1)*255)).join(",")+")";
        faces.push({z:(v[0][2]+v[1][2]+v[2][2])/3,v:v.map(p=>[w/2+(p[0]+(k===0?-.76:.76))*s,h/2-p[1]*s]),fill});
      }});
      faces.sort((a,b)=>a.z-b.z);
      for(const f of faces){ctx.beginPath();ctx.moveTo(...f.v[0]);ctx.lineTo(...f.v[1]);ctx.lineTo(...f.v[2]);ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.lineWidth=.6;ctx.strokeStyle=f.fill;ctx.stroke();}
    }};
  }
  function schedule(){if(!active||mode!=="model"||!renderer||frame)return;frame=requestAnimationFrame(()=>{frame=0;if(active&&mode==="model")renderer.draw();});}
  function setZoom(value){zoom=clamp(value,.8,1.65);if(zoomLabel)zoomLabel.textContent=Math.round(zoom*100)+"%";schedule();}
  function reset(){yaw=-.22;pitch=.16;setZoom(1);}
  function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
  function button(cls,label,txt,fn){const b=el("button",cls,txt);b.type="button";b.setAttribute("aria-label",label);b.addEventListener("click",fn);return b}
  function build(){
    tabs=el("div","cone-view-tabs");tabs.setAttribute("data-no-translate","");
    photoBtn=button("cone-view-tab",t("תמונה מקורית","Original photo"),t("תמונה","Photo"),()=>setMode("photo"));
    modelBtn=button("cone-view-tab",t("תצוגה מסתובבת של 360 מעלות","Interactive 360 degree view"),"360°",()=>setMode("model"));tabs.append(photoBtn,modelBtn);
    panel=el("div","cone-view-panel");panel.setAttribute("data-no-translate","");panel.hidden=true;
    canvas=el("canvas","cone-view-canvas");canvas.tabIndex=0;canvas.setAttribute("aria-label",t("הדמיית הקונוס. גררו לסיבוב, או השתמשו במקשי החצים.","Cone preview. Drag to rotate, or use arrow keys."));
    const controls=el("div","cone-view-tools"),minus=button("cone-view-tool",t("הקטנה","Zoom out"),"−",()=>setZoom(zoom-.15)),plus=button("cone-view-tool",t("הגדלה","Zoom in"),"+",()=>setZoom(zoom+.15)),resetBtn=button("cone-view-tool cone-view-reset",t("אפס תצוגה","Reset view"),t("איפוס","Reset"),reset);
    zoomLabel=el("span","cone-view-zoom","100%");controls.append(minus,zoomLabel,plus,resetBtn);
    notice=el("div","cone-view-note",t("הדמיית תלת־ממד משוערת · גררו לסיבוב","Approximate 3D preview · drag to rotate"));
    panel.append(canvas,controls,notice);media.append(panel,tabs);
    canvas.addEventListener("pointerdown",e=>{e.preventDefault();canvas.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){drag=[e.clientX,e.clientY];pinch=0;}else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;}});
    canvas.addEventListener("pointermove",e=>{if(!pointers.has(e.pointerId))return;e.preventDefault();pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0)setZoom(zoom*d/pinch);pinch=d;}else if(drag){yaw+=(e.clientX-drag[0])*.012;pitch=clamp(pitch+(e.clientY-drag[1])*.009,-.7,.7);drag=[e.clientX,e.clientY];schedule();}});
    const end=e=>{pointers.delete(e.pointerId);pinch=0;drag=pointers.size===1?[...pointers.values()][0]:null;};
    canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("lostpointercapture",end);
    canvas.addEventListener("wheel",e=>{e.preventDefault();setZoom(zoom-e.deltaY*.001);},{passive:false});
    canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){yaw+=e.key==="ArrowLeft"?-.2:.2;e.preventDefault();schedule();}else if(e.key==="ArrowUp"||e.key==="ArrowDown"){pitch=clamp(pitch+(e.key==="ArrowUp"?.15:-.15),-.7,.7);e.preventDefault();schedule();}else if(e.key==="+"||e.key==="-"){setZoom(zoom+(e.key==="+"?.15:-.15));e.preventDefault();}});
    if(window.ResizeObserver)new ResizeObserver(schedule).observe(canvas);else window.addEventListener("resize",schedule);
  }
  function setMode(next){
    if(!active)return;
    if(next==="model"&&!renderer&&!failed){
      try{renderer=webgl(canvas);}
      catch{
        // WebGL-disabled devices use a smaller, software-rendered version of the same mesh.
        if(canvas.getContext("2d")){try{renderer=software(canvas);}catch{failed=true;}}
        else{failed=true;}
      }
    }
    if(next==="model"&&failed){modelBtn.textContent=t("360° לא זמין","360° unavailable");modelBtn.disabled=true;next="photo";}
    mode=next;panel.hidden=mode!=="model";media.classList.toggle("cone-model-active",mode==="model");
    photoBtn.setAttribute("aria-pressed",String(mode==="photo"));modelBtn.setAttribute("aria-pressed",String(mode==="model"));
    if(mode==="model")schedule();
  }
  function sync(product,newColor){
    if(product.id!=="spiral-cone"){close();tabs?.remove();panel?.remove();media.classList.remove("cone-view-enabled","cone-model-active");return;}
    const wasActive=active;active=true;color=newColor||"לבן";
    if(!tabs){build();}else if(!tabs.isConnected){media.append(panel,tabs);}
    media.classList.add("cone-view-enabled");
    if(!wasActive)reset();
    setMode(wasActive?mode:"photo");
  }
  function close(){active=false;mode="photo";if(frame){cancelAnimationFrame(frame);frame=0;}pointers.clear();drag=null;pinch=0;panel&&(panel.hidden=true);media.classList.remove("cone-model-active");}
  window.coneViewer={sync,close};
})();