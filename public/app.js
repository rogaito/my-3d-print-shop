const $ = (s) => document.querySelector(s);
const grid = $("#product-grid");
const search = $("#search");
const categoriesEl = $("#categories");
const empty = $("#empty-state");
const resultCount = $("#result-count");
const cartDrawer = $("#cart");
const cartItems = $("#cart-items");
const productModal = $("#product-modal");
const productModalMedia = $("#product-modal-media");
const productModalTitle = $("#product-modal-title");
const productModalCategory = $("#product-modal-category");
const productModalDescription = $("#product-modal-description");
const productModalPrice = $("#product-modal-price");
const productModalTotal = $("#product-modal-total");
const productModalAdd = $("#product-modal-add");
const productQty = $("#product-qty");
const productQtyMinus = $("#product-qty-minus");
const productQtyPlus = $("#product-qty-plus");
const productColors = $("#product-colors");
const productColorWrap = $("#product-color-wrap");
const checkoutModal = $("#checkout-modal");
const customerForm = $("#customer-form");
const checkoutPaymentTotal = $("#checkout-payment-total");
const checkoutTotalStep1 = $("#checkout-total-step1");
const paymentOrderSummary = $("#payment-order-summary");
const successSummary = $("#success-summary");
let checkoutCustomer = null;

let activeProductId = null;
let selectedProductColor = "";
let selectedCategory = "הכל";
function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
  catch { return fallback; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* keep the current session usable */ }
}
let cart = normalizeCart(readStorage("3d-cart", []));

function productById(id) {
  return PRODUCTS.find(p => p.id === id);
}

function defaultColor(id) {
  const p = productById(id);
  return p && Array.isArray(p.colors) && p.colors.length ? p.colors[0] : "";
}

function imageForColor(product, color) {
  return product?.images?.[color] || product?.image || "";
}

function installProductImageFallback(img, product) {
  if (!img || !product) return;
  const onError = () => {
    const fallback = product.image || "";
    const current = img.getAttribute("src") || "";
    if (fallback && current !== fallback) {
      img.setAttribute("src", fallback);
      return;
    }

    const placeholder = document.createElement("div");
    placeholder.className = img.classList.contains("product-color-image")
      ? "product-image-fallback product-modal-fallback"
      : img.closest(".hero-real-card")
        ? "product-image-fallback hero-product-fallback"
        : "product-image-fallback";
    placeholder.innerHTML = `<span>3D</span><strong>${escapeHtml(product.name)}</strong>`;
    img.replaceWith(placeholder);
  };
  img.addEventListener("error", onError);
  if (img.complete && img.getAttribute("src") && !img.naturalWidth) onError();
}

// Recolor only the product, keeping the original image composition and surroundings.
const galleryColorPaths = {
  "home-tray-set-1": [
    "M9 72 Q8 66 13 62 L13 42 Q14 24 29 24 Q43 23 44 41 Q51 38 56 45 L60 42 L60 37 Q58 35 62 35 Q71 37 74 35 L75 36 L74 42 Q80 47 81 61 Q90 67 90 74 Q90 89 51 90 Q10 90 9 76 Z"
  ],
  "home-tray-set-2": [
    "M11 62 Q11 55 16 51 L16 35 Q16 18 32 18 Q45 17 49 34 Q54 32 59 37 L58 40 L58 38 Q64 40 72 38 L72 42 Q79 48 79 55 Q87 61 87 72 Q86 91 50 92 Q12 92 11 70 Z"
  ],
  "home-tray-set-3": [
    "M3 74 Q2 66 7 61 L7 34 Q8 14 23 13 Q43 12 48 30 Q56 29 62 35 L62 29 Q72 31 80 28 L81 31 L81 36 Q90 43 89 60 Q97 66 96 75 Q97 96 50 96 Q4 96 3 77 Z"
  ],
  "ribbed-planter-1": ["M21.5 47 Q21 43 27 43 Q40 39 57 43 Q73 44 73 49 L72.8 84 Q73 95 47 96 Q22 96 21.5 86 Z"],
  "ribbed-planter-2": ["M23.5 44 Q24 37 32 36 Q54 35 70 44 L73 48 L73 79 Q73 91 59 95 Q48 98 35 93 Q24 89 24 80 Z"],
  "ribbed-planter-3": ["M18.5 40 Q18 35 26 35 Q52 31 78 36 L81.3 40 L81 83 Q80 95 50 96 Q19 94 19 85 Z"],
  "spiral-cone-1": [
    "M14 78 Q13 76 15 69 Q17 63 17 59 Q20 55 19 50 Q23 43 23 36 L28 25 Q30 22 31 26 L33 24 Q36 25 37 35 Q40 49 45 61 Q49 72 50 79 Q49 84 32 84 Q15 84 14 78 Z",
    "M53 74 Q51 72 55 70 L60 65 Q51 67 54 63 L60 56 Q54 57 56 52 L61 46 Q56 48 59 43 L65 34 Q61 35 63 29 Q66 23 69 17 Q70 16 71 19 Q77 45 80 60 Q84 72 79 79 Q76 83 72 77 Q69 78 63 80 Q60 80 60 77 L65 73 Q57 77 53 74 Z"
  ],
  "spiral-cone-2": [
    "M18 61 Q16 56 19 51 Q21 47 22 40 Q26 34 25 30 Q27 21 30 13 Q32 9 33 13 L35 12 Q37 13 39 22 Q43 37 47 47 Q51 56 51 61 Q49 68 34 69 Q20 69 18 61 Z",
    "M51 77 Q50 72 57 68 Q49 69 51 65 L59 58 Q51 59 53 54 L59 48 Q53 48 57 43 L61 36 Q58 36 60 32 Q64 25 67 24 Q69 25 69 29 Q73 44 78 59 Q82 71 80 81 Q78 90 73 88 Q69 85 68 82 Q60 87 56 86 Q54 85 60 79 Q53 81 51 77 Z"
  ],
  "spiral-cone-3": [
    "M5 81 Q4 77 7 71 Q10 65 10 60 Q12 56 12 52 Q15 43 15 39 Q17 31 19 21 L22 13 Q24 11 25 15 L28 13 Q30 14 32 25 Q37 41 43 57 Q48 72 50 82 Q50 90 30 90 Q8 91 5 81 Z",
    "M55 82 Q53 79 60 74 L66 70 Q55 73 55 69 Q55 66 63 61 L69 56 Q58 59 60 54 L69 45 Q62 48 63 44 L69 35 Q66 37 68 31 Q70 27 72 19 L78 6 Q79 4 80 7 Q86 33 91 49 Q95 63 94 80 Q92 91 86 90 Q82 88 79 82 Q72 88 65 89 Q62 88 67 82 L72 77 Q60 84 55 82 Z"
  ]
};
const coneOpenings = {
  "spiral-cone-1": ["M29 79 Q35 74 39 67 Q40 71 38 74 Q34 77 29 79 Z","M44.4 78 Q46 75 46.7 71 Q46.6 75.6 44.4 78 Z","M16.2 74 Q18.5 71 23 69 Q25 70 27 72 Q20 75 16.2 74 Z"],
  "spiral-cone-2": ["M24 62.8 Q32 57 38 51 Q40 51.5 42 52 Q39 58 32 61 Q27 63 24 62.8 Z","M42 62 Q46 56 47 48 Q47 55 44 59 Z","M19.7 53.6 Q23 54 26 54.4 L27 55.4 Q22 56 19.7 53.6 Z"],
  "spiral-cone-3": ["M18 87 Q28 79 33 73 Q31 79 25 83 Q21 86 18 87 Z","M40 87 Q44 80 45 73 Q45 80 42 84 Z"]
};
const trayCandleWax = {
  "home-tray-set-1": [44.6,65,7.1,2.3,44.8,61.7],
  "home-tray-set-2": [39.2,60.6,6.7,2.5,39.4,57.4],
  "home-tray-set-3": [38,64,9.3,2.9,39,60]
};
// Color samples measured from the actual catalog photographs at six luminance percentiles.
// Separate values per product account for the different real materials and finishes.
const galleryReferencePalettes = {
  "home-tray-set": {
    "שחור":[[9,9,5],[20,19,15],[32,31,27],[45,45,43],[76,75,72],[91,90,88]],
    "לבן":[[173,170,165],[188,184,179],[201,198,194],[223,223,222],[239,239,240],[243,243,245]],
    "ורוד כהה":[[112,52,48],[126,65,61],[144,83,80],[189,129,128],[217,161,159],[227,174,172]],
    "שמנת":[[159,127,90],[178,147,112],[195,169,138],[226,208,187],[245,231,213],[250,236,220]],
    "זית":[[53,51,23],[66,63,34],[82,79,49],[121,119,83],[137,134,95],[146,143,109]]
  },
  "ribbed-planter": {
    "שחור":[[7,7,7],[10,10,10],[25,24,25],[36,35,36],[52,51,51],[59,58,58]],
    "לבן":[[185,179,172],[197,191,185],[215,210,206],[236,231,230],[245,241,239],[246,242,241]],
    "ורוד כהה":[[115,54,54],[123,60,61],[153,83,84],[180,106,109],[203,131,134],[212,142,145]],
    "שמנת":[[177,154,123],[185,163,133],[211,191,165],[228,211,189],[237,221,202],[243,227,209]],
    "זית":[[50,52,25],[57,60,30],[87,89,51],[117,118,75],[136,138,93],[144,145,101]]
  },
  "spiral-cone": {
    "שחור":[[1,3,8],[2,3,8],[5,9,18],[26,33,44],[54,66,79],[74,89,105]],
    "לבן":[[135,126,109],[158,151,137],[181,181,175],[203,211,214],[220,230,234],[231,240,244]],
    "צהוב":[[210,159,12],[219,174,18],[218,192,45],[222,209,83],[236,228,101],[243,235,108]],
    "קשת":[[3,2,3],[3,3,4],[49,38,48],[104,78,125],[150,110,159],[176,130,176]],
    "קשת-ימין":[[2,3,7],[3,5,11],[28,37,26],[104,111,64],[122,136,97],[120,154,131]]
  }
};
const galleryPercentiles = [.05,.20,.50,.80,.95,.99];
function galleryToneTable(hist,palette) {
  const total=hist.reduce((sum,v)=>sum+v,0);
  const table=[];let count=0;
  for(let l=0;l<256;l++){
    const q=total?(count+hist[l]/2)/total:l/255;
    count+=hist[l];
    let j=0;
    while(j<galleryPercentiles.length-2 && q>galleryPercentiles[j+1])j++;
    const t=Math.max(-.33,Math.min(1.25,(q-galleryPercentiles[j])/(galleryPercentiles[j+1]-galleryPercentiles[j])));
    table.push(palette[j].map((v,k)=>Math.max(0,Math.min(255,Math.round(v+(palette[j+1][k]-v)*t)))));
  }
  return table;
}
const galleryColorCache = new Map();
function renderGalleryColor(src,color) {
  const key = src + "|" + color;
  const name = src.split("/").pop().split(".")[0];
  const paths = galleryColorPaths[name];
  const productId=name.replace(/-\d+$/,"");
  const reference=galleryReferencePalettes[productId];
  if (!paths || !reference?.[color]) return Promise.resolve(src);
  if (galleryColorCache.has(key)) return galleryColorCache.get(key);
  const result = new Promise((resolve,reject) => {
    const im = new Image();
    im.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1,800 / Math.max(im.naturalWidth,im.naturalHeight));
        canvas.width=Math.round(im.naturalWidth*scale);canvas.height=Math.round(im.naturalHeight*scale);
        const w=canvas.width,h=canvas.height;
        const ctx=canvas.getContext("2d",{willReadFrequently:true});
        ctx.drawImage(im,0,0,w,h);
        const original=ctx.getImageData(0,0,w,h);
        const mask=document.createElement("canvas");mask.width=w;mask.height=h;
        const m=mask.getContext("2d",{willReadFrequently:true});
        m.scale(w/100,h/100);m.fillStyle="white";
        paths.forEach(path=>m.fill(new Path2D(path)));
        if(coneOpenings[name]){
          m.globalCompositeOperation="destination-out";
          coneOpenings[name].forEach(path=>m.fill(new Path2D(path)));
        }
        const wax=trayCandleWax[name];
        if(wax){
          m.globalCompositeOperation="destination-out";
          m.beginPath();m.ellipse(wax[0],wax[1],wax[2],wax[3],0,0,Math.PI*2);m.fill();
          m.beginPath();m.ellipse(wax[4],wax[5],.65,2.1,0,0,Math.PI*2);m.fill();
        }
        const md=m.getImageData(0,0,w,h).data;
        m.globalCompositeOperation="source-over";m.strokeStyle="white";m.lineWidth=1.9;m.lineJoin="round";
        paths.forEach(path=>m.stroke(new Path2D(path)));
        const extended=m.getImageData(0,0,w,h).data;
        const d=original.data;
        const planter=name.startsWith("ribbed"),cone=name.startsWith("spiral");
        const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
        const weights=new Uint8Array(w*h);
        const hist=[new Uint32Array(256),new Uint32Array(256)];
        const split=color==="קשת";
        const group=p=>split && p%w>=w*.51 ? 1 : 0;
        for(let i=0;i<d.length;i+=4){
          if(!extended[i+3])continue;
          const r=d[i],g=d[i+1],b=d[i+2],lum=.2126*r+.7152*g+.0722*b;
          let alpha=md[i+3]/255;
          // Preserve plants, dried flowers, visible background and candle flame.
          const warm=r-b;
          if(!md[i+3]){
            alpha=extended[i+3]/255*(1-smooth(14,34,warm))*smooth(100,170,lum);
          }
          alpha*=1-smooth(cone?63:planter?48:46,cone?93:planter?75:74,warm);
          if(planter)alpha*=1-smooth(2,14,g-r);
          if(planter)alpha*=smooth(45,90,lum);
          if(alpha<.02)continue;
          const p=i/4;weights[p]=Math.round(alpha*255);
          if(alpha>=.8)hist[group(p)][Math.round(lum)]++;
        }
        const tables=[galleryToneTable(hist[0],reference[color]),split?galleryToneTable(hist[1],reference["קשת-ימין"]):null];
        for(let p=0;p<weights.length;p++){
          if(!weights[p])continue;
          const i=p*4,alpha=weights[p]/255;
          const lum=Math.round(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);
          const rgb=tables[group(p)][lum];
          for(let c=0;c<3;c++)d[i+c]=Math.round(d[i+c]*(1-alpha)+rgb[c]*alpha);
        }
        ctx.putImageData(original,0,0);
        resolve(canvas.toDataURL("image/webp",.88));
      }catch(error){reject(error);}
    };
    im.onerror=reject;im.src=src;
  });
  galleryColorCache.set(key,result);
  result.catch(()=>galleryColorCache.delete(key));
  if(galleryColorCache.size>36)galleryColorCache.delete(galleryColorCache.keys().next().value);
  return result;
}

let galleryRenderId = 0;
let galleryIndex = 0;
let galleryItems = [];
let galleryProduct = null;
let galleryColor = "";
let galleryTouch = null;

function showGalleryImage(index) {
  if (!galleryItems.length) return;
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  const img = productModalMedia.querySelector("img.product-color-image");
  const english = document.documentElement.lang === "en";
  img.alt = galleryProduct.name + (galleryColor ? " - " + galleryColor : "") + (galleryIndex ? (english ? " – illustrative image" : " – תמונה להמחשה") : "");
  const request = ++galleryRenderId;
  const selectedColor = galleryColor;
  const needsTint = galleryIndex > 0 && selectedColor;
  img.style.visibility = "";
  if (needsTint) {
    img.style.visibility = "hidden";
    img.setAttribute("aria-busy","true");
    renderGalleryColor(item, selectedColor).then(src => {
      if (request !== galleryRenderId || !img.isConnected) return;
      img.src = src;
      img.style.visibility = "";
      img.removeAttribute("aria-busy");
    }).catch(() => {
      if (request !== galleryRenderId || !img.isConnected) return;
      showGalleryImage(0);
    });
  } else {
    img.removeAttribute("aria-busy");
    img.src = item;
  }
  const caption = productModalMedia.querySelector(".gallery-caption");
  caption.hidden = galleryIndex === 0;
  caption.textContent = english ? "Illustrative image" : "תמונה להמחשה";
  const dots = productModalMedia.querySelectorAll(".gallery-dot");
  dots.forEach((dot,i) => { dot.classList.toggle("active", i === galleryIndex); dot.setAttribute("aria-current",i === galleryIndex ? "true":"false"); });
  productModalMedia.querySelector(".gallery-counter").textContent = (galleryIndex + 1) + " / " + galleryItems.length;
}

function updateProductImage(product, color, keepAngle = false) {
  const src = imageForColor(product, color);
  if (!src) {
    productModalMedia.innerHTML = `<div class="product-image-fallback product-modal-fallback"><span>3D</span><strong>${escapeHtml(product.name)}</strong></div>`;
    return;
  }
  const previousIndex = keepAngle && galleryProduct?.id === product.id ? galleryIndex : 0;
  galleryProduct = product;
  galleryColor = color;
  galleryItems = [src, ...(product.gallery || [])];
  if (keepAngle && productModalMedia.querySelector(".product-gallery")) {
    showGalleryImage(previousIndex);
    return;
  }
  galleryIndex = 0;
  const english = document.documentElement.lang === "en";
  const gallery = document.createElement("div");
  gallery.className = "product-gallery";
  gallery.setAttribute("data-no-translate","");
  const stage = document.createElement("div");
  stage.className = "gallery-stage";
  const img = document.createElement("img");
  img.className = "product-color-image";
  img.decoding = "async";
  img.draggable = false;
  img.addEventListener("error", () => {
    if (galleryIndex !== 0) showGalleryImage(0);
    else if (img.getAttribute("src") !== product.image) img.src = product.image;
  });
  stage.appendChild(img);
  const controls = document.createElement("div");
  controls.className = "gallery-controls";
  const dots = document.createElement("div");
  dots.className = "gallery-dots";
  galleryItems.forEach((_,i) => {
    const dot = document.createElement("button");
    dot.className = "gallery-dot";
    dot.type = "button";
    dot.setAttribute("aria-label",(english ? "Image " : "תמונה ") + (i+1));
    dot.addEventListener("click", () => showGalleryImage(i));
    dots.appendChild(dot);
  });
  for (const [delta,cls,symbol,label] of [[-1,"gallery-prev","›",english?"Previous image":"תמונה קודמת"],[1,"gallery-next","‹",english?"Next image":"תמונה הבאה"]]) {
    const control = document.createElement("button");
    control.className = "gallery-arrow " + cls;
    control.type = "button";
    control.textContent = symbol;
    control.setAttribute("aria-label",label);
    control.addEventListener("click", () => showGalleryImage(galleryIndex + delta));
    stage.appendChild(control);
  }
  const counter = document.createElement("span");
  counter.className = "gallery-counter";
  const caption = document.createElement("span");
  caption.className = "gallery-caption";
  caption.setAttribute("aria-live","polite");
  controls.append(counter,dots,caption);
  gallery.append(stage,controls);
  productModalMedia.replaceChildren(gallery);
  stage.addEventListener("touchstart",e => { const t=e.changedTouches[0]; galleryTouch={x:t.clientX,y:t.clientY}; },{passive:true});
  stage.addEventListener("touchend",e => {if(!galleryTouch)return; const t=e.changedTouches[0]; const dx=t.clientX-galleryTouch.x,dy=t.clientY-galleryTouch.y;galleryTouch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)showGalleryImage(galleryIndex+(dx>0?-1:1));},{passive:true});
  stage.addEventListener("touchcancel",()=>{galleryTouch=null;},{passive:true});
  gallery.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();showGalleryImage(galleryIndex+(e.key==="ArrowLeft"?1:-1));}});
  showGalleryImage(0);
}

function normalizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  if (raw.length && typeof raw[0] === "string") {
    const counts = {};
    raw.forEach(id => counts[id] = (counts[id] || 0) + 1);
    return Object.entries(counts).map(([id, qty]) => ({
      id,
      qty: Math.min(9, qty),
      color: defaultColor(id)
    }));
  }
  return raw
    .filter(x => x && x.id && productById(x.id))
    .map(x => {
      const product = productById(x.id);
      return {
        id: x.id,
        qty: Math.min(9, Math.max(1, Number(x.qty) || 1)),
        color: product?.colors?.includes(x.color) ? x.color : defaultColor(x.id)
      };
    });
}

document.title = SITE_SETTINGS.pageTitle;
$("#brand-name").textContent = SITE_SETTINGS.businessName;
$("#footer-brand").textContent = SITE_SETTINGS.businessName;
$("#year").textContent = new Date().getFullYear();

function waLink(message) {
  return `https://wa.me/${SITE_SETTINGS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function initRealHeroProducts() {
  document.querySelectorAll("[data-hero-image]").forEach(img => {
    const product = productById(img.dataset.heroImage);
    if (!product) return;
    // Use the product's stable default image in the hero. Some alternate
    // colour images are much smaller and can render partially on mobile.
    const preferredColor = {
      "home-tray-set":"שחור",
      "ribbed-planter":"שחור",
      "spiral-cone":"לבן",
      "cool-desk-animal":""
    }[product.id] || defaultColor(product.id);
    const src = imageForColor(product, preferredColor);
    installProductImageFallback(img, product);
    if (src && img.getAttribute("src") !== src) img.src = src;
  });

  document.querySelectorAll("[data-hero-product]").forEach(button => {
    button.addEventListener("click", () => openProductModal(button.dataset.heroProduct));
  });
}

const categories = ["הכל", ...new Set(PRODUCTS.map(p => p.category))];
categories.forEach(cat => {
  const b = document.createElement("button");
  b.className = "chip";
  b.textContent = cat;
  b.dataset.cat = cat;
  b.addEventListener("click", () => {
    selectedCategory = cat;
    document.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x.dataset.cat === cat));
    renderProducts();
  });
  categoriesEl.appendChild(b);
});
document.querySelector(".chip")?.classList.add("active");

const searchableProducts = new Map(PRODUCTS.map(p => [p.id, `${p.name} ${p.description} ${p.category} ${(p.colors || []).join(" ")} ${[p.name,p.description,p.category,...(p.colors||[])].map(v=>window.shopTranslate?.(v)||v).join(" ")}`.toLowerCase()]));
const productCards = new Map();
function productMatches(p, term) {
  const byCat = selectedCategory === "הכל" || p.category === selectedCategory;
  const byText = !term || searchableProducts.get(p.id).includes(term);
  return byCat && byText;
}

function renderProducts() {
  const term = search.value.trim().toLowerCase();
  const products = PRODUCTS.filter(p => productMatches(p, term));
  empty.hidden = products.length !== 0;
  resultCount.textContent = `${products.length} מוצרים`;
  const visibleIds = new Set(products.map(p => p.id));
  if (productCards.size) {
    productCards.forEach((card, id) => { card.hidden = !visibleIds.has(id); });
    return;
  }
  const fragment = document.createDocumentFragment();
  PRODUCTS.forEach(p => {
    const card = document.createElement("article");
    card.className = "product-card";
    const cardImage = imageForColor(p, defaultColor(p.id));
    const media = cardImage
      ? `<img src="${cardImage}" alt="${p.name}" class="product-image" loading="lazy" decoding="async" width="400" height="300">`
      : `<div class="product-placeholder" aria-hidden="true"><span>3D</span></div>`;

    card.setAttribute("tabindex","0");
    card.setAttribute("role","button");
    card.setAttribute("aria-label", `פתח פרטים על ${p.name}`);
    card.innerHTML = `
      ${media}
      <div class="product-content">
        <span class="category">${p.category}</span>
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <div class="product-bottom">
          <strong>${formatPrice(p.priceValue)}</strong>
          <span class="card-action" aria-hidden="true">לפרטים</span>
        </div>
      </div>`;
    installProductImageFallback(card.querySelector("img.product-image"), p);
    card.addEventListener("click", () => openProductModal(p.id));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProductModal(p.id);
      }
    });
    card.hidden = !visibleIds.has(p.id);
    productCards.set(p.id, card);
    fragment.appendChild(card);
  });
  grid.appendChild(fragment);
}

function clampQty(value) {
  return Math.min(9, Math.max(1, Number(value) || 1));
}

function formatPrice(value) {
  return Number.isFinite(value) ? "₪" + value : "מחיר לא הוגדר";
}

function updateProductModalPrice() {
  const p = productById(activeProductId);
  if (!p || !Number.isFinite(p.priceValue)) {
    productModalPrice.textContent = "מחיר לא הוגדר";
    productModalTotal.hidden = true;
    return;
  }
  const qty = clampQty(productQty.value);
  productQty.value = qty;
  productModalPrice.textContent = "₪" + p.priceValue;
  productModalTotal.hidden = qty === 1;
  productModalTotal.textContent = (document.documentElement.lang === "en" ? "Total: " : "סה״כ: ") + "₪" + (p.priceValue * qty);
}

function renderColorOptions(p) {
  const colors = Array.isArray(p.colors) ? p.colors : [];
  productColorWrap.hidden = colors.length === 0;
  productColors.innerHTML = "";
  selectedProductColor = colors[0] || "";

  colors.forEach((color, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-choice color-" + ({
      "שחור":"black","לבן":"white","ורוד":"pink","כחול":"blue","ירוק זית":"olive","ורוד כהה":"pink-dark","שמנת":"cream","זית":"olive","צהוב":"yellow","קשת":"rainbow"
    }[color] || "default") + (index === 0 ? " active" : "");
    button.innerHTML = `<span class="color-dot" aria-hidden="true"></span><span>${color}</span>`;
    button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    button.addEventListener("click", () => {
      const card = productModal.querySelector(".product-modal-card");
      const scrollTop = card?.scrollTop;
      selectedProductColor = color;
      updateProductImage(p, color, true);
      productColors.querySelectorAll(".color-choice").forEach(x => {
        const active = x === button;
        x.classList.toggle("active", active);
        x.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (card && card.scrollTop !== scrollTop) card.scrollTop = scrollTop;
    });
    productColors.appendChild(button);
  });
}

function openProductModal(id) {
  const p = productById(id);
  if (!p) return;
  activeProductId = id;
  productModalTitle.textContent = p.name;
  productModalCategory.textContent = p.category;
  productModalDescription.textContent = p.description;
  productModalAdd.disabled = !Number.isFinite(p.priceValue);
  productModalAdd.textContent = Number.isFinite(p.priceValue) ? "הוספה לסל" : "יש לעדכן מחיר";
  productQty.value = 1;
  renderColorOptions(p);
  updateProductImage(p, selectedProductColor);
  updateProductModalPrice();
  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden","false");
  document.body.classList.add("no-scroll");
}

function closeProductModal() {
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden","true");
  document.body.classList.remove("no-scroll");
  activeProductId = null;
}

productQtyMinus.addEventListener("click", () => {
  productQty.value = clampQty(Number(productQty.value) - 1);
  updateProductModalPrice();
});
productQtyPlus.addEventListener("click", () => {
  productQty.value = clampQty(Number(productQty.value) + 1);
  updateProductModalPrice();
});
productQty.addEventListener("input", updateProductModalPrice);
productQty.addEventListener("change", updateProductModalPrice);

$("#product-modal-close").addEventListener("click", closeProductModal);
productModal.addEventListener("click", e => {
  if (e.target === productModal) closeProductModal();
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (productModal.classList.contains("open")) closeProductModal();
  else if (checkoutModal?.classList.contains("open")) closeCheckout();
  else if (cartDrawer.classList.contains("open")) closeCart();
});

productModalAdd.addEventListener("click", () => {
  if (!activeProductId) return;
  const id = activeProductId;
  const qty = clampQty(productQty.value);
  const color = selectedProductColor || defaultColor(id);
  closeProductModal();
  addToCart(id, qty, color);
});

function addToCart(id, qty = 1, color = defaultColor(id)) {
  const product = productById(id);
  if (!product || !Number.isFinite(product.priceValue)) return;
  const existing = cart.find(item => item.id === id && item.color === color);
  if (existing) existing.qty = Math.min(9, existing.qty + qty);
  else cart.push({id, qty: Math.min(9, qty), color});
  saveCart();
  openCart();
}

function saveCart() {
  writeStorage("3d-cart", cart);
  renderCart();
}

function cartSnapshot() {
  return cart
    .map(item => ({...item, product: productById(item.id)}))
    .filter(item => item.product);
}

function cartTotalValue() {
  return cartSnapshot().reduce((sum, item) => sum + ((Number(item.product.priceValue) || 0) * item.qty), 0);
}

const DELIVERY_FEE = 30;
const DISCOUNT_MIN_UNITS = 4;
const ORDER_DISCOUNT = 15;
function normalCartDiscount(){return cartUnitCount() >= DISCOUNT_MIN_UNITS ? Math.min(ORDER_DISCOUNT,cartTotalValue()) : 0;}
function discountLabel(){return 'הנחת 4 מוצרים ומעלה';}
function cartUnitCount() {
  return cartSnapshot().reduce((sum, item) => sum + item.qty, 0);
}
function cartDiscountValue() {
  return normalCartDiscount();
}
function discountedCartTotal() {
  return cartTotalValue() - cartDiscountValue();
}
function discountSummaryLine() {
  const discount = cartDiscountValue();
  return discount ? `<div class="payment-summary-line payment-discount-line">
    <div><strong>${discountLabel()}</strong></div>
    <b>−₪${discount}</b>
  </div>` : "";
}

function selectedDeliveryMethod() {
  return document.querySelector('input[name="delivery"]:checked')?.value || "משלוח";
}

function deliveryFeeValue() {
  return selectedDeliveryMethod() === "משלוח" ? DELIVERY_FEE : 0;
}

function checkoutGrandTotal() {
  return discountedCartTotal() + deliveryFeeValue();
}

function setCheckoutStep(step) {
  document.querySelectorAll("[data-checkout-step]").forEach(pane => {
    const active = Number(pane.dataset.checkoutStep) === step;
    pane.hidden = !active;
    pane.classList.toggle("active", active);
  });
  document.querySelectorAll("[data-step-indicator]").forEach(indicator => {
    indicator.classList.toggle("active", Number(indicator.dataset.stepIndicator) <= step);
  });
  checkoutModal?.classList.toggle("payment-mode", step === 2);
  checkoutModal?.querySelector(".checkout-card")?.setAttribute("aria-labelledby", step === 2 ? "payment-page-title" : step === 3 ? "checkout-summary-title" : "checkout-title");
  checkoutModal?.classList.toggle("success-mode", step === 3);
}

function renderPaymentSummary() {
  const items = cartSnapshot();
  const shipping = deliveryFeeValue();
  paymentOrderSummary.innerHTML = items.map(item => `
    <div class="payment-summary-line payment-product-line">
      <img class="payment-product-thumb" src="${escapeHtml(imageForColor(item.product, item.color))}" alt="" width="64" height="64" loading="lazy" decoding="async">
      <div>
        <strong>${escapeHtml(item.product.name)}</strong>
        ${item.color ? `<span>${escapeHtml(item.color)} · כמות ${item.qty}</span>` : `<span>כמות ${item.qty}</span>`}
      </div>
      <b>₪${item.product.priceValue * item.qty}</b>
    </div>
  `).join("") + discountSummaryLine() + `
    <div class="payment-summary-line payment-shipping-line">
      <div>
        <strong>${selectedDeliveryMethod() === "משלוח" ? "משלוח" : "איסוף עצמי"}</strong>
        <span>${selectedDeliveryMethod() === "משלוח" ? "משלוח לכתובת" : "ללא דמי משלוח"}</span>
      </div>
      <b>₪${shipping}</b>
    </div>
  `;
  paymentOrderSummary.querySelectorAll(".payment-product-thumb").forEach(img => {
    const hideBroken = () => { img.style.visibility = "hidden"; };
    img.addEventListener("error", hideBroken, {once:true});
    if (img.complete && !img.naturalWidth) hideBroken();
  });

  const productsTotal = cartTotalValue();
  const grandTotal = checkoutGrandTotal();
  checkoutTotalStep1.textContent = "₪" + productsTotal;
  const discountStep1 = $("#checkout-discount-step1");
  const discountAmount = cartDiscountValue();
  discountStep1.hidden = !discountAmount;
  $("#checkout-discount-value").textContent = "−₪" + discountAmount;
  discountStep1.querySelector("span").textContent=discountLabel();
  const shippingStep1 = $("#checkout-shipping-step1");
  const grandTotalStep1 = $("#checkout-grand-total-step1");
  if (shippingStep1) shippingStep1.textContent = "₪" + shipping;
  if (grandTotalStep1) grandTotalStep1.textContent = "₪" + grandTotal;
  checkoutPaymentTotal.textContent = "₪" + grandTotal;
}

function renderSuccessSummary() {
  const items = cartSnapshot();
  const shipping = deliveryFeeValue();
  const grandTotal = checkoutGrandTotal();
  const customer = checkoutCustomer || {};

  successSummary.innerHTML = `
    <div class="payment-summary-line">
      <div>
        <strong>פרטי לקוח</strong>
        <span data-no-translate>${escapeHtml(customer.name || "")} · ${escapeHtml(customer.phone || "")}</span>
        <span data-no-translate>${escapeHtml(customer.city || "")}${customer.address ? " · " + escapeHtml(customer.address) : ""}</span>
      </div>
    </div>
    ${items.map(item => `
      <div class="payment-summary-line">
        <div>
          <strong>${escapeHtml(item.product.name)}</strong>
          <span>${item.color ? escapeHtml(item.color) + " · " : ""}כמות ${item.qty}</span>
        </div>
        <b>₪${item.product.priceValue * item.qty}</b>
      </div>
    `).join("")}
    ${discountSummaryLine()}
    <div class="payment-summary-line">
      <div>
        <strong>${selectedDeliveryMethod() === "משלוח" ? "משלוח" : "איסוף עצמי"}</strong>
        <span>${selectedDeliveryMethod() === "משלוח" ? "דמי משלוח" : "ללא דמי משלוח"}</span>
      </div>
      <b>₪${shipping}</b>
    </div>
    <div class="payment-summary-line">
      <div><strong>סה״כ להזמנה</strong></div>
      <b>₪${grandTotal}</b>
    </div>
  `;
}

function openCheckout() {
  if (!cartSnapshot().length) return;
  closeCart();
  renderPaymentSummary();
  setCheckoutStep(1);
  checkoutModal.hidden = false;
  requestAnimationFrame(() => checkoutModal.classList.add("open"));
  checkoutModal.setAttribute("aria-hidden","false");
  document.body.classList.add("no-scroll");
  setTimeout(() => $("#customer-name")?.focus(), 180);
}

function closeCheckout() {
  if (!checkoutModal) return;
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden","true");
  setTimeout(() => {
    if (!checkoutModal.classList.contains("open")) checkoutModal.hidden = true;
  }, 180);
  document.body.classList.remove("no-scroll");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
}

function renderCart() {
  const items = cart
    .map((item, index) => ({...item, index, product: productById(item.id)}))
    .filter(item => item.product);

  const totalUnits = items.reduce((sum, item) => sum + item.qty, 0);
  const totalCost = items.reduce((sum, item) => sum + ((Number(item.product.priceValue) || 0) * item.qty), 0);
  $("#cart-count").textContent = totalUnits;
  $("#mobile-cart-count").textContent = totalUnits;
  cartItems.innerHTML = "";
  const discount = cartDiscountValue();
  $("#cart-total").textContent = "₪" + (totalCost - discount);
  $("#cart-discount-row").hidden = !discount;
  $("#cart-discount-original").textContent = "₪" + totalCost;
  $("#cart-discount-value").textContent = "−₪" + discount;
  const promo = $("#cart-promo");
  promo.hidden = !items.length;
  promo.textContent = discount ? "ההנחה הופעלה! חסכתם ₪15" : `הוסיפו עוד ${DISCOUNT_MIN_UNITS - totalUnits === 1 ? "יחידה אחת" : (DISCOUNT_MIN_UNITS - totalUnits) + " יחידות"} וקבלו ₪15 הנחה`;
  $("#cart-total-wrap").hidden = items.length === 0;

  if (!items.length) {
    cartItems.innerHTML = `<p class="cart-empty">הסל עדיין ריק. בחרו מוצרים שמעניינים אתכם.</p>`;
    return;
  }

  items.forEach(({product:p, qty, color, index}) => {
    const item = document.createElement("div");
    item.className = "cart-item";
    const cartImage = imageForColor(p, color);
    item.innerHTML = `
      ${cartImage ? `<img class="cart-item-thumb" loading="lazy" decoding="async" width="72" height="72" src="${cartImage}" alt="${escapeHtml(p.name)} בצבע ${escapeHtml(color)}">` : ""}
      <div class="cart-item-info">
        <strong>${p.name}</strong>
        ${color ? `<span class="cart-option">צבע שנבחר: <strong>${escapeHtml(color)}</strong></span>` : ""}
        <span class="cart-line-total">${formatPrice(p.priceValue)} × ${qty} = <strong>₪${p.priceValue * qty}</strong></span>
        <div class="cart-qty">
          <button data-dec="${index}" aria-label="הפחת כמות">−</button>
          <span aria-label="כמות">${qty}</span>
          <button data-inc="${index}" aria-label="הגדל כמות">+</button>
        </div>
      </div>
      <button class="remove-item" aria-label="הסר ${p.name}" data-remove="${index}">✕</button>`;
    installProductImageFallback(item.querySelector("img.cart-item-thumb"), p);
    cartItems.appendChild(item);
  });

  document.querySelectorAll("[data-dec]").forEach(btn => btn.addEventListener("click", () => {
    const i = Number(btn.dataset.dec);
    const item = cart[i];
    if (!item) return;
    if (item.qty <= 1) cart.splice(i, 1);
    else item.qty -= 1;
    saveCart();
  }));
  document.querySelectorAll("[data-inc]").forEach(btn => btn.addEventListener("click", () => {
    const i = Number(btn.dataset.inc);
    const item = cart[i];
    if (!item) return;
    item.qty = Math.min(9, item.qty + 1);
    saveCart();
  }));
  document.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => {
    cart.splice(Number(btn.dataset.remove), 1);
    saveCart();
  }));
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  setQuickNavActive($("#mobile-cart"));
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

$("#cart-open").addEventListener("click", openCart);
$("#mobile-cart").addEventListener("click", () => {
  if (productModal.classList.contains("open")) closeProductModal();
  openCart();
});
$("#cart-close").addEventListener("click", closeCart);
cartDrawer.addEventListener("click", e => { if (e.target === cartDrawer) closeCart(); });
$("#clear-cart").addEventListener("click", () => { cart = []; saveCart(); });
$("#search-focus").addEventListener("click", () => {
  closeCart();
  search.scrollIntoView({behavior: "smooth", block: "center"});
  setTimeout(() => search.focus(), 300);
});
search.addEventListener("input", renderProducts);

const checkoutStartButton = $("#send-order");
checkoutStartButton?.addEventListener("click", e => {
  e.preventDefault();
  e.stopPropagation();
  openCheckout();
});

$("#whatsapp-order").addEventListener("click", () => {
  const items = cartSnapshot();
  if (!items.length) return;
  const totalCost = discountedCartTotal();
  const discount = cartDiscountValue();
  const discountText = discount ? `\n${discountLabel()}: −₪${discount}\n` : "";
  const list = items.map((item, i) =>
    `${i+1}. ${item.product.name} — ₪${item.product.priceValue} × ${item.qty} = ₪${item.product.priceValue * item.qty} — צבע: ${item.color}`
  ).join("\n");

  window.open(waLink(`שלום, אני רוצה להזמין את המוצרים הבאים:\n${list}\n${discountText}\nסה״כ עלות המוצרים: ₪${totalCost}\n\nאשמח להמשך הזמנה.`), "_blank");
});

document.querySelectorAll('input[name="delivery"]').forEach(radio => {
  radio.addEventListener("change", renderPaymentSummary);
});

customerForm?.addEventListener("submit", e => {
  e.preventDefault();
  if (!customerForm.reportValidity()) return;

  const data = new FormData(customerForm);
  checkoutCustomer = {
    name: String(data.get("name") || "").trim(),
    phone: String(data.get("phone") || "").trim(),
    city: String(data.get("city") || "").trim(),
    address: String(data.get("address") || "").trim(),
    delivery: String(data.get("delivery") || "משלוח"),
    notes: String(data.get("notes") || "").trim()
  };

  writeStorage("checkout-customer", checkoutCustomer);
  renderPaymentSummary();
  setCheckoutStep(2);
});

$("#checkout-confirm-order")?.addEventListener("click", () => {
  renderSuccessSummary();
  setCheckoutStep(3);
});

$("#checkout-back")?.addEventListener("click", () => setCheckoutStep(1));
$("#checkout-close")?.addEventListener("click", closeCheckout);
$("#success-close")?.addEventListener("click", closeCheckout);
checkoutModal?.addEventListener("click", e => {
  if (e.target === checkoutModal) closeCheckout();
});

const savedCustomer = readStorage("checkout-customer", null);
if (savedCustomer) {
  $("#customer-name").value = savedCustomer.name || "";
  $("#customer-phone").value = savedCustomer.phone || "";
  $("#customer-city").value = savedCustomer.city || "";
  $("#customer-address").value = savedCustomer.address || "";
  $("#customer-notes").value = savedCustomer.notes || "";
  const radio = document.querySelector(`input[name="delivery"][value="${savedCustomer.delivery || "משלוח"}"]`);
  if (radio) radio.checked = true;
}

document.querySelectorAll(".mobile-nav a").forEach(link => {
  link.addEventListener("click", () => {
    if (productModal.classList.contains("open")) closeProductModal();
    if (cartDrawer.classList.contains("open")) closeCart();
    setQuickNavActive(link);
  });
});

function setQuickNavActive(target) {
  document.querySelectorAll(".mobile-nav-btn").forEach(btn => btn.classList.remove("active"));
  if (target) target.classList.add("active");
}

const productsQuick = document.querySelector('.mobile-nav a[href="#products"]');
if (productsQuick) setQuickNavActive(productsQuick);

document.querySelectorAll(".faq-item").forEach(item => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    document.querySelectorAll(".faq-item").forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});

initRealHeroProducts();
renderProducts();
renderCart();