'use strict';
const $=(s,el=document)=>el.querySelector(s);
const E=(tag,attrs={},...children)=>{const n=document.createElement(tag); for(const [k,v] of Object.entries(attrs)) if(v!==null&&v!==undefined)n.setAttribute(k,v); for(const c of children.flat()) if(c!==null&&c!==undefined)n.append(c); return n;};
const act=(label,fn,cls='secondary')=>{const b=E('button',{class:cls,type:'button'},label);b.onclick=fn;return b;};
const validSlug=s=>/^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/.test(s);
const files=(m,base=location.href)=>{const u=new URL('menu.html',base);u.searchParams.set('id',m.slug);return u;};
const sizeLimit=2300000;
const str=(s,max=120)=>typeof s==='string'?s.trim().slice(0,max):'';
const imgOK=s=>typeof s==='string'&&s.length<150000&&(/^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(s)||/^art\/[a-z0-9-]+\.svg$/.test(s));
const assetURL=s=>imgOK(s)?s:'';
const priceFormat=(p,en)=>new Intl.NumberFormat(en?'en-EG':'ar-EG',{style:'currency',currency:'EGP',minimumFractionDigits:0,maximumFractionDigits:2}).format(p);
function clean(m,strict=true){
 if (!m || m.version!==1 || !Array.isArray(m.sections)) throw Error('ملف المنيو مش بالصيغة المطلوبة.');
 const s={version:1,slug:str(m.slug,48),nameAr:str(m.nameAr),nameEn:str(m.nameEn),introAr:str(m.introAr,240),introEn:str(m.introEn,240),color:/^#[0-9a-fA-F]{6}$/.test(m.color)?m.color:'#a84826',logo:assetURL(m.logo),hero:assetURL(m.hero),demo:m.demo===true,sections:[]};
 if(s.demo&&m.source==='https://lo2ma.restaurant/'){s.source=m.source;s.asOf='2026-12-17';}
 if(strict&&(!validSlug(s.slug)||!s.nameAr||!s.nameEn))throw Error('اكتب اسم المطعم باللغتين ومعرّف لينك من حروف إنجليزية صغيرة وأرقام وشرطة فقط.');
 if(m.sections.length>12)throw Error('الحد الأقصى ١٢ قسم.');
 let total=0;
 for (const a of m.sections){
  if(!a||!Array.isArray(a.items))throw Error('راجع الأقسام في الملف.');
  const x={ar:str(a.ar),en:str(a.en),items:[]};
  if(strict&&(!x.ar||!x.en||!a.items.length))throw Error('كل قسم محتاج اسم باللغتين وصنف واحد على الأقل.');
  total+=a.items.length;if(total>60)throw Error('الحد الأقصى ٦٠ صنف للمنيو.');
  for(const b of a.items){
   if(!b)throw Error('في صنف ناقص في الملف.');
   const rawPrice=b.price, numeric=Number(rawPrice); const p=rawPrice!==''&&rawPrice!==null&&rawPrice!==undefined&&Number.isFinite(numeric)&&numeric>=0&&numeric<=99999&&Math.abs(numeric*100-Math.round(numeric*100))<.00001?numeric:'';
   const y={ar:str(b.ar),en:str(b.en),descAr:str(b.descAr,280),descEn:str(b.descEn,280),price:p,photo:assetURL(b.photo)};
   if(strict&&(!y.ar||!y.en||p===''))throw Error('كل صنف محتاج اسم باللغتين وسعر صحيح.');x.items.push(y);
  }s.sections.push(x);
 }
 if(strict&&!s.sections.length)throw Error('ضيف قسم وصنف واحد على الأقل.');
 if(new Blob([JSON.stringify(s)]).size>sizeLimit)throw Error('الملف كبير. قلّل الصور أو عددها.');return s;
}
function renderMenu(parent,m,en=false,preview=false){
 const tr=(ar,eng)=>en?(eng||ar):(ar||eng);const key=preview?'pv':'sec';
 const page=E('div',{class:'menu-card',lang:en?'en':'ar',dir:en?'ltr':'rtl'});page.style.setProperty('--accent',m.color);
 const hero=E('div',{class:'menu-hero party-hero'},m.logo?E('img',{src:m.logo,alt:'',class:'menu-logo'}):null,E(preview?'h2':'h1',{class:'party-hero__names'},tr(m.nameAr,m.nameEn)||tr('اسم المطعم','Restaurant name')),E('p',{},tr(m.introAr,m.introEn)||tr('المنيو','Menu')));
 if(m.hero)hero.append(E('figure',{class:'menu-photo'},E('img',{src:m.hero,alt:'',class:'menu-art'}),m.demo?E('figcaption',{},tr('رسمة توضيحية','Illustration')):null));page.append(hero);
 if(m.demo)page.append(E('p',{class:'notice'},en?'Independent demo, not the restaurant’s official menu. Sample prices from its website. No ordering.':'عرض تجريبي غير رسمي. عيّنة من أسعار الموقع الرسمي. مفيش طلبات من الصفحة.'));
 const nav=E('nav',{class:'sections-nav','aria-label':en?'Menu sections':'أقسام المنيو'});
 m.sections.forEach((s,i)=>nav.append(E('a',{class:'party-hero__pill',href:`#${key}-${i}`},tr(s.ar,s.en)||tr('قسم جديد','New section'))));if(m.sections.length)page.append(nav);
 const contents=E('div',{class:'party-content menu-content'});
 for(const [i,s] of m.sections.entries()){
  const block=E('section',{class:'menu-section',id:`${key}-${i}`},E('h3',{},tr(s.ar,s.en)||tr('قسم جديد','New section')));
  const grid=E('div',{class:'dish-grid'});
  for(const a of s.items){const dish=E('div',{class:'dish'},E('strong',{},tr(a.ar,a.en)||tr('صنف جديد','New item')));const d=tr(a.descAr,a.descEn);if(d)dish.append(E('small',{},d));grid.append(E('article',{class:'menu-row'},a.photo?E('img',{class:'dish-img',src:a.photo,alt:'',loading:'lazy'}):null,dish,E('bdi',{class:'price party-clock__c'},a.price===''? (en?'Price':'السعر'):priceFormat(a.price,en))));}block.append(grid);contents.append(block);
 }
 page.append(contents);
 if(m.source)page.append(E('p',{class:'source'},E('a',{href:m.source,target:'_blank',rel:'noopener noreferrer'},en?'Original menu source':'المصدر: المنيو الأصلي'),en?' · 17 Dec 2026':' · ١٧ ديسمبر ٢٠٢٦'));
 parent.replaceChildren(page);
}
const form=$('#builder');
if(form){
 let m, previewEn=false, step=0; const collapsed=new Set();const K='menyouk.drafts.v1';const LAST='menyouk.last.v1';
 const blank=()=>({version:1,slug:'restaurant-'+Date.now().toString(36),nameAr:'',nameEn:'',introAr:'',introEn:'',color:'#a84826',logo:'',hero:'',sections:[{ar:'',en:'',items:[{ar:'',en:'',descAr:'',descEn:'',price:'',photo:''}]}]});
 const status=(s,err=false)=>{$('#status').textContent=s;$('#status').classList.toggle('problem',err);};const get=()=>{try{return new Map(JSON.parse(localStorage.getItem(K)||'[]'));}catch{return new Map();}};
 const saved=get();try{m=saved.get(localStorage.getItem(LAST))||blank();}catch{m=blank();}
 const preview=()=>{try{renderMenu($('#preview'),clean(m,false),previewEn,true);}catch(e){status(e.message,true);}};
 const invalidate=()=>{$('#output').hidden=true;$('#output').replaceChildren();};
 const save=()=>{try{const snap=clean(m,false), all=get();if(!validSlug(snap.slug))throw Error('صلّح معرّف اللينك قبل الحفظ.');all.set(snap.slug,snap);localStorage.setItem(K,JSON.stringify([...all]));localStorage.setItem(LAST,snap.slug);drawProjects();return true;}catch(e){status('الحفظ على الجهاز لم يتم. نزّل JSON كنسخة احتياطية لو المنيو كامل. '+e.message,true);return false;}};
 function drawProjects(){const all=get(),list=$('#projects');list.replaceChildren();for(const [id,p] of all){list.append(E('div',{class:'proj'},E('span',{},p.nameAr||id),act('افتح',()=>{m=structuredClone(p);step=0;collapsed.clear();invalidate();draw();status('تم فتح المسودة.');})));}$('#localStatus').textContent=all.size?'المسودات محفوظة في المتصفح ده بس. نزّل نسخة JSON قبل تغيير الجهاز.':'مفيش مسودات على الجهاز لسه.';}
 const update=()=>{invalidate();preview();};
 function field(o,k,label,opts={}){const i=E(opts.area?'textarea':'input',{'aria-label':label,dir:opts.dir||'auto',maxlength:opts.max||(opts.area?280:120),type:opts.type||'text',min:opts.type==='number'?'0':null,max:opts.type==='number'?'99999':null,step:opts.type==='number'?'.01':null});i.value=o[k]??'';i.oninput=()=>{o[k]=i.value;update();};return E('label',{class:'field'},label,i);}
 async function compress(f){if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)||f.size>9e6)throw Error('اختار JPG أو PNG أو WebP أو AVIF أقل من ٩ ميجا.');const b=await createImageBitmap(f);try{const c=E('canvas');const scale=Math.min(1,480/Math.max(b.width,b.height));c.width=Math.max(1,Math.round(b.width*scale));c.height=Math.max(1,Math.round(b.height*scale));const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.drawImage(b,0,0,c.width,c.height);let d=c.toDataURL('image/jpeg',.76);if(d.length>=150000)d=c.toDataURL('image/jpeg',.58);if(!imgOK(d))throw Error('الصورة كبيرة بعد التصغير، جرّب صورة أصغر.');return d;}finally{b.close();}}
 function image(o,k,l){const i=E('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/avif','aria-label':l});i.onchange=async()=>{const f=i.files[0];if(!f)return;try{o[k]=await compress(f);draw();update();status('الصورة اتضافت.');}catch(e){status(e.message,true);}};return E('div',{class:'actions uploadrow'},E('label',{class:'upload'},l,i),o[k]?E('img',{class:'upload-thumb',src:o[k],alt:''}):null,o[k]?act('شيل الصورة',()=>{o[k]='';draw();update();},'remove'):null);}
 function draw(){const root=$('#fields');root.replaceChildren(); const titles=['هوية المطعم','الأقسام والأصناف','راجع المنيو وطلّع الكود']; const hints=['ابدأ بالاسم واللون. اللوجو والصورة اختياريين.','كل قسم يتفتح لوحده. اكتب الأسماء باللغتين، والسعر بالجنيه.','تجربة محلية، الحفظ على السيرفر لسه مش متوصل. الملف والكود للتجربة.']; $('#stepTitle').textContent=titles[step]; $('#stepHint').textContent=hints[step]; document.querySelectorAll('.studio-step').forEach((b,i)=>i===step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')); $('#sectionActions').hidden=step!==1; $('#backStep').hidden=step===0; $('#nextStep').hidden=step===2; $('#generate').hidden=step!==2; if(step===0)root.append(E('div',{class:'all-fields'}, field(m,'nameAr','اسم المطعم بالعربي'),field(m,'nameEn','اسم المطعم بالإنجليزي',{dir:'ltr'}),field(m,'introAr','نبذة قصيرة بالعربي',{area:true}),field(m,'introEn','نبذة قصيرة بالإنجليزي',{dir:'ltr',area:true}),field(m,'slug','معرّف اللينك (إنجليزي)',{max:48,dir:'ltr'}),field(m,'color','لون الهوية',{type:'color'})),E('p',{class:'hint'},'لو الـ QR اتطبع، سيب معرّف اللينك زي ما هو. تغيير الأسعار مش محتاج تغيّره.'), image(m,'logo','+ لوجو اختياري'),image(m,'hero','+ صورة غلاف اختيارية'));
 const contents=E('div',{class:'party-content menu-content'});
 if(step===1) for(const [i,s] of m.sections.entries()){
  const block=E('details',{class:'section-editor',open:collapsed.has(s)?null:''},E('summary',{class:'glass-summary'},E('b',{},s.ar||s.en||`قسم ${i+1}`),E('span',{},`${s.items.length} صنف`)),E('div',{class:'bar'},E('h3',{},'بيانات القسم'),act('احذف القسم',()=>{m.sections.splice(i,1);draw();update();},'remove')),E('div',{class:'all-fields'},field(s,'ar','اسم القسم بالعربي'),field(s,'en','اسم القسم بالإنجليزي',{dir:'ltr'})));
  for(const [j,a] of s.items.entries())block.append(E('div',{class:'item-editor'},E('div',{class:'bar'},E('h3',{},`صنف ${j+1}`),act('احذف الصنف',()=>{s.items.splice(j,1);draw();update();},'remove')),E('div',{class:'item-fields'},field(a,'ar','اسم الصنف بالعربي'),field(a,'en','اسم الصنف بالإنجليزي',{dir:'ltr'}),field(a,'descAr','الوصف بالعربي',{area:true}),field(a,'descEn','الوصف بالإنجليزي',{dir:'ltr',area:true}),field(a,'price','السعر بالجنيه',{type:'number',dir:'ltr'})),image(a,'photo','+ صورة الصنف')));
  block.append(act('+ صنف جديد',()=>{if(m.sections.reduce((n,d)=>n+d.items.length,0)>=60)return status('الحد الأقصى ٦٠ صنف.',true);s.items.push({ar:'',en:'',descAr:'',descEn:'',price:'',photo:''});draw();update();collapsed.delete(s);}));block.ontoggle=()=>block.open?collapsed.delete(s):collapsed.add(s); root.append(block);
 } if(step===2){const count=m.sections.reduce((n,a)=>n+a.items.length,0);root.append(E('div',{class:'glass-summary-box'},E('b',{},m.nameAr||'اسم المطعم لسه ناقص'),E('p',{},`${m.sections.length} أقسام · ${count} أصناف`),E('p',{},'لو الرابط اتنشر قبل كده، سيب المعرّف زي ما هو.')));} preview();}
 const go=(i)=>{step=i;draw();};document.querySelectorAll('.studio-step').forEach((b,i)=>b.onclick=()=>go(i));$('#nextStep').onclick=()=>go(Math.min(step+1,2));$('#backStep').onclick=()=>go(Math.max(step-1,0));
 const fetchSample=async()=>{const r=await fetch('menus/lo2ma-demo.json');if(!r.ok)throw Error('الديمو مش متاح دلوقتي.');return clean(await r.json());};
 $('#sample').onclick=async()=>{try{m=await fetchSample();m.slug='lo2ma-example-'+Date.now().toString(36);step=0;collapsed.clear();m.sections.slice(1).forEach(x=>collapsed.add(x));invalidate();draw();status('نسخة تجريبية جديدة. عدّلها من غير ما تغيّر الديمو الأصلي.');}catch(e){status(e.message,true);}};
 $('#new').onclick=()=>{m=blank();step=0;collapsed.clear();invalidate();draw();status('منيو جديد. احفظ المسودة لما تخلص.');};
 $('#import').onchange=async ev=>{const i=ev.target;try{const f=i.files[0];if(!f)return;if(f.size>sizeLimit)throw Error('ملف أكبر من الحد المسموح.');m=clean(JSON.parse(await f.text()),false);step=0;collapsed.clear();m.sections.slice(1).forEach(x=>collapsed.add(x));invalidate();draw();status('تم فتح الملف. احفظه لو عايز ترجع له من نفس الجهاز.');}catch(e){status('الاستيراد ما تمش: '+e.message,true);}finally{i.value='';}};
 $('#addSection').onclick=()=>{if(m.sections.length>=12)return status('الحد الأقصى ١٢ قسم.',true);m.sections.push({ar:'',en:'',items:[]});draw();update();};
 $('#draft').onclick=()=>{if(save())status('المسودة اتحفظت على الجهاز.');};
 $('#switchPreview').onclick=()=>{previewEn=!previewEn;$('#switchPreview').textContent=previewEn?'العربية':'English';preview();};
 const imageQR=(url)=>{const q=window.qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),unit=Math.max(8,Math.floor(1000/(n+8))),canvas=E('canvas',{width:(n+8)*unit,height:(n+8)*unit,role:'img','aria-label':'كود QR للينك'});const x=canvas.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,canvas.width,canvas.height);x.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect((4+c)*unit,(4+r)*unit,unit,unit);return canvas;};
 const download=(filename,data,mime)=>{const local=typeof data==='string'&&data.startsWith('data:');const url=local?data:URL.createObjectURL(new Blob([data],{type:mime}));const a=E('a',{href:url,download:filename});document.body.append(a);a.click();a.remove();if(!local)setTimeout(()=>URL.revokeObjectURL(url),1000);};
 form.onsubmit=e=>{e.preventDefault();if(step!==2)return;try{const snap=clean(m),u=files(snap);const good=save(), qr=imageQR(u.href), out=$('#output');out.hidden=false;out.replaceChildren(E('h3',{},'اللينك والـ QR'),E('p',{class:'hint'},'ده لينك جاهز في الشكل، مش نشر تلقائي. علشان يفتح من أجهزة تانية لازم ملف المنيو يتنشر من نفس الموقع. ما تطبعش الـ QR قبل ما تتأكد من اللينك على جهاز تاني.'),E('a',{href:u.href,dir:'ltr',target:'_blank',rel:'noopener'},u.href),qr,E('div',{class:'actions'},act('نزّل JSON',()=>download(snap.slug+'.json',JSON.stringify(snap,null,2),'application/json')),act('نزّل QR PNG',()=>download(snap.slug+'-qr.png',qr.toDataURL('image/png'))),act('انسخ اللينك',async()=>{try{await navigator.clipboard.writeText(u.href);status('اللينك اتنسخ.');}catch{status('النسخ التلقائي مش متاح. اضغط مطولًا على اللينك علشان تنسخه.',true);}})),E('p',{class:'hint'},'الملف المطلوب للنشر: ',E('bdi',{},'menus/'+snap.slug+'.json')));if(good)status('ملف التنزيل والـ QR جاهزين. المسودة محفوظة على الجهاز.');out.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(ex){invalidate();status(ex.message,true);}};
 drawProjects();draw();
}
const swReady=('serviceWorker' in navigator && (location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname)))?navigator.serviceWorker.register('sw.js').then(()=>Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),4500))])).catch(()=>null):Promise.resolve(null);
const screen=$('#display');
if(screen){
 let en=false, current=null, saved=false, stale=false, fetching=false, err='';
 const id=new URL(location.href).searchParams.get('id')||''; const params=new URL(location.href).searchParams;
 if(params.get('lang')==='en')en=true;
 const cachePath='menus/'+id+'.json';
 const prime=async(body)=>{const reg=await swReady; if(!reg?.active)return false;return new Promise(resolve=>{const ch=new MessageChannel();const timer=setTimeout(()=>resolve(false),2600);ch.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data===true);};reg.active.postMessage({type:'STORE_MENU',path:cachePath,body},[ch.port2]);});};
 const drawDisplay=()=>{document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';const t=(a,b)=>en?b:a;
  const st=fetching?t('بنراجع آخر الأسعار…','Checking current prices…'):err|| (stale?t('نسخة محفوظة من آخر زيارة. الأسعار ممكن تكون اتغيرت.','Saved copy from the last visit. Prices may have changed.'):saved?t('المنيو محفوظ على الجهاز ويشتغل من غير نت.','Saved on this device for offline use.'):t('الحفظ أوفلاين غير متاح في المتصفح ده.','Offline saving is unavailable in this browser.'));
  const language=act(en?'العربية':'English',()=>{en=!en;drawDisplay();});const reload=act(t('حدّث الأسعار','Refresh prices'),()=>void load());reload.disabled=fetching;
  const banner=E('p',{class:'offline-indicator'+(stale||err?' stale':''),id:'offline',role:'status'},st);
  const main=E('div');screen.replaceChildren(E('div',{class:'bar not-print'},banner,language,reload),main);
  if(current){renderMenu(main,current,en);document.title=(en?current.nameEn:current.nameAr)+' | '+t('المنيو','Menu');}else{main.append(E('section',{class:'error-card'},E('h1',{},fetching?t('بنفتح المنيو','Opening the menu'):t('المنيو مش متاح','Menu unavailable')),E('p',{},fetching?'':t('أول زيارة محتاجة إنترنت. لو اللينك جديد، استنى لما المطعم ينشر المنيو أو اطلب نسخة ورق.','The first visit needs internet. If this is a new link, wait for publication or ask for a paper menu.'))));}
 };
 async function load(){if(fetching)return;if(!validSlug(id)){err=en?'Invalid menu link.':'لينك المنيو غير صحيح.';drawDisplay();return;}fetching=true;err='';drawDisplay();try{const r=await fetch(cachePath,{cache:'no-store'});if(!r.ok){if([404,410].includes(r.status)){current=null;saved=false;stale=false;}throw Error();}const body=await r.text();if(body.length>sizeLimit)throw Error();current=clean(JSON.parse(body));if(current.slug!==id){current=null;throw Error();}const marker=r.headers.get('x-menyouk-cache');stale=marker==='offline';saved=marker==='stored'||stale||await prime(body);}catch{if(current){stale=true;err='';}else err='';}finally{fetching=false;drawDisplay();}}
 window.addEventListener('online',()=>{void load();});window.addEventListener('offline',()=>{if(current&&saved){stale=true;drawDisplay();}});void load();
}
