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
const themes=[
 ['deawa','ورق وحبر','paper','dots','#fcf3e5','#251710','#a84826','#f1ce9d'],
 ['olive','زيتون','paper','leaves','#f0f1df','#222b1e','#4e5f31','#e2d497'],
 ['rose','ورد ومربى','paper','ruled','#fff1ee','#431f34','#9c3c65','#f3c6d0'],
 ['mint','نعناع','block','grid','#e7f6ee','#17342e','#246d64','#aad7aa'],
 ['navy','كحلي وليمون','block','checker','#f1f3fc','#181f38','#3b4b9c','#f5db67'],
 ['peach','خوخ','paper','waves','#fff2e2','#412722','#a44932','#f5bb85'],
 ['lavender','بنفسجي','block','orbits','#f1eafb','#352655','#6345a0','#dec2f5'],
 ['night','ليل ونحاس','block','stars','#241f21','#fff0dd','#a86d51','#f0bf88']
];
const patterns=[['none','من غير باترن'],['dots','نقط'],['grid','شبكة'],['checker','مربعات'],['ruled','خطوط'],['stars','نجوم'],['leaves','ورق شجر'],['waves','موج'],['orbits','دوائر'],['beams','خطوط مائلة'],['rays','أشعّة']];
const themeFrom=x=>({preset:x[0],family:x[2],pattern:x[3],paper:x[4],ink:x[5],block:x[6],pop:x[7]});
const hex=(x,d)=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x)?x.toLowerCase():d;
const luminance=h=>[.2126,.7152,.0722].reduce((t,c,i)=>{const q=parseInt(h.slice(1+2*i,3+2*i),16)/255;return t+c*(q<=.04045?q/12.92:Math.pow((q+.055)/1.055,2.4));},0);
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const blackOrWhite=bg=>ratio(bg,'#000000')>=ratio(bg,'#ffffff')?'#000000':'#ffffff';
const inkFor=(ink,bg)=>ratio(ink,bg)>=4.5?ink:blackOrWhite(bg);
function cleanTheme(x,accent){const d=themeFrom(themes[0]);if(!x||typeof x!=='object')return {...d,block:hex(accent,d.block)};return {preset:themes.some(t=>t[0]===x.preset)?x.preset:'custom',family:x.family==='block'?'block':'paper',pattern:patterns.some(t=>t[0]===x.pattern)?x.pattern:d.pattern,paper:hex(x.paper,d.paper),ink:hex(x.ink,d.ink),block:hex(x.block,d.block),pop:hex(x.pop,d.pop)};}
function dress(el,theme){el.dataset.family=theme.family;el.dataset.pattern=theme.pattern;el.style.setProperty('--paper',theme.paper);el.style.setProperty('--ink',inkFor(theme.ink,theme.paper));el.style.setProperty('--block',theme.block);el.style.setProperty('--pop',theme.pop);el.style.setProperty('--pop-ink',inkFor(theme.ink,theme.pop));el.style.setProperty('--block-ink',inkFor(theme.ink,theme.block));el.style.setProperty('--muted',inkFor(theme.ink,theme.paper));}
const priceFormat=(p,en)=>new Intl.NumberFormat(en?'en-EG':'ar-EG',{style:'currency',currency:'EGP',minimumFractionDigits:0,maximumFractionDigits:2}).format(p);
function clean(m,strict=true){
 if (!m || m.version!==1 || !Array.isArray(m.sections)) throw Error('ملف المنيو مش بالصيغة المطلوبة.');
 const s={version:1,slug:str(m.slug,48),nameAr:str(m.nameAr),nameEn:str(m.nameEn),introAr:str(m.introAr,240),introEn:str(m.introEn,240),color:/^#[0-9a-fA-F]{6}$/.test(m.color)?m.color:'#a84826',theme:cleanTheme(m.theme,m.color),logo:assetURL(m.logo),hero:assetURL(m.hero),demo:m.demo===true,sections:[]};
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
 const page=E('div',{class:'menu-card menu-themed party-skin',lang:en?'en':'ar',dir:en?'ltr':'rtl'});const theme=cleanTheme(m.theme,m.color);dress(page,theme);page.style.setProperty('--accent',theme.block);
 const hero=E('div',{class:'menu-hero party-hero'},m.logo?E('img',{src:m.logo,alt:'',class:'menu-logo'}):null,E(preview?'h2':'h1',{class:'party-hero__names'},tr(m.nameAr,m.nameEn)||tr('اسم المطعم','Restaurant name')),E('p',{},tr(m.introAr,m.introEn)||tr('المنيو','Menu')));
 if(m.hero)hero.append(E('figure',{class:'menu-photo'},E('img',{src:m.hero,alt:'',class:'menu-art'}),m.demo?E('figcaption',{},tr('رسمة توضيحية','Illustration')):null));page.append(hero);
 if(m.demo)page.append(E('p',{class:'notice'},en?'Independent demo, not the restaurant’s official menu. Sample prices from its website. No ordering.':'عرض تجريبي غير رسمي. عيّنة من أسعار الموقع الرسمي. مفيش طلبات من الصفحة.'));
 const controls=E('div',{class:'menu-controls'}); const nav=E('nav',{class:'sections-nav','aria-label':en?'Menu sections':'أقسام المنيو'});
 m.sections.forEach((s,i)=>nav.append(E('a',{class:'party-hero__pill',href:`#${key}-${i}`},tr(s.ar,s.en)||tr('قسم جديد','New section'))));if(m.sections.length&&!preview)page.append(controls);else if(m.sections.length)page.append(nav);
 const contents=E('div',{class:'party-content menu-content'});
 for(const [i,s] of m.sections.entries()){
  const block=E('section',{class:'menu-section',id:`${key}-${i}`},E('h3',{},tr(s.ar,s.en)||tr('قسم جديد','New section')));
  const grid=E('div',{class:'dish-grid'});
  for(const a of s.items){const dish=E('div',{class:'dish'},E('strong',{},tr(a.ar,a.en)||tr('صنف جديد','New item')));const d=tr(a.descAr,a.descEn);if(d)dish.append(E('small',{},d));grid.append(E('article',{class:'menu-row','data-search':Object.values(a).filter(v=>typeof v==='string'&&!v.startsWith('data:')).join(' ')},a.photo?E('img',{class:'dish-img',src:a.photo,alt:'',loading:'lazy'}):null,dish,E('bdi',{class:'price party-clock__c'},a.price===''? (en?'Price':'السعر'):priceFormat(a.price,en))));}block.append(grid);contents.append(block);
 }
 page.append(contents);
 if(!preview&&m.sections.length){
  const nt=t=>t.normalize('NFKC').toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').trim();
  const term=E('input',{id:'menu-search',type:'search',placeholder:tr('دور بالاسم أو المكونات','Search dishes or ingredients'),'aria-label':tr('بحث في الأصناف','Search dishes')});
  const clear=act(tr('امسح','Clear'),()=>{term.value='';filter();term.focus();});clear.hidden=true;
  const arcount=E('p',{class:'search-result',role:'status','aria-live':'polite'});arcount.hidden=true;
  controls.append(E('div',{class:'search-row'},term,clear),nav,arcount);
  function filter(){const q=nt(term.value).split(/\s+/).filter(Boolean);let count=0;for(const [i,sec] of [...contents.children].entries()){let hits=0;for(const r of sec.querySelectorAll('.menu-row')){const text=nt(r.dataset.search);r.hidden=!q.every(a=>text.includes(a));if(!r.hidden)hits++;}sec.hidden=hits===0;nav.children[i].hidden=sec.hidden;count+=hits;}clear.hidden=q.length===0;arcount.hidden=q.length===0;arcount.textContent=count?tr(`عدد النتائج: ${count}`,`Matches: ${count}`):tr('مفيش أصناف مطابقة.','No matching dishes.');}
  term.oninput=filter;
 }

 if(m.source)page.append(E('p',{class:'source'},E('a',{href:m.source,target:'_blank',rel:'noopener noreferrer'},en?'Original menu source':'المصدر: المنيو الأصلي'),en?' · 17 Dec 2026':' · ١٧ ديسمبر ٢٠٢٦'));
 parent.replaceChildren(page);
}
const form=$('#builder');
if(form){
 let m, previewEn=false, step=0; const collapsed=new Set(), openedItems=new Set();const K='menyouk.drafts.v1';const LAST='menyouk.last.v1';
 const blank=()=>({version:1,slug:'restaurant-'+Date.now().toString(36),nameAr:'',nameEn:'',introAr:'',introEn:'',color:'#a84826',logo:'',hero:'',sections:[{ar:'',en:'',items:[{ar:'',en:'',descAr:'',descEn:'',price:'',photo:''}]}]});
 const status=(s,err=false)=>{$('#status').textContent=s;$('#status').classList.toggle('problem',err);};const get=()=>{try{return new Map(JSON.parse(localStorage.getItem(K)||'[]'));}catch{return new Map();}};
 const saved=get();try{m=saved.get(localStorage.getItem(LAST))||blank();}catch{m=blank();}
 const preview=()=>{try{renderMenu($('#preview'),clean(m,false),previewEn,true);}catch(e){status(e.message,true);}};
 const invalidate=()=>{$('#output').hidden=true;$('#output').replaceChildren();};
 const save=()=>{try{const snap=clean(m,false), all=get();if(!validSlug(snap.slug))throw Error('صلّح معرّف اللينك قبل الحفظ.');all.set(snap.slug,snap);localStorage.setItem(K,JSON.stringify([...all]));localStorage.setItem(LAST,snap.slug);drawProjects();return true;}catch(e){status('الحفظ على الجهاز لم يتم. نزّل JSON كنسخة احتياطية لو المنيو كامل. '+e.message,true);return false;}};
 function drawProjects(){const all=get(),list=$('#projects');list.replaceChildren();for(const [id,p] of all){list.append(E('div',{class:'proj'},E('span',{},p.nameAr||id),act('افتح',()=>{m=structuredClone(p);step=0;collapsed.clear();invalidate();draw();status('تم فتح المسودة.');})));}$('#localStatus').textContent=all.size?'المسودات محفوظة في المتصفح ده بس. نزّل نسخة JSON قبل تغيير الجهاز.':'مفيش مسودات على الجهاز لسه.';}
 function brandingLive(root,t){const sample=$('.live-brand-sample',root);if(sample){dress(sample,t);$('[data-sample-title]',sample).textContent=m.nameAr||'اسم المطعم';}const w=$('.contrast-warning',root);if(w)w.textContent=ratio(t.ink,t.paper)<4.5?'لون الحبر قليل التباين مع الورق. هنستخدم حبر أسود أو أبيض تلقائيًا على الورق للقراءة.':'الألوان بتتطبق على المنيو وكارت الـ QR. النص بيتكيّف تلقائيًا لو التباين ضعيف.';}
 function themePanel(){m.theme=cleanTheme(m.theme,m.color);const t=m.theme;
  const root=E('section',{class:'theme-panel','aria-label':'ألوان وهوية المنيو'},E('h3',{},'اختار طابع المنيو'),E('p',{class:'hint'},'ابدأ من تصميم جاهز أو اخلط الألوان والباترن بنفسك.'));
  const choices=E('div',{class:'theme-choices'});for(const b of themes){const pick=act(b[1],()=>{m.theme=themeFrom(b);m.color=m.theme.block;draw();update();$(`[data-preset="${b[0]}"]`,$('#fields'))?.focus({preventScroll:true});},'theme-choice');pick.dataset.preset=b[0];pick.setAttribute('aria-pressed',String(t.preset===b[0]));const sw=E('span',{class:'theme-swatches','aria-hidden':'true'});for(const c of b.slice(4)){const tile=E('i');tile.style.background=c;sw.append(tile);}pick.prepend(sw);choices.append(pick);}root.append(choices);
  const markCustom=()=>{t.preset='custom';for(const b of choices.children)b.setAttribute('aria-pressed','false');brandingLive(root,t);update();};
  const colors=E('div',{class:'theme-colors'});for(const [k,label] of [['paper','الورق'],['ink','الحبر'],['block','اللون الأساسي'],['pop','لون الإبراز']]){const i=E('input',{type:'color','aria-label':label});i.value=t[k];i.oninput=()=>{t[k]=i.value;m.color=t.block;markCustom();};colors.append(E('label',{class:'field'},label,i));}root.append(colors);
  const select=E('select',{'aria-label':'باترن الخلفية'},patterns.map(a=>E('option',{value:a[0]},a[1])));select.value=t.pattern;select.onchange=()=>{t.pattern=select.value;markCustom();};const layout=E('select',{'aria-label':'شكل الكروت'},E('option',{value:'paper'},'ورق وحواف ناعمة'),E('option',{value:'block'},'حواف حادة وألوان قوية'));layout.value=t.family;layout.onchange=()=>{t.family=layout.value;markCustom();};root.append(E('div',{class:'theme-variants'},E('label',{class:'field'},'باترن الخلفية',select),E('label',{class:'field'},'شكل الكروت',layout)));
  root.append(E('div',{class:'live-brand-sample party-skin'},E('strong',{'data-sample-title':''},''),E('span',{},'صنف من المنيو'),E('bdi',{},'١٢٠ ج.م.')),E('p',{class:'contrast-warning',role:'status'}));brandingLive(root,t);return root;
 }
 const update=()=>{invalidate();if(step===0){const w=$('.theme-panel');if(w)brandingLive(w,cleanTheme(m.theme,m.color));}preview();};

 const move=(s,from,to)=>{if(from===to||to<0||to>=s.items.length)return;const [x]=s.items.splice(from,1);s.items.splice(to,0,x);draw();update();status(`اتنقل الصنف للمكان ${to+1}.`);const focus=[...document.querySelectorAll('.section-editor')][m.sections.indexOf(s)]?.querySelectorAll('.drag-item')[to];focus?.focus({preventScroll:true});};
 function grip(s,j){const b=E('button',{type:'button',class:'secondary drag-item','aria-label':`اسحب الصنف ${j+1} لترتيبه`,title:'اسحب لترتيب الصنف'},'⋮⋮');let target=j,start=0,active=false;
  b.addEventListener('pointerdown',e=>{if(e.button!==0)return;active=true;start=e.clientY;target=j;b.setPointerCapture(e.pointerId);});
  const row=()=>b.closest('.item-editor');
  const clear=()=>b.closest('.section-editor')?.querySelectorAll('.drag-target,.drag-active').forEach(x=>x.classList.remove('drag-target','drag-active'));
  b.addEventListener('pointermove',e=>{if(!active||Math.abs(e.clientY-start)<7)return;const all=[...b.closest('.section-editor').querySelectorAll('.item-editor')];const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.item-editor');const found=all.indexOf(el);if(found>=0){clear();row()?.classList.add('drag-active');target=found;if(target!==j)all[target].classList.add('drag-target');}const top=window.innerHeight;if(e.clientY<65)window.scrollBy(0,-15);else if(e.clientY>top-65)window.scrollBy(0,15);});
  b.addEventListener('pointerup',()=>{if(!active)return;active=false;clear();move(s,j,target);});b.addEventListener('pointercancel',()=>{active=false;clear();});
  b.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();move(s,j,j+(e.key==='ArrowUp'?-1:1));});return b;}
 function bulk(s){const box=E('dialog',{class:'bulk-dialog','aria-label':'تعديل أسعار أصناف'});const list=E('div',{class:'bulk-list'});const picks=s.items.map((a,i)=>{const cb=E('input',{type:'checkbox',value:String(i),checked:''});list.append(E('label',{},cb,a.ar||a.en||`صنف ${i+1}`));return cb;});
  const mode=E('select',{'aria-label':'نوع تعديل السعر'},E('option',{value:'delta'},'زوّد أو قلّل مبلغ'),E('option',{value:'set'},'خلّيهم بنفس السعر'));const v=E('input',{type:'number',step:'.01',placeholder:'مثال: ١٠ أو سالب ١٠','aria-label':'المبلغ بالجنيه'});const msg=E('p',{role:'status',class:'hint'});const ok=act('طبّق التعديل',()=>{const ids=picks.map((o,i)=>o.checked?i:-1).filter(i=>i!==-1);const n=Number(v.value);if(!ids.length||v.value===''||!Number.isFinite(n))return msg.textContent='اختار صنف واحد على الأقل واكتب مبلغ صحيح.';if(mode.value==='delta'&&ids.some(i=>s.items[i].price===''))return msg.textContent='في سعر ناقص. اكتبه الأول أو اختار سعر ثابت.';const out=ids.map(i=>Math.round((mode.value==='set'?n:Number(s.items[i].price)+n)*100)/100);if(out.some(x=>x<0||x>99999))return msg.textContent='في سعر بعد التعديل خارج النطاق. مفيش أسعار اتغيّرت.';ids.forEach((i,k)=>s.items[i].price=out[k]);box.close();draw();update();status(`سعر ${ids.length} صنف اتعدّل.`);},'primary');
  box.append(E('h2',{},'تعديل أسعار المجموعة'),E('p',{class:'hint'},'حدّد الأصناف. سالب ينقص السعر، أو اختار سعر ثابت للكل.'),E('div',{class:'actions'},act('اختار الكل',()=>picks.forEach(x=>x.checked=true)),act('امسح التحديد',()=>picks.forEach(x=>x.checked=false))),list,E('div',{class:'bulk-values'},mode,v),msg,E('div',{class:'actions'},ok,act('إلغاء',()=>box.close())));document.body.append(box);box.onclose=()=>box.remove();box.showModal();}

 function field(o,k,label,opts={}){const i=E(opts.area?'textarea':'input',{'aria-label':label,dir:opts.dir||'auto',maxlength:opts.max||(opts.area?280:120),type:opts.type||'text',min:opts.type==='number'?'0':null,max:opts.type==='number'?'99999':null,step:opts.type==='number'?'.01':null});i.value=o[k]??'';i.oninput=()=>{o[k]=i.value;update();};return E('label',{class:'field'},label,i);}
 async function compress(f){if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)||f.size>9e6)throw Error('اختار JPG أو PNG أو WebP أو AVIF أقل من ٩ ميجا.');const b=await createImageBitmap(f);try{const c=E('canvas');const scale=Math.min(1,480/Math.max(b.width,b.height));c.width=Math.max(1,Math.round(b.width*scale));c.height=Math.max(1,Math.round(b.height*scale));const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.drawImage(b,0,0,c.width,c.height);let d=c.toDataURL('image/jpeg',.76);if(d.length>=150000)d=c.toDataURL('image/jpeg',.58);if(!imgOK(d))throw Error('الصورة كبيرة بعد التصغير، جرّب صورة أصغر.');return d;}finally{b.close();}}
 function image(o,k,l){const i=E('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/avif','aria-label':l});i.onchange=async()=>{const f=i.files[0];if(!f)return;try{o[k]=await compress(f);draw();update();status('الصورة اتضافت.');}catch(e){status(e.message,true);}};return E('div',{class:'actions uploadrow'},E('label',{class:'upload'},l,i),o[k]?E('img',{class:'upload-thumb',src:o[k],alt:''}):null,o[k]?act('شيل الصورة',()=>{o[k]='';draw();update();},'remove'):null);}
 function draw(){const root=$('#fields');root.replaceChildren(); const titles=['هوية المطعم','الأقسام والأصناف','راجع المنيو وطلّع الكود']; const hints=['ابدأ بالاسم واللون. اللوجو والصورة اختياريين.','كل قسم يتفتح لوحده. اكتب الأسماء باللغتين، والسعر بالجنيه.','تجربة محلية، الحفظ على السيرفر لسه مش متوصل. الملف والكود للتجربة.']; $('#stepTitle').textContent=titles[step]; $('#stepHint').textContent=hints[step]; document.querySelectorAll('.studio-step').forEach((b,i)=>i===step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')); $('#sectionActions').hidden=step!==1; $('#backStep').hidden=step===0; $('#nextStep').hidden=step===2; $('#generate').hidden=step!==2; if(step===0)root.append(E('div',{class:'all-fields'}, field(m,'nameAr','اسم المطعم بالعربي'),field(m,'nameEn','اسم المطعم بالإنجليزي',{dir:'ltr'}),field(m,'introAr','نبذة قصيرة بالعربي',{area:true}),field(m,'introEn','نبذة قصيرة بالإنجليزي',{dir:'ltr',area:true}),field(m,'slug','معرّف اللينك (إنجليزي)',{max:48,dir:'ltr'})),E('p',{class:'hint'},'لو الـ QR اتطبع، سيب معرّف اللينك زي ما هو. تغيير الأسعار مش محتاج تغيّره.'), image(m,'logo','+ لوجو اختياري'),image(m,'hero','+ صورة غلاف اختيارية'),themePanel());
 const contents=E('div',{class:'party-content menu-content'});
 if(step===1) for(const [i,s] of m.sections.entries()){
  const block=E('details',{class:'section-editor',open:collapsed.has(s)?null:''},E('summary',{class:'glass-summary'},E('b',{},s.ar||s.en||`قسم ${i+1}`),E('span',{},`${s.items.length} صنف`)),E('div',{class:'bar'},E('h3',{},'بيانات القسم'),E('div',{class:'actions section-tools'},act('انسخ القسم',()=>{if(m.sections.length>=12||m.sections.reduce((t,x)=>t+x.items.length,0)+s.items.length>60)return status('مفيش مساحة لقسم أو أصناف إضافية.',true);const copy=structuredClone(s);copy.ar=(s.ar||'قسم')+' (نسخة)';copy.en=(s.en||'Section')+' (Copy)';m.sections.splice(i+1,0,copy);collapsed.add(s);draw();update();status('القسم اتنسخ مع الأصناف والأسعار.');}),s.items.length?act('عدّل أسعار مجموعة',()=>bulk(s)):null),act('احذف القسم',()=>{m.sections.splice(i,1);draw();update();},'remove')),E('div',{class:'all-fields'},field(s,'ar','اسم القسم بالعربي'),field(s,'en','اسم القسم بالإنجليزي',{dir:'ltr'})));
  for(const [j,a] of s.items.entries()){
   const detail=E('details',{class:'item-editor',open:openedItems.has(a)?'':null});
   const up=act('↑',()=>move(s,j,j-1)),down=act('↓',()=>move(s,j,j+1));up.setAttribute('aria-label',`طلّع الصنف ${j+1} لفوق`);down.setAttribute('aria-label',`نزّل الصنف ${j+1} لتحت`);up.disabled=j===0;down.disabled=j===s.items.length-1;
   detail.append(E('summary',{class:'item-summary'},E('span',{class:'item-title'},a.ar||a.en||`صنف ${j+1}`),a.price!==''?E('bdi',{class:'editor-price'},priceFormat(Number(a.price),false)):null,E('div',{class:'actions item-tools'},grip(s,j),up,down)),E('div',{class:'item-fields'},field(a,'ar','اسم الصنف بالعربي'),field(a,'en','اسم الصنف بالإنجليزي',{dir:'ltr'}),field(a,'descAr','الوصف بالعربي',{area:true}),field(a,'descEn','الوصف بالإنجليزي',{dir:'ltr',area:true}),field(a,'price','السعر بالجنيه',{type:'number',dir:'ltr'})),image(a,'photo','+ صورة الصنف'),E('div',{class:'actions item-remove'},act('احذف الصنف',()=>{s.items.splice(j,1);openedItems.delete(a);draw();update();},'remove')));detail.ontoggle=()=>detail.open?openedItems.add(a):openedItems.delete(a);block.append(detail);
  }
  block.append(act('+ صنف جديد',()=>{if(m.sections.reduce((n,d)=>n+d.items.length,0)>=60)return status('الحد الأقصى ٦٠ صنف.',true);const fresh={ar:'',en:'',descAr:'',descEn:'',price:'',photo:''};s.items.push(fresh);openedItems.add(fresh);collapsed.delete(s);draw();update();}));block.ontoggle=()=>block.open?collapsed.delete(s):collapsed.add(s); root.append(block);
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
 function printCard(m,qr,url){const theme=cleanTheme(m.theme,m.color);const c=E('canvas',{width:1240,height:1748,role:'img','aria-label':'كارت QR مقاس A6 للطباعة',class:'print-card'}),a=c.getContext('2d');a.fillStyle=theme.paper;a.fillRect(0,0,1240,1748);a.strokeStyle=inkFor(theme.ink,theme.paper);a.lineWidth=5;a.strokeRect(64,64,1112,1620);a.lineWidth=2;a.strokeRect(78,78,1084,1592);a.fillStyle=theme.pop;a.fillRect(81,81,1078,425);
  a.fillStyle=inkFor(theme.ink,theme.pop);a.textAlign='center';a.textBaseline='middle';a.direction='rtl';function text(t,y,start,font,max){let size=start;do {a.font=`700 ${size--}px ${font}`;}while(a.measureText(t).width>max&&size>30);a.fillText(t,620,y,max);}
  text(m.nameAr||m.nameEn,300,120,'Tajawal',940);
  const QRbox=800;a.imageSmoothingEnabled=false;a.drawImage(qr,(1240-QRbox)/2,525,QRbox,QRbox);a.fillStyle=inkFor(theme.ink,theme.paper);a.direction='rtl';text('امسح الكود وشوف المنيو',1490,65,'Tajawal',940);return c;}
 const download=(filename,data,mime)=>{const local=typeof data==='string'&&data.startsWith('data:');const url=local?data:URL.createObjectURL(new Blob([data],{type:mime}));const a=E('a',{href:url,download:filename});document.body.append(a);a.click();a.remove();if(!local)setTimeout(()=>URL.revokeObjectURL(url),1000);};
 form.onsubmit=e=>{e.preventDefault();if(step!==2)return;try{const snap=clean(m),u=files(snap);const good=save(), qr=imageQR(u.href), out=$('#output');const card=printCard(snap,qr,u.href);document.fonts.ready.then(()=>{const ready=printCard(snap,qr,u.href);card.getContext('2d').drawImage(ready,0,0);});out.hidden=false;out.replaceChildren(E('h3',{},'اللينك والـ QR'),E('p',{class:'hint'},'ده لينك جاهز في الشكل، مش نشر تلقائي. علشان يفتح من أجهزة تانية لازم ملف المنيو يتنشر من نفس الموقع. ما تطبعش الـ QR قبل ما تتأكد من اللينك على جهاز تاني.'),E('a',{href:u.href,dir:'ltr',target:'_blank',rel:'noopener'},u.href),qr,E('div',{class:'actions'},act('نزّل JSON',()=>download(snap.slug+'.json',JSON.stringify(snap,null,2),'application/json')),act('نزّل QR PNG',()=>download(snap.slug+'-qr.png',qr.toDataURL('image/png'))),act('انسخ اللينك',async()=>{try{await navigator.clipboard.writeText(u.href);status('اللينك اتنسخ.');}catch{status('النسخ التلقائي مش متاح. اضغط مطولًا على اللينك علشان تنسخه.',true);}})),E('h3',{class:'card-title'},'كارت جاهز للطباعة'),card,E('p',{class:'hint'},'مقاس A6: ١٠٥ × ١٤٨ مم. اختار المقاس ده في الطباعة.'),act('نزّل كارت الطباعة PNG',()=>download(snap.slug+'-A6.png',card.toDataURL('image/png'))),E('p',{class:'hint'},'الملف المطلوب للنشر: ',E('bdi',{},'menus/'+snap.slug+'.json')));if(good)status('ملف التنزيل والـ QR جاهزين. المسودة محفوظة على الجهاز.');out.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(ex){invalidate();status(ex.message,true);}};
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
