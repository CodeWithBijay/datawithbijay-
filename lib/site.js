// All site behaviour: loaders, pages, Pixel, case studies, résumé, blog post, contact form.
// Runs once in the browser after the page loads (started by components/Site.tsx).
export default function init() {
// Content edited in Keystatic (/keystatic): projects, blog posts and Journey. components/Site.tsx puts it on the page.
const CMS=(()=>{try{return JSON.parse(document.getElementById('cms-data').textContent)}catch{return {projects:[],posts:[],journey:{experience:[],education:[],certificates:[]}}}})();
// Anti-spam: the email address is assembled in the browser, so bots reading the page code don't find it.
const EMAIL_ADDR=['hello','bijay-paudel','com','np'].reduce((a,b,i)=>a+(i===1?'\u0040':'.')+b);
// show it in every link marked data-em (the page code only has it reversed)
document.querySelectorAll('[data-em]').forEach(a=>{a.href='mailto:'+EMAIL_ADDR;a.querySelectorAll('[data-emt]').forEach(t=>t.textContent=EMAIL_ADDR)});


/* clean addresses: /work, /writing, /work/fraud, /resume …  (old #/ links are moved to them) */
const __path=h=>('/'+h.replace(/^#\/?/,'')).replace(/^\/blog(?=\/|$)/,'/writing');
const __vh=()=>{const p=location.pathname.replace(/\/+$/,'').replace(/^\/writing(?=\/|$)/,'/blog');if(!p)return '#/';const s=p.slice(1);return (/^(work|blog)\//.test(s)||s==='resume')?'#'+s:'#/'+s};
(function(){const h=location.hash;if(/^#(\/.*|work\/\w+|blog\/[\w-]+|resume|about|stack|work|activity|journey|blog|contact)$/.test(h))history.replaceState(null,'',__path(h))})();

/* SQL loader */
(function(){if(!document.getElementById('ldr'))return; // already seen this visit: no intro
const L=document.getElementById('ldr'),Q=document.getElementById('ldrQ'),R=document.getElementById('ldrRes'),bar=document.getElementById('ldrBar'),pct=document.getElementById('ldrPct'),stat=document.getElementById('ldrStat');
document.body.style.overflow='hidden';
const lines=[[['c','-- who built this website?']],[['k','SELECT'],['p',' name, role, based_in, status']],[['k','FROM'],['p','   portfolio.engineers']],[['k','WHERE'],['p','  name = '],['s',"'Bijay Paudel'"],['p',';']]];
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
let done=false,timers=[];const T=(f,ms)=>timers.push(setTimeout(f,ms));
function render(n){let left=n,out='';for(const ln of lines){for(const [c,t] of ln){if(left<=0)break;const part=t.slice(0,left);left-=part.length;out+=`<span class="${c}">${esc(part)}</span>`}if(left<=0)break;out+='\n';left-=0}return out}
const total=lines.reduce((a,l)=>a+l.reduce((b,[,t])=>b+t.length,0),0);
function finish(){if(done)return;done=true;try{sessionStorage.setItem('ldr-seen','1')}catch(e){}timers.forEach(clearTimeout);L.classList.add('out');document.body.style.overflow='';setTimeout(()=>L.remove(),700)}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){Q.innerHTML=render(total);R.hidden=false;bar.style.width='100%';pct.textContent='100%';T(finish,900)}
else{const flat=lines.map(l=>l.map(x=>x[1]).join('')).join('');let i=0;
 const step=()=>{if(done)return;i++;Q.innerHTML=render(i)+'<span class="cur"></span>';if(i>=total){T(run,140);return}
  const ch=flat[i-1]||'',nx=flat[i]||'';let d=6+Math.random()*7;if(i===lens[0]||i===lens[1]||i===lens[2])d+=45;if(ch===','||ch==='=')d+=10;T(step,d)};
 const lens=[];{let a=0;for(const l of lines){a+=l.reduce((b,[,t])=>b+t.length,0);lens.push(a)}}
 Q.innerHTML='<span class="cur"></span>';T(step,120);
 function run(){Q.innerHTML=render(total);document.getElementById('ldrClock').textContent='running…';T(()=>{R.hidden=false;document.getElementById('ldrClock').textContent='done';let p=0;const fill=()=>{p=Math.min(100,p+18+Math.random()*14);bar.style.width=p+'%';pct.textContent=Math.round(p)+'%';if(p<100)T(fill,55);else{stat.textContent='1 row returned · loading portfolio';T(finish,220)}};T(fill,120)},160)}}
L.addEventListener('click',finish);addEventListener('keydown',function k(){finish();removeEventListener('keydown',k)},{once:true});
window.__replayLoader=()=>{try{sessionStorage.removeItem('ldr-seen')}catch(e){}location.reload()};})();

/* BIJAY particles — same effect as the live site */
(function(){
    const h1=document.getElementById('nameH1'),word=document.getElementById('bj'),c=document.getElementById('bjDots');if(!c)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return; // keep the plain heading
    const x=c.getContext('2d');let pts=[],dpr=1,PAD=70,ready=false,lastKey='',checkN=0;
    // where the name sits and how big it is; if this changes later (fonts swap in, loader ends, layout shifts) the dots are rebuilt
    const keyOf=()=>{const hb=h1.getBoundingClientRect(),wb=word.getBoundingClientRect();return [wb.width,wb.height,wb.left-hb.left,wb.top-hb.top].map(v=>Math.round(v/2)).join(',')};
    function build(){
      dpr=Math.min(devicePixelRatio||1,2);
      const hb=h1.getBoundingClientRect(),wb=word.getBoundingClientRect();
      // the name isn't laid out yet (page still loading, tab in the background…): try again shortly
      if(wb.width<40||wb.height<20){ready=false;setTimeout(build,250);return}
      lastKey=keyOf();
      const W=wb.width+PAD*2,H=wb.height+PAD*2;
      c.style.left=(wb.left-hb.left-PAD)+'px';c.style.top=(wb.top-hb.top-PAD)+'px';c.style.width=W+'px';c.style.height=H+'px';
      c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
      // draw the word off screen with the heading's own font and letter positions
      const cs=getComputedStyle(h1),fs=parseFloat(cs.fontSize);
      const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d');g.scale(dpr,dpr);
      g.font=`700 ${fs}px "IBM Plex Sans Condensed", "Space Grotesk", sans-serif`;g.textBaseline='alphabetic';g.fillStyle='#fff';
      const m=g.measureText('B'),asc=m.fontBoundingBoxAscent||fs*.8,desc=m.fontBoundingBoxDescent||fs*.2;
      const t=word.firstChild;
      for(let i=0;i<t.length;i++){const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+1);const b=r.getBoundingClientRect();
        g.fillText(t.data[i].toUpperCase(),b.left-wb.left+PAD,b.top-wb.top+PAD+(b.height-(asc+desc))/2+asc)}
      const img=g.getImageData(0,0,o.width,o.height).data,step=Math.max(2,Math.round((innerWidth<760?1.7:2)*dpr));
      pts=[];
      for(let y=0;y<o.height;y+=step)for(let xx=0;xx<o.width;xx+=step){
        if(img[(y*o.width+xx)*4+3]<128)continue;
        pts.push({hx:xx,hy:y,x:Math.random()*o.width,y:Math.random()*o.height,vx:0,vy:0,ph:Math.random()*6.283,sp:.6+Math.random()*1.2,a:.75+Math.random()*.25});
      }
      h1.classList.add('pt');ready=true;
    }
    const mouse={x:-1e5,y:-1e5};
    // only react when the pointer is on the name itself (not the role line or text just below it)
    function track(cx,cy){const r=c.getBoundingClientRect(),w=word.getBoundingClientRect(),m=0;
      const on=cx>w.left-m&&cx<w.right+m&&cy>w.top-m&&cy<w.bottom+m;window.__nameHover=on;
      if(!on){mouse.x=mouse.y=-1e5;return}mouse.x=(cx-r.left)*dpr;mouse.y=(cy-r.top)*dpr}
    addEventListener('mousemove',e=>track(e.clientX,e.clientY),{passive:true});
    addEventListener('touchmove',e=>{const t=e.touches[0];track(t.clientX,t.clientY)},{passive:true});
    addEventListener('touchend',()=>{mouse.x=mouse.y=-1e5});
    addEventListener('mouseout',e=>{if(!e.relatedTarget){mouse.x=mouse.y=-1e5}});
    function frame(now){
      requestAnimationFrame(frame);if(!ready)return;
      if(++checkN%20===0&&keyOf()!==lastKey){build();if(!ready)return}
      const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      x.clearRect(0,0,c.width,c.height);
      const R=(innerWidth<760?55:80)*dpr,R2=R*R,jit=.9*dpr,sz=Math.max(1,1.15*dpr),t=now/1000;
      x.fillStyle='#e6f1fb';
      for(const p of pts){
        // restless: every particle wanders a little around its home
        const tx=p.hx+Math.cos(t*p.sp+p.ph)*jit,ty=p.hy+Math.sin(t*p.sp*1.3+p.ph)*jit;
        const dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy;
        if(d2<R2){const d=Math.sqrt(d2)||1,f=(1-d/R)*6*dpr;p.vx+=dx/d*f+(Math.random()-.5)*dpr;p.vy+=dy/d*f+(Math.random()-.5)*dpr}
        p.vx+=(tx-p.x)*.06;p.vy+=(ty-p.y)*.06;p.vx*=.82;p.vy*=.82;p.x+=p.vx;p.y+=p.vy;
        x.globalAlpha=p.a;x.fillRect(p.x,p.y,sz,sz);
      }
      x.globalAlpha=1;
    }
    (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{build();requestAnimationFrame(frame)});
    let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,200)});
    addEventListener('load',()=>setTimeout(build,100));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&keyOf()!==lastKey)build()});
  })();
/* liquid "Open to roles" pill — same effect as the live site */
(function(){
    const a=document.querySelector('.open-pill.liquid');if(!a)return;
    const c=a.querySelector('canvas.lq'),x=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    // deep ocean → teal → mint, with pale-mint highlights
    const PAL=[[3,12,26],[6,30,56],[12,62,108],[44,128,196],[125,211,252]],SPEC=[226,244,255];
    const CELL=2,off=document.createElement('canvas'),ox=off.getContext('2d');
    let gw,gh,h0,h1,img,vis=true,hov=0,hovT=0,ptr=null,lastP=null,t0=performance.now();
    function size(){const r=a.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=r.width*d;c.height=r.height*d;
      gw=Math.max(8,Math.ceil(r.width/CELL)+2);gh=Math.max(6,Math.ceil(r.height/CELL)+2);h0=new Float32Array(gw*gh);h1=new Float32Array(gw*gh);
      off.width=gw;off.height=gh;img=ox.createImageData(gw,gh)}
    size();addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(()=>{const r=a.getBoundingClientRect();if(r.width&&Math.abs(c.width-r.width*Math.min(devicePixelRatio||1,2))>1)size()}).observe(a);
    function drop(gx,gy,r,amp){gx|=0;gy|=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=gx+i,Y=gy+j;if(X<1||Y<1||X>=gw-1||Y>=gh-1)continue;
      const d=Math.hypot(i,j)/r;if(d<1)h0[Y*gw+X]+=amp*(Math.cos(d*Math.PI)+1)*.5}}
    a.addEventListener('pointermove',e=>{const r=a.getBoundingClientRect(),p=[(e.clientX-r.left)/CELL+1,(e.clientY-r.top)/CELL+1];
      if(lastP){const n=Math.ceil(Math.hypot(p[0]-lastP[0],p[1]-lastP[1]));for(let k=1;k<=n;k++)drop(lastP[0]+(p[0]-lastP[0])*k/n,lastP[1]+(p[1]-lastP[1])*k/n,5,.32)}
      else drop(p[0],p[1],6,1.2);lastP=p});
    a.addEventListener('pointerenter',()=>{hovT=1;window.__lqHover=1});a.addEventListener('pointerleave',()=>{hovT=0;lastP=null;window.__lqHover=0});
    a.addEventListener('pointerdown',e=>{const r=a.getBoundingClientRect();drop((e.clientX-r.left)/CELL+1,(e.clientY-r.top)/CELL+1,9,2.5)});
    new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(a);
    function step(){for(let y=1;y<gh-1;y++)for(let i=y*gw+1,e=i+gw-2;i<e;i++){h1[i]=((h0[i-1]+h0[i+1]+h0[i-gw]+h0[i+gw])*.5-h1[i])*.975}const t=h0;h0=h1;h1=t}
    function render(t){const d=img.data;
      for(let y=1;y<gh-1;y++)for(let X=1;X<gw-1;X++){const i=y*gw+X,dx=h0[i+1]-h0[i-1],dy=h0[i+gw]-h0[i-gw];
        // flowing metal pattern, displaced by the ripple slopes
        const u=X+dx*7,v=y+dy*7,f=.5+.5*Math.sin(u*.05+t*.55+Math.sin(v*.15+t*.8+u*.013)*1.8),g=.5+.5*Math.sin(u*.02-t*.35+v*.08);
        const lit=Math.max(0,-dx*.75-dy*.6),spec=Math.min(.8,Math.pow(lit*1.6,2)*.85),k=Math.min(1,(.12+.62*f*f+.22*g)*(.62+.38*hov)),
          q=k*(PAL.length-1),n=Math.min(PAL.length-2,q|0),w=q-n,A=PAL[n],B=PAL[n+1];
        const o=i*4;for(let ch=0;ch<3;ch++){const base=A[ch]+(B[ch]-A[ch])*w;d[o+ch]=base+(SPEC[ch]-base)*spec}d[o+3]=255}
      ox.putImageData(img,0,0);x.imageSmoothingEnabled=true;x.drawImage(off,1,1,gw-2,gh-2,0,0,c.width,c.height);
      // glossy top sheen
      const s=x.createLinearGradient(0,0,0,c.height);s.addColorStop(0,'rgba(210,235,255,.10)');s.addColorStop(.45,'rgba(210,235,255,0)');s.addColorStop(1,'rgba(0,8,14,.35)');x.fillStyle=s;x.fillRect(0,0,c.width,c.height)}
    let lastDrop=0;
    function frame(now){requestAnimationFrame(frame);if(!vis)return;const t=(now-t0)/1000;
      hov+=(hovT-hov)*.08;
      if(!reduce&&now-lastDrop>(hovT?260:900)){lastDrop=now;drop(1+Math.random()*(gw-2),1+Math.random()*(gh-2),3+Math.random()*3|0,.3+Math.random()*(hovT?.5:.25))}
      if(!reduce){step();step()}render(reduce?0:t)}
    requestAnimationFrame(frame);
  })();
/* Pixel — same behaviour as the live site (answers fall back to the built-in ones here) */
(function(){
    const $=id=>document.getElementById(id),root=$('pixel'),bot=$('pxBot'),chat=$('pxChat'),log=$('pxLog'),form=$('pxForm'),inp=$('pxIn'),greet=$('pxGreet'),mode=$('pxMode');
    const history=[];let busy=false;
    // answers come from /api/chat (Gemini, server-side key); if that is unavailable Pixel uses the built-in answers below
    let nostats=false;try{nostats=!!localStorage.getItem('nostats')}catch(e){}
    // answers stream in from /api/chat as server-sent events (see app/api/chat/route.ts for the event list)
    const streamChat=async(question,history,mode,onEv)=>{try{localStorage.setItem('tally-chatted','1')}catch(e){}
      const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history,mode,nostats}),signal:AbortSignal.timeout(45000)});
      if(!r.ok)throw Object.assign(new Error('chat '+r.status),{status:r.status});
      if(!(r.headers.get('content-type')||'').includes('event-stream'))throw Object.assign(new Error('not a stream'),{status:502});
      const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
      for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
        while((i=buf.indexOf('\n\n'))>=0){const ev=buf.slice(0,i);buf=buf.slice(i+2);const l=ev.split('\n').find(x=>x.startsWith('data:'));if(!l)continue;let o;try{o=JSON.parse(l.slice(5))}catch(e){continue}onEv(o)}}};

    // offline answers
    const A=[
      [/fraud|alert|logistic|streamlit|research/,'His master’s research project, Fraud Operations Decision Intelligence, ranks fraud alerts so a review team works the riskiest ones first. Alerts are scored with a logistic regression model on PostgreSQL and served through Streamlit. Code is on github.com/CodeWithBijay.'],
      [/help|nonprofit|volunteer|dashboard|donor|jotform|medical/,'He’s the volunteer data engineer at St. Louis HELP, a nonprofit that lends donated medical equipment for free. He built a nightly pipeline: form data through an API with Python → PostgreSQL raw, cleaned and reporting layers → GitHub Actions on a schedule → an impact dashboard and automatic donor reports.'],
      [/stack|skill|tool|tech|sql|python|azure|fabric|power ?bi|know/,'SQL, Python and PostgreSQL are his core, plus pandas, data modeling, ETL/ELT, GitHub Actions, Microsoft Fabric, Azure Data Factory, Azure Synapse, Power BI and Streamlit.'],
      [/educat|degree|school|universit|study|master|m\.?s|graduat|slu|pokhara/,'He earned an M.S. in Informatics (Analytics) from Saint Louis University in December 2026. Before that: a B.S. in Computer Information Systems from Pokhara University, Dean’s List 2023.'],
      [/visa|sponsor|authori[sz]|work permit|opt\b|stem|citizen|green card|h-?1b|f-?1|legally work|right to work|eligible to work/,'Bijay is an F-1 graduate. He has applied for OPT and is waiting for approval. Once approved, he can work on OPT (12 months) plus the STEM OPT extension (24 months): up to 3 years, and no visa sponsorship is needed to start. For the STEM OPT years the employer just needs to use E-Verify and sign the standard I-983 training plan. For longer-term questions, message him on LinkedIn: linkedin.com/in/b-paudel'],
      [/hire|role|job|open|availab|work with|recruit|position/,'Yes! Bijay is open to data analyst, analytics engineering and data engineering roles, and graduated in December 2026. His OPT application is pending; once approved, he can work in the U.S. on OPT + STEM OPT (up to 3 years, no sponsorship needed to start). The best way to reach him is LinkedIn: linkedin.com/in/b-paudel 🙂'],
      [/contact|email|reach|linkedin|github|resume|résumé|cv/,'Email him at '+EMAIL_ADDR+', use the contact form at the bottom of the page, message him on LinkedIn (linkedin.com/in/b-paudel), see his code on GitHub (github.com/CodeWithBijay), or view and download his résumé from the Résumé button at the top.'],
      [/experience|work|job|intern|gsa|marketing/,'Volunteer Data Engineer at St. Louis HELP, plus, earlier, GSA Representative at SLU’s School for Professional Studies, PR & Marketing Coordinator at Global Student Connect, and a Digital Strategy internship with Excelerate.'],
      [/cert/,'Microsoft Certified: Fabric Analytics Engineer Associate (DP-600, December 2026), plus two Codecademy certificates: Advanced SQL Data Analysis and the Computer Science Career Path.'],
      [/where|locat|based|live/,'He’s based in the United States, on Central Time.'],
      [/what.*(do|does)|who|about|analyst|analytics engineer/,'Bijay is a data analyst and analytics engineer: he turns messy data into clear answers, and builds the reliable pipelines and tested data models that keep those answers fresh. He has an M.S. in Informatics from Saint Louis University and is a volunteer data engineer at St. Louis HELP.'],
      [/^(hi|hey|hello|yo|sup)\b/,'Hi there! 👋 Ask me about Bijay’s projects, skills, education, or how to reach him.'],
      [/thank/,'Anytime! 🤖']];
    const offline=q=>{q=q.toLowerCase();for(const [r,a] of A)if(r.test(q))return a;
      return 'I don’t know that one yet. Try asking about his projects, skills or education, or message Bijay on LinkedIn: linkedin.com/in/b-paudel'};

    // job-description matcher: offline fallback when the AI answer is unavailable
    const SK=[['SQL',/\bsql\b/i],['Python',/python/i],['PostgreSQL',/postgres/i],['Power BI',/power ?bi/i],['Excel',/excel/i],['Tableau',/tableau/i],['statistics',/statistic/i],['pandas / NumPy',/pandas|numpy/i],['ETL / ELT pipelines',/\betl\b|\belt\b|pipeline/i],['data modeling',/data model/i],['GitHub Actions / CI',/github|ci\/cd/i],['Azure (Data Factory, Synapse)',/azure|data factory|synapse/i],['Microsoft Fabric',/fabric/i],['Databricks',/databricks/i],['dashboards & reporting',/dashboard|reporting/i],['Streamlit',/streamlit/i],['regression / modeling',/regression|machine learning|predictive/i],['Git',/\bgit\b/i],['APIs',/\bapi/i]];
    const MISS=[['Snowflake',/snowflake/i],['dbt',/\bdbt\b/i],['Spark',/spark/i],['AWS',/\baws\b|redshift/i],['Looker',/looker/i],['Airflow',/airflow/i],['BigQuery / GCP',/bigquery|\bgcp\b/i],['SAS',/\bsas\b/i]];
    const jdOffline=q=>{const hit=SK.filter(([,r])=>r.test(q)).map(([n])=>n),gap=MISS.filter(([,r])=>r.test(q)).map(([n])=>n);
      return (hit.length?`Bijay matches ${hit.length} of the skills I spotted in this job:\n• `+hit.join('\n• '):'I couldn\u2019t spot his usual skills (SQL, Python, PostgreSQL, Power BI, pipelines) in this post.')
        +(gap.length?`\n\nNot in his profile yet: ${gap.join(', ')}. Worth asking him directly.`:'')
        +'\n\nHe graduated in December 2026. His OPT application is pending; once approved, he can work in the U.S. on OPT + STEM OPT (no sponsorship needed to start). Want to reach him? Email '+EMAIL_ADDR+', or use the contact form or LinkedIn: linkedin.com/in/b-paudel'};
    let jd=false;const setJD=on=>{jd=on;inp.maxLength=on?6000:1500;inp.placeholder=on?'Paste the job description\u2026':'Ask about Bijay\u2026';if(on)setTimeout(()=>inp.focus(),50)};
    // WhatsApp-style rows: Tally's replies on the left with its face beside them, the visitor's on the right
    const AV='<svg viewBox="0 0 34 30" aria-hidden="true"><rect x="1" y="1" width="32" height="28" rx="8" fill="#dde8f2" stroke="#04111e" stroke-width="1.4"/><rect x="5" y="5" width="24" height="18" rx="5" fill="#0b2238"/><circle cx="12.5" cy="13" r="3" fill="#5eead4"/><circle cx="21.5" cy="13" r="3" fill="#5eead4"/><circle cx="12.5" cy="13" r="1.3" fill="#0b2238"/><circle cx="21.5" cy="13" r="1.3" fill="#0b2238"/><path class="px-av-m" d="M13.5 18.5 q3.5 2.6 7 0" stroke="#5eead4" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
    function add(who,text){const d=document.createElement('div');d.className='px-msg '+who;d.textContent=text;
      const row=document.createElement('div');row.className='px-row '+who;
      if(who==='bot'){const av=document.createElement('span');av.className='px-av';av.innerHTML=AV;row.appendChild(av)}
      row.appendChild(d);log.appendChild(row);log.scrollTop=log.scrollHeight;return d}
    addEventListener('tally:talk',e=>log.classList.toggle('talking',!!e.detail));
    // Pixel's replies type out letter by letter (click the message to show it all at once)
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Tally's voice: the browser's built-in speech (free, nothing sent anywhere). The 🗣 button in the chat header turns it on/off.
    const synth=window.speechSynthesis;let voiceOn=true;try{const v=localStorage.getItem('tally-voice');if(v!==null)voiceOn=v==='1'}catch(e){}
    let voiceList=[];const loadVoices=()=>{voiceList=synth?synth.getVoices():[]};if(synth){loadVoices();synth.addEventListener&&synth.addEventListener('voiceschanged',loadVoices)}
    const talk=on=>dispatchEvent(new CustomEvent('tally:talk',{detail:on}));
    function pickVoice(lang){const pref=['Google US English','Samantha','Microsoft Aria','Microsoft Jenny','Karen','Daniel','Google UK English Female'];
      const L=voiceList.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));return pref.map(n=>L.find(v=>v.name.includes(n))).find(Boolean)||L.find(v=>v.localService)||L[0]||null}
    // what to say: drop emoji, bullets and long links so it sounds natural
    const spoken=t=>t.replace(/\s*\((?:linkedin|github)\.com[^)]*\)/gi,'').replace(/(LinkedIn|GitHub)\s*[:\-–]?\s*(?:linkedin|github)\.com\/[\w./-]+/gi,'$1').replace(/linkedin\.com\/in\/[\w-]+/gi,'LinkedIn').replace(/github\.com\/[\w./-]+/gi,'GitHub').replace(/https?:\/\/\S+/g,'the link').replace(/resume\.pdf/gi,'résumé')
      .replace(/\p{Extended_Pictographic}|️/gu,'').replace(/^\s*[•\-–]\s*/gm,'').replace(/[→↓]/g,' ').replace(/\bU\.S\./g,'U.S.').replace(/\bOPT\b/g,'O.P.T.').replace(/\s+/g,' ').trim();
    function stopVoice(){if(synth&&(synth.speaking||synth.pending))synth.cancel();talk(false)}
    // speak sentence by sentence (long utterances get cut off in Chrome); calls onWord(progress 0..1) as it goes
    function speak(text,onWord,onEnd){if(!synth||!voiceOn){onEnd(false);return}
      const say=spoken(text);if(!say){onEnd(false);return}synth.cancel();try{synth.resume()}catch(e){}
      const lang=/[ऀ-ॿ]/.test(say)?'hi':/[ぁ-んァ-ン一-龯]/.test(say)?'ja':/[¿¡ñáéíóú]/i.test(say)&&!/[a-z]{3,} [a-z]{3,} the /i.test(say)?'es':'en';
      const mine=[],parts=say.match(/[^.!?。]+[.!?。]*\s*/g)||[say],total=say.length,v=pickVoice(lang);let doneChars=0,started=false,ended=false;
      const end=ok=>{if(ended)return;ended=true;talk(false);onEnd(ok)};
      parts.forEach((p,idx)=>{const u=new SpeechSynthesisUtterance(p);if(v)u.voice=v;u.lang=v?v.lang:(lang==='hi'?'hi-IN':lang==='ja'?'ja-JP':lang==='es'?'es-ES':'en-US');u.rate=1.05;u.pitch=1.35;u.volume=.9;
        const base=doneChars;doneChars+=p.length;
        u.onstart=()=>{started=true;talk(true);onWord(base/total)};
        u.onboundary=e=>{if(e.charIndex!=null)onWord((base+e.charIndex)/total)};
        u.onend=()=>{onWord((base+p.length)/total);if(idx===parts.length-1)end(true)};
        u.onerror=()=>end(started);mine.push(u)});keep=mine;const myRun=++runId;
      // Chrome drops speech queued right after cancel(), so wait a moment; keep the utterances referenced so their events still fire
      setTimeout(()=>{if(!ended&&myRun===runId)mine.forEach(u=>synth.speak(u))},80);
      setTimeout(()=>{if(!started)end(false)},2500);
      // safety net: never let a silent speech engine hold Tally's mouth open
      setTimeout(()=>end(started),3000+say.length*110)}
    let keep=[],runId=0;   // voice never started (blocked or no voices): just type
    function typeOut(d,text){return new Promise(done=>{const ch=Array.from(text);if(calm||!ch.length){d.textContent=text;done();if(!calm)return;speak(text,()=>{},()=>{});return}
      const step=Math.max(1,Math.ceil(ch.length/110)),cur=document.createElement('span');cur.className='px-cur';
      let i=0,t=null,finished=false,voice=voiceOn&&!!synth,floor=0;
      const fin=(cut)=>{if(finished)return;finished=true;clearTimeout(t);if(cut)stopVoice();d.textContent=text;d.onclick=null;log.scrollTop=log.scrollHeight;done()};d.onclick=()=>fin(true);
      const draw=()=>{d.textContent=ch.slice(0,i).join('');if(i<ch.length){d.appendChild(cur);log.scrollTop=log.scrollHeight}};
      // while speaking, typing follows the voice (≈13 letters a second) and jumps ahead to each spoken word
      const tick=()=>{if(finished)return;i=Math.min(ch.length,Math.max(i+step,floor));draw();if(i<ch.length){
        const c=ch[i-1];t=setTimeout(tick,voice?(/[.!?]/.test(c)?320:/[,—:]/.test(c)?160:72):(/[.!?]/.test(c)?140:/[,—:]/.test(c)?70:14+Math.random()*16))}
        else fin()};   // typing finishing always frees the chat, even if the voice is still talking
      if(voice)speak(text,p=>{floor=Math.max(floor,Math.floor(p*ch.length))},ok=>{voice=false;if(!finished){clearTimeout(t);if(ok){i=ch.length;draw();fin()}else tick()}});
      tick()})}
    const vb=document.createElement('button');vb.type='button';vb.className='px-voice';vb.id='pxVoice';
    const paintVoice=()=>{vb.setAttribute('aria-pressed',String(voiceOn));vb.setAttribute('aria-label',voiceOn?'Turn Tally’s voice off':'Turn Tally’s voice on');vb.title=voiceOn?'Voice on':'Voice off';
      vb.innerHTML=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>${voiceOn?'':'<path d="M4 4l16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg>`};
    vb.onclick=()=>{voiceOn=!voiceOn;try{localStorage.setItem('tally-voice',voiceOn?'1':'0')}catch(e){}paintVoice();if(!voiceOn)stopVoice()};
    if(synth){paintVoice();$('pxClose').parentNode.insertBefore(vb,$('pxClose'))}
    // short, clear questions get a stored answer straight away; anything else goes to the AI
    const FAST=[[/\b(sponsor\w*|visa|opt|stem|h-?1b|f-?1|work authori[sz]ation|authori[sz]ed to work|legally work)\b/,4],
      [/\b(open to|available|looking for|hire|hiring)\b|open to roles|open to work/,5],
      [/\b(contact|reach|e-?mail|linkedin|github|r[eé]sum[eé]|cv)\b/,6],
      [/\b(tech )?(stack|skills?|tools?)\b/,2],
      [/\b(educat\w*|degree|universit\w*|graduat\w*|studied?|master'?s)\b/,3],
      [/\bfraud\b/,0],[/\b(st\.? louis )?help\b|nonprofit|donor/,1],
      [/\bcert\w*\b/,8],[/\b(where|located|based|live)\b/,9],
      [/^(what|who).*\b(do|does|is)\b.*\b(bijay|he|you)\b|^who (is|are)\b|^what does bijay do/,10],
      [/^(hi|hey|hello|yo|sup)\b[ !.?]*$/,11],[/^(thanks?|thank you)\b/,12]];
    const fastAnswer=q=>{const t=q.toLowerCase().trim();if(t.length>55)return '';
      if(/\b(projects?|built|build|made|portfolio)\b/.test(t)&&/\b(what|show|tell|list)\b/.test(t))return A[0][1]+'\n\n'+A[1][1];
      for(const [r,i] of FAST)if(r.test(t))return A[i][1];return ''};
    // after each answer, offer the next likely questions as buttons
    const NEXT={visa:['Is he open to roles?','How do I contact him?'],proj:['Tell me about the HELP project','What is his tech stack?','How do I contact him?'],
      stack:['What has he built?','Is he open to roles?'],edu:['What has he built?','Is he open to roles?'],contact:['What does Bijay do?','What has he built?'],hire:['Does he need sponsorship?','How do I contact him?']};
    function followUps(q,ans,mode){const q2=$('pxQuick');if(!q2)return;const t=(q+' '+ans).toLowerCase();
      const k=mode==='jd'?'contact':/sponsor|visa|opt\b|stem/.test(t)?'visa':/fraud|st\. louis help|project|built/.test(t)?'proj':/sql|python|stack|skills/.test(t)?'stack':/degree|universit|graduat/.test(t)?'edu':/email|linkedin|contact/.test(t)?'contact':'hire';
      const list=(NEXT[k]||NEXT.hire).filter(x=>x.toLowerCase()!==q.toLowerCase()).slice(0,3);
      q2.innerHTML='';list.forEach(x=>{const b=document.createElement('button');b.type='button';b.textContent=x;q2.appendChild(b)});q2.hidden=!list.length;log.scrollTop=log.scrollHeight}
    // ---- Markdown for Tally's answers: bold, code, lists, tables, links, citation numbers and project badges (everything escaped first) ----
    const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const BADGES=[[/Fraud Operations Decision Intelligence/g,'/work/fraud'],[/St\. Louis HELP(?! impact)/g,'/work/help'],[/this website(?:'|’)s own data pipeline/gi,'/work/pipeline']];
    let srcMap={};
    const inl=t=>{t=esc(t).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g,'$1<i>$2</i>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g,(m,x,u)=>`<a href="${u}"${u[0]==='/'?'':' target="_blank" rel="noopener"'}>${x}</a>`);
      t=t.replace(/\[(\d{1,2})\](?!\()/g,(m,n)=>srcMap[n]?`<a class="px-cite" href="${srcMap[n].href}" title="${esc(srcMap[n].label)}">${n}</a>`:'<sup class="px-cite-p">'+n+'</sup>');
      BADGES.forEach(([re,h])=>{t=t.replace(re,m=>`<a class="px-badge" href="${h}">${m}</a>`)});return t};
    const md=src=>{const L=src.replace(/\r/g,'').split('\n'),out=[];let i=0;
      while(i<L.length){const l=L[i];
        if(/^```/.test(l)){const c=[];i++;while(i<L.length&&!/^```/.test(L[i]))c.push(L[i++]);i++;out.push('<pre><code>'+esc(c.join('\n'))+'</code></pre>');continue}
        if(/^\s*\|.*\|\s*$/.test(l)&&i+1<L.length&&/^\s*\|[\s:|-]+\|\s*$/.test(L[i+1])){const row=x=>x.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
          const h=row(l);i+=2;const rows=[];while(i<L.length&&/^\s*\|.*\|\s*$/.test(L[i]))rows.push(row(L[i++]));
          out.push('<div class="px-tbl"><table><thead><tr>'+h.map(c=>'<th>'+inl(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+inl(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue}
        if(/^\s*([-*•]|\d+[.)])\s+/.test(l)){const ord=/^\s*\d/.test(l),it=[];while(i<L.length&&/^\s*([-*•]|\d+[.)])\s+/.test(L[i]))it.push(L[i++].replace(/^\s*([-*•]|\d+[.)])\s+/,''));
          out.push((ord?'<ol>':'<ul>')+it.map(x=>'<li>'+inl(x)+'</li>').join('')+(ord?'</ol>':'</ul>'));continue}
        if(/^#{1,4}\s+/.test(l)){out.push('<p class="px-h">'+inl(l.replace(/^#{1,4}\s+/,''))+'</p>');i++;continue}
        if(!l.trim()){i++;continue}
        const p=[L[i++]];while(i<L.length&&L[i].trim()&&!/^```|^\s*([-*•]|\d+[.)])\s+|^#{1,4}\s|^\s*\|/.test(L[i]))p.push(L[i++]);out.push('<p>'+p.map(inl).join('<br>')+'</p>')}
      return out.join('')};
    // ---- actions Tally can trigger on the page ----
    const SEC={'/':'home','/journey':'journey','/stack':'stack','/contact':'contact','/work':'work','/about':'about','/blog':'blog','/stats':'stats','/work/fraud':'fraud','/work/help':'help','/work/pipeline':'pipeline'};
    function doNav(sec){if(sec==='stats'){location.href='/stats';return}
      if(sec==='fraud'||sec==='help'||sec==='pipeline'){window.goPage&&goPage('work');setTimeout(()=>{const b=document.querySelector('.cs[data-cs="'+sec+'"]');if(b){const c=b.closest('article,li,.pj,.card')||b;c.classList.add('px-flash');setTimeout(()=>c.classList.remove('px-flash'),2200);b.click()}},650);return}
      window.goPage&&goPage(sec)}
    log.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="/"]');if(!a)return;const k=SEC[a.getAttribute('href')];if(k){e.preventDefault();doNav(k)}});
    function contactCard(draft){const c=document.createElement('form');c.className='px-draft';
      c.innerHTML='<p class="px-draft-h">Message to Bijay (review, then send)</p><input name="n" maxlength="100" aria-label="Your name"><input name="e" type="email" maxlength="200" aria-label="Your email"><textarea name="m" rows="4" maxlength="2000" aria-label="Message"></textarea><div class="px-draft-r"><button type="submit">Send</button><span role="status"></span></div>';
      c.n.value=draft.name;c.e.value=draft.email;c.m.value=(draft.inquiry_type&&draft.inquiry_type!=='other'?'['+draft.inquiry_type+'] ':'')+draft.message;
      const born=Date.now();c.onsubmit=async ev=>{ev.preventDefault();const st=c.querySelector('span'),bt=c.querySelector('button');bt.disabled=true;st.textContent='Sending…';
        try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:c.n.value,email:c.e.value,message:c.m.value,website:'',t:Math.max(3200,Date.now()-born)})});
          if(r.ok){st.textContent='Sent. Bijay will reply by email.';c.querySelectorAll('input,textarea').forEach(x=>x.disabled=true);window.trackClick&&trackClick('contact_form')}else{st.textContent=r.status===429?'Too many messages, try again later.':'Could not send. Please use the contact form or email.';bt.disabled=false}}
        catch(e){st.textContent='Could not send. Please use the contact form or email.';bt.disabled=false}};
      log.appendChild(c);log.scrollTop=log.scrollHeight}
    function fallbackCard(kind){const c=document.createElement('div');c.className='px-fallback';
      c.innerHTML='<p>'+(kind==='rate'?'You have asked a lot in a short time, so I need a breather. You can reach Bijay directly:':'I can’t answer right now. You can reach Bijay directly:')+'</p><div><a href="mailto:'+EMAIL_ADDR+'">Email</a><a href="https://github.com/CodeWithBijay" target="_blank" rel="noopener">GitHub</a><a href="https://linkedin.com/in/b-paudel" target="_blank" rel="noopener">LinkedIn</a><a href="/contact">Contact form</a></div>';
      log.appendChild(c);log.scrollTop=log.scrollHeight}
    const offlineHit=q=>{q=q.toLowerCase();for(const [r,a] of A)if(r.test(q))return a;return ''};
    const speakPlain=t=>{if(!voiceOn||!synth)return;speak(t.replace(/\[\d+\]/g,'').replace(/[*`|#]/g,' ').replace(/\s-{2,}\s/g,' '),()=>{},()=>{})};
    async function ask(q,mode,opt){q=q.trim();if(!q||busy)return;busy=true;stopVoice();if(mode==='jd')setJD(false);add('me',mode==='jd'?'\u{1F4C4} '+(q.length>140?q.slice(0,140)+'…':q):q);inp.value='';$('pxQuick').hidden=true;
      const d=add('bot','');d.classList.add('typing');d.innerHTML='<i></i><i></i><i></i>';let ans='';
      // instant answers: the common short questions never wait for the AI (and cost nothing)
      if(mode!=='jd'&&!(opt&&opt.full))ans=fastAnswer(q);
      if(ans){try{localStorage.setItem('tally-chatted','1');fetch('/api/chat?log=1',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,nostats})}).catch(()=>{})}catch(e){}
        await new Promise(r=>setTimeout(r,160));d.classList.remove('typing');d.textContent='';await typeOut(d,ans);
        history.push({r:'u',t:q},{r:'b',t:ans.slice(0,600)});busy=false;followUps(q,ans,mode);inp.focus();return}
      // streamed answer: words appear as they arrive, with tool chips, citations and actions
      srcMap={};const tools=document.createElement('div'),body=document.createElement('div');tools.className='px-tools';body.className='px-md';
      let raf=0,first=true,failed=0,sources=[];
      const paint=()=>{raf=0;body.innerHTML=md(ans);log.scrollTop=log.scrollHeight};
      const begin=()=>{if(!first)return;first=false;d.classList.remove('typing');d.textContent='';d.append(tools,body);if(!calm)talk(true)};
      try{
        await streamChat(q,mode==='jd'?[]:history.slice(-6).map(m=>({role:m.r==='u'?'visitor':'pixel',text:m.t})),mode,o=>{
          if(o.t==='text'){begin();ans+=o.d;if(!raf)raf=requestAnimationFrame(paint)}
          else if(o.t==='tool'){begin();let c=tools.querySelector('[data-t="'+o.name+'"]');if(!c){c=document.createElement('span');c.dataset.t=o.name;tools.appendChild(c)}
            c.className='px-toolchip '+(o.state==='done'?'done':'run');c.textContent=(o.state==='done'?'✓ ':'')+o.label+(o.state==='done'?'':'…')}
          else if(o.t==='action'){begin();if(o.action.type==='navigate')setTimeout(()=>doNav(o.action.section),500);else if(o.action.type==='contact_draft')contactCard(o.action.draft)}
          else if(o.t==='sources'){sources=o.items;o.items.forEach(x=>srcMap[x.n]=x)}
          else if(o.t==='error')failed=o.code||500});
      }catch(e){failed=(e&&e.status)||500}
      if(raf){cancelAnimationFrame(raf);raf=0}talk(false);
      if(first){d.classList.remove('typing');d.textContent=''}   // nothing arrived
      if(ans){d.textContent='';d.append(tools,body);body.innerHTML=md(ans);
        if(sources.length){const s=document.createElement('div');s.className='px-src';s.innerHTML='<span>Sources</span>'+sources.map(x=>`<a href="${x.href}">${x.n} · ${esc(x.label)}</a>`).join('');d.appendChild(s)}
        log.scrollTop=log.scrollHeight;speakPlain(ans)}
      else{const off=mode!=='jd'?offlineHit(q):'';
        if(off){d.textContent='';await typeOut(d,off);ans=off}
        else if(!failed){d.remove();ans=''}
        if(failed||!off)fallbackCard(failed===429?'rate':'err')}
      history.push({r:'u',t:mode==='jd'?'(pasted a job description)':q},{r:'b',t:(ans||'').slice(0,600)});busy=false;if(ans)followUps(q,ans,mode);inp.focus()}

    function open(on){chat.hidden=!on;bot.setAttribute('aria-expanded',on);root.classList.toggle('open',on);if(!on)stopVoice();
      if(on){greet.hidden=true;if(!log.children.length)typeOut(add('bot',''),(window.tallyChat&&window.tallyChat.hello)||'Hi, I’m Tally! I keep count of everything about Bijay: his projects, skills and how to reach him. What would you like to know?');setTimeout(()=>inp.focus(),50)}}
    bot.onclick=()=>open(chat.hidden);$('pxClose').onclick=()=>open(false);$('pxCloud').onclick=()=>open(true);$('pxFormBot').onclick=()=>open(true);
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!chat.hidden)open(false)});
    form.onsubmit=e=>{e.preventDefault();ask(inp.value,jd?'jd':undefined)};
    window.tallyChat={ask,add,typeOut,setJD,open};
    const STARTERS_HTML=$('pxQuick').innerHTML;
    $('pxQuick').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;
      if(b.dataset.jd){$('pxQuick').hidden=true;setJD(true);add('bot','Paste the job description below and I will compare it with Bijay’s verified projects and skills, including honest gaps.');return}
      ask(b.textContent,undefined,{full:!!b.dataset.full})});
    // New chat: clear the conversation and show the starter prompts again
    const nb=document.createElement('button');nb.type='button';nb.className='px-new';nb.id='pxNew';nb.textContent='New chat';nb.title='Start over';
    nb.onclick=()=>{if(busy)return;stopVoice();history.length=0;log.innerHTML='';setJD(false);const q=$('pxQuick');q.innerHTML=STARTERS_HTML;q.hidden=false;typeOut(add('bot',''),'Hi, I’m Tally! Ask me about Bijay’s projects, skills and how to reach him, or paste a job description and I’ll match it.');inp.focus()};
    $('pxClose').parentNode.insertBefore(nb,$('pxClose'));
    // eyes of every Pixel follow the cursor
    let lastMove=0;
    let eyeRaf=0,ex=0,ey=0;   // one update per frame, only for the Pixels on screen
      addEventListener('pointermove',e=>{lastMove=Date.now();ex=e.clientX;ey=e.clientY;if(eyeRaf)return;eyeRaf=requestAnimationFrame(()=>{eyeRaf=0;
        document.querySelectorAll('.px-look,.px-look-fly').forEach(l=>{const r=l.ownerSVGElement.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;
        const dx=ex-(r.left+r.width/2),dy=ey-(r.top+r.height*.4),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/300);
        l.style.transform=`translate(${(dx/d*4*k).toFixed(2)}px,${(dy/d*3*k).toFixed(2)}px)`})})},{passive:true});
    // peek loop: fly up from below the corner, say Hi, look around, fly back down
    const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms));
    let hovering=false,inContact=false;
    bot.addEventListener('pointerenter',()=>hovering=true);bot.addEventListener('pointerleave',()=>hovering=false);
    const stay=()=>hovering||!chat.hidden;
    function glance(x){if(Date.now()-lastMove<1500)return;root.querySelector('.px-look').style.transform=`translate(${x}px,0)`}
    (async function peek(){await wait(1200);
      while(true){
        while(inContact)await wait(400);
        root.classList.add('px-up');await wait(650);if(!inContact)root.classList.add('px-hi');
        await wait(1800);glance(-4);await wait(1300);glance(4);await wait(1300);glance(0);
        await wait(reduceM?60000:5200);
        while(stay()&&!inContact)await wait(500);
        root.classList.remove('px-hi');await wait(450);
        if(!stay()&&!reduceM)root.classList.remove('px-up');
        await wait(2600);
      }})();
    // at the contact form the corner Pixel leaves and one appears beside the form
    const cform=$('contact-form'),fbot=$('pxFormBot');
    // one continuous flight between the corner and the top of the form (and back)
    const flyer=$('pxFlyer'),fsvg=flyer.querySelector('svg');let trip=null,tripId=0;
    function cornerRect(){const r=bot.getBoundingClientRect(),m=new DOMMatrixReadOnly(getComputedStyle(bot).transform);
      const ty=root.classList.contains('open')?0:m.m42;return{x:r.left,y:r.top-ty,w:r.width,h:r.height}}
    function formRect(){const sv=fbot.querySelector('svg'),r=fbot.getBoundingClientRect();return{x:r.left,y:r.top,w:sv.getBoundingClientRect().width||92,h:sv.getBoundingClientRect().height||86}}
    async function flyTo(from,to,tilt){if(trip)trip.cancel();
      flyer.style.left=from.x+'px';flyer.style.top=from.y+'px';fsvg.style.width=from.w+'px';fsvg.style.height=from.h+'px';
      const dx=to.x-from.x,dy=to.y-from.y,k=to.w/from.w,lift=Math.min(160,Math.abs(dx)*.25+60);
      trip=flyer.animate([
        {transform:'translate(0,0) rotate(0deg) scale(1)'},
        {transform:`translate(${dx*.15}px,${dy*.15-lift*.6}px) rotate(${tilt}deg) scale(${1+(k-1)*.15})`,offset:.2},
        {transform:`translate(${dx*.55}px,${dy*.55-lift}px) rotate(${tilt*.6}deg) scale(${1+(k-1)*.55})`,offset:.55},
        {transform:`translate(${dx}px,${dy}px) rotate(${to.r||0}deg) scale(${k})`}],
        {duration:1300,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'});
      const me=trip;try{await me.finished}catch(e){return false}
      return true}
    // exactly one Pixel is ever visible: corner, flyer (mid-trip) or form. Each scroll change starts a new trip
    // from wherever Pixel is right now; an older trip that gets overtaken simply stops.
    let gen=0;
    function show(state){root.classList.toggle('px-away',state!=='corner');fbot.classList.toggle('in',state==='form');flyer.classList.toggle('on',state==='fly');
      if(state!=='fly'&&trip){trip.cancel();trip=null}}
    async function go(toForm){const g=++gen;
      let from;
      if(flyer.classList.contains('on')){const r=fsvg.getBoundingClientRect();from={x:r.left,y:r.top,w:r.width,h:r.height}}
      else if(fbot.classList.contains('in'))from=formRect();
      else if(root.classList.contains('px-up')||root.classList.contains('open'))from=cornerRect();
      else{const c=cornerRect();from={...c,y:innerHeight+10}}
      if(trip){trip.cancel();trip=null}
      root.classList.remove('px-hi');
      if(reduceM){if(!toForm)root.classList.add('px-up');show(toForm?'form':'corner');return}
      flyer.style.left=from.x+'px';flyer.style.top=from.y+'px';fsvg.style.width=from.w+'px';fsvg.style.height=from.h+'px';show('fly');
      if(toForm){let last='',same=0,t0=performance.now();   // let the scroll settle so the landing spot is right
        while(same<4&&performance.now()-t0<900){await new Promise(r=>requestAnimationFrame(r));if(g!==gen)return;const fr=formRect(),k=Math.round(fr.x)+','+Math.round(fr.y);same=k===last?same+1:0;last=k}}
      else root.classList.add('px-up');
      const to=toForm?{...formRect(),r:-8}:cornerRect();
      const ok=await flyTo(from,to,toForm?-14:12);
      if(g!==gen||!ok)return;
      show(toForm?'form':'corner')}
    new IntersectionObserver(([e])=>{const now=e.isIntersecting;if(now===inContact)return;inContact=now;fbot.tabIndex=now?0:-1;go(now)},{threshold:.3}).observe(cform);
    root.addEventListener('pointerenter',()=>{window.__uiHover=1});root.addEventListener('pointerleave',()=>{window.__uiHover=0});
  })();
/* tool logos (single-colour, blueprint style) */
(function(){const I={"Python": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088\"/></svg>", "PostgreSQL": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M23.5594 14.7228a.5269.5269 0 0 0-.0563-.1191c-.139-.2632-.4768-.3418-1.0074-.2321-1.6533.3411-2.2935.1312-2.5256-.0191 1.342-2.0482 2.445-4.522 3.0411-6.8297.2714-1.0507.7982-3.5237.1222-4.7316a1.5641 1.5641 0 0 0-.1509-.235C21.6931.9086 19.8007.0248 17.5099.0005c-1.4947-.0158-2.7705.3461-3.1161.4794a9.449 9.449 0 0 0-.5159-.0816 8.044 8.044 0 0 0-1.3114-.1278c-1.1822-.0184-2.2038.2642-3.0498.8406-.8573-.3211-4.7888-1.645-7.2219.0788C.9359 2.1526.3086 3.8733.4302 6.3043c.0409.818.5069 3.334 1.2423 5.7436.4598 1.5065.9387 2.7019 1.4334 3.582.553.9942 1.1259 1.5933 1.7143 1.7895.4474.1491 1.1327.1441 1.8581-.7279.8012-.9635 1.5903-1.8258 1.9446-2.2069.4351.2355.9064.3625 1.39.3772a.0569.0569 0 0 0 .0004.0041 11.0312 11.0312 0 0 0-.2472.3054c-.3389.4302-.4094.5197-1.5002.7443-.3102.064-1.1344.2339-1.1464.8115-.0025.1224.0329.2309.0919.3268.2269.4231.9216.6097 1.015.6331 1.3345.3335 2.5044.092 3.3714-.6787-.017 2.231.0775 4.4174.3454 5.0874.2212.5529.7618 1.9045 2.4692 1.9043.2505 0 .5263-.0291.8296-.0941 1.7819-.3821 2.5557-1.1696 2.855-2.9059.1503-.8707.4016-2.8753.5388-4.1012.0169-.0703.0357-.1207.057-.1362.0007-.0005.0697-.0471.4272.0307a.3673.3673 0 0 0 .0443.0068l.2539.0223.0149.001c.8468.0384 1.9114-.1426 2.5312-.4308.6438-.2988 1.8057-1.0323 1.5951-1.6698zM2.371 11.8765c-.7435-2.4358-1.1779-4.8851-1.2123-5.5719-.1086-2.1714.4171-3.6829 1.5623-4.4927 1.8367-1.2986 4.8398-.5408 6.108-.13-.0032.0032-.0066.0061-.0098.0094-2.0238 2.044-1.9758 5.536-1.9708 5.7495-.0002.0823.0066.1989.0162.3593.0348.5873.0996 1.6804-.0735 2.9184-.1609 1.1504.1937 2.2764.9728 3.0892.0806.0841.1648.1631.2518.2374-.3468.3714-1.1004 1.1926-1.9025 2.1576-.5677.6825-.9597.5517-1.0886.5087-.3919-.1307-.813-.5871-1.2381-1.3223-.4796-.839-.9635-2.0317-1.4155-3.5126zm6.0072 5.0871c-.1711-.0428-.3271-.1132-.4322-.1772.0889-.0394.2374-.0902.4833-.1409 1.2833-.2641 1.4815-.4506 1.9143-1.0002.0992-.126.2116-.2687.3673-.4426a.3549.3549 0 0 0 .0737-.1298c.1708-.1513.2724-.1099.4369-.0417.156.0646.3078.26.3695.4752.0291.1016.0619.2945-.0452.4444-.9043 1.2658-2.2216 1.2494-3.1676 1.0128zm2.094-3.988-.0525.141c-.133.3566-.2567.6881-.3334 1.003-.6674-.0021-1.3168-.2872-1.8105-.8024-.6279-.6551-.9131-1.5664-.7825-2.5004.1828-1.3079.1153-2.4468.079-3.0586-.005-.0857-.0095-.1607-.0122-.2199.2957-.2621 1.6659-.9962 2.6429-.7724.4459.1022.7176.4057.8305.928.5846 2.7038.0774 3.8307-.3302 4.7363-.084.1866-.1633.3629-.2311.5454zm7.3637 4.5725c-.0169.1768-.0358.376-.0618.5959l-.146.4383a.3547.3547 0 0 0-.0182.1077c-.0059.4747-.054.6489-.115.8693-.0634.2292-.1353.4891-.1794 1.0575-.11 1.4143-.8782 2.2267-2.4172 2.5565-1.5155.3251-1.7843-.4968-2.0212-1.2217a6.5824 6.5824 0 0 0-.0769-.2266c-.2154-.5858-.1911-1.4119-.1574-2.5551.0165-.5612-.0249-1.9013-.3302-2.6462.0044-.2932.0106-.5909.019-.8918a.3529.3529 0 0 0-.0153-.1126 1.4927 1.4927 0 0 0-.0439-.208c-.1226-.4283-.4213-.7866-.7797-.9351-.1424-.059-.4038-.1672-.7178-.0869.067-.276.1831-.5875.309-.9249l.0529-.142c.0595-.16.134-.3257.213-.5012.4265-.9476 1.0106-2.2453.3766-5.1772-.2374-1.0981-1.0304-1.6343-2.2324-1.5098-.7207.0746-1.3799.3654-1.7088.5321a5.6716 5.6716 0 0 0-.1958.1041c.0918-1.1064.4386-3.1741 1.7357-4.4823a4.0306 4.0306 0 0 1 .3033-.276.3532.3532 0 0 0 .1447-.0644c.7524-.5706 1.6945-.8506 2.802-.8325.4091.0067.8017.0339 1.1742.081 1.939.3544 3.2439 1.4468 4.0359 2.3827.8143.9623 1.2552 1.9315 1.4312 2.4543-1.3232-.1346-2.2234.1268-2.6797.779-.9926 1.4189.543 4.1729 1.2811 5.4964.1353.2426.2522.4522.2889.5413.2403.5825.5515.9713.7787 1.2552.0696.087.1372.1714.1885.245-.4008.1155-1.1208.3825-1.0552 1.717-.0123.1563-.0423.4469-.0834.8148-.0461.2077-.0702.4603-.0994.7662zm.8905-1.6211c-.0405-.8316.2691-.9185.5967-1.0105a2.8566 2.8566 0 0 0 .135-.0406 1.202 1.202 0 0 0 .1342.103c.5703.3765 1.5823.4213 3.0068.1344-.2016.1769-.5189.3994-.9533.6011-.4098.1903-1.0957.333-1.7473.3636-.7197.0336-1.0859-.0807-1.1721-.151zm.5695-9.2712c-.0059.3508-.0542.6692-.1054 1.0017-.055.3576-.112.7274-.1264 1.1762-.0142.4368.0404.8909.0932 1.3301.1066.887.216 1.8003-.2075 2.7014a3.5272 3.5272 0 0 1-.1876-.3856c-.0527-.1276-.1669-.3326-.3251-.6162-.6156-1.1041-2.0574-3.6896-1.3193-4.7446.3795-.5427 1.3408-.5661 2.1781-.463zm.2284 7.0137a12.3762 12.3762 0 0 0-.0853-.1074l-.0355-.0444c.7262-1.1995.5842-2.3862.4578-3.4385-.0519-.4318-.1009-.8396-.0885-1.2226.0129-.4061.0666-.7543.1185-1.0911.0639-.415.1288-.8443.1109-1.3505.0134-.0531.0188-.1158.0118-.1902-.0457-.4855-.5999-1.938-1.7294-3.253-.6076-.7073-1.4896-1.4972-2.6889-2.0395.5251-.1066 1.2328-.2035 2.0244-.1859 2.0515.0456 3.6746.8135 4.8242 2.2824a.908.908 0 0 1 .0667.1002c.7231 1.3556-.2762 6.2751-2.9867 10.5405zm-8.8166-6.1162c-.025.1794-.3089.4225-.6211.4225a.5821.5821 0 0 1-.0809-.0056c-.1873-.026-.3765-.144-.5059-.3156-.0458-.0605-.1203-.178-.1055-.2844.0055-.0401.0261-.0985.0925-.1488.1182-.0894.3518-.1226.6096-.0867.3163.0441.6426.1938.6113.4186zm7.9305-.4114c.0111.0792-.049.201-.1531.3102-.0683.0717-.212.1961-.4079.2232a.5456.5456 0 0 1-.075.0052c-.2935 0-.5414-.2344-.5607-.3717-.024-.1765.2641-.3106.5611-.352.297-.0414.6111.0088.6356.1851z\"/></svg>", "pandas": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M16.922 0h2.623v18.104h-2.623zm-4.126 12.94h2.623v2.57h-2.623zm0-7.037h2.623v5.446h-2.623zm0 11.197h2.623v5.446h-2.623zM4.456 5.896h2.622V24H4.455zm4.213 2.559h2.623v2.57H8.67zm0 4.151h2.623v5.447H8.67zm0-11.187h2.623v5.446H8.67Z\"/></svg>", "NumPy": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M10.315 4.876L6.3048 2.8517l-4.401 2.1965 4.1186 2.0683zm1.8381.9277l4.2045 2.1223-4.3622 2.1906-4.125-2.0718zm5.6153-2.9213l4.3193 2.1658-3.863 1.9402-4.2131-2.1252zm-1.859-.9329L12.021 0 8.1742 1.9193l4.0068 2.0208zm-3.0401 16.7443V24l4.7107-2.3507-.0053-5.3085zm4.7037-4.2057l-.0052-5.2528-4.6985 2.3356v5.2546zm5.6553-.9845v5.327l-4.0178 2.0052-.0029-5.3028zm0-1.8626V6.4214l-4.0253 2.001.0034 5.2633zM11.2062 11.571L8.0333 9.9756v6.895s-3.8804-8.2564-4.2399-8.998c-.0463-.0957-.2371-.2007-.2858-.2262C2.8118 7.2812.773 6.2485.773 6.2485V18.43l2.8204 1.5076v-6.3674s3.8392 7.3775 3.878 7.458c.0389.0807.4245.8582.8362 1.1314.5485.363 2.8992 1.7766 2.8992 1.7766z\"/></svg>", "GitHub Actions": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M10.984 13.836a.5.5 0 0 1-.353-.146l-.745-.743a.5.5 0 1 1 .706-.708l.392.391 1.181-1.18a.5.5 0 0 1 .708.707l-1.535 1.533a.504.504 0 0 1-.354.146zm9.353-.147l1.534-1.532a.5.5 0 0 0-.707-.707l-1.181 1.18-.392-.391a.5.5 0 1 0-.706.708l.746.743a.497.497 0 0 0 .706-.001zM4.527 7.452l2.557-1.585A1 1 0 0 0 7.09 4.17L4.533 2.56A1 1 0 0 0 3 3.406v3.196a1.001 1.001 0 0 0 1.527.85zm2.03-2.436L4 6.602V3.406l2.557 1.61zM24 12.5c0 1.93-1.57 3.5-3.5 3.5a3.503 3.503 0 0 1-3.46-3h-2.08a3.503 3.503 0 0 1-3.46 3 3.502 3.502 0 0 1-3.46-3h-.558c-.972 0-1.85-.399-2.482-1.042V17c0 1.654 1.346 3 3 3h.04c.244-1.693 1.7-3 3.46-3 1.93 0 3.5 1.57 3.5 3.5S13.43 24 11.5 24a3.502 3.502 0 0 1-3.46-3H8c-2.206 0-4-1.794-4-4V9.899A5.008 5.008 0 0 1 0 5c0-2.757 2.243-5 5-5s5 2.243 5 5a5.005 5.005 0 0 1-4.952 4.998A2.482 2.482 0 0 0 7.482 12h.558c.244-1.693 1.7-3 3.46-3a3.502 3.502 0 0 1 3.46 3h2.08a3.503 3.503 0 0 1 3.46-3c1.93 0 3.5 1.57 3.5 3.5zm-15 8c0 1.378 1.122 2.5 2.5 2.5s2.5-1.122 2.5-2.5-1.122-2.5-2.5-2.5S9 19.122 9 20.5zM5 9c2.206 0 4-1.794 4-4S7.206 1 5 1 1 2.794 1 5s1.794 4 4 4zm9 3.5c0-1.378-1.122-2.5-2.5-2.5S9 11.122 9 12.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5zm9 0c0-1.378-1.122-2.5-2.5-2.5S18 11.122 18 12.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5zm-13 8a.5.5 0 1 0 1 0 .5.5 0 0 0-1 0zm2 0a.5.5 0 1 0 1 0 .5.5 0 0 0-1 0zm12 0c0 1.93-1.57 3.5-3.5 3.5a3.503 3.503 0 0 1-3.46-3.002c-.007.001-.013.005-.021.005l-.506.017h-.017a.5.5 0 0 1-.016-.999l.506-.017c.018-.002.035.006.052.007A3.503 3.503 0 0 1 20.5 17c1.93 0 3.5 1.57 3.5 3.5zm-1 0c0-1.378-1.122-2.5-2.5-2.5S18 19.122 18 20.5s1.122 2.5 2.5 2.5 2.5-1.122 2.5-2.5z\"/></svg>", "Git": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z\"/></svg>", "Streamlit": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M16.673 11.32l6.862-3.618c.233-.136.554.12.442.387L20.463 17.1zm-8.556-.229l3.473-5.187c.203-.328.578-.316.793-.028l7.886 11.75zm-3.375 7.25c-.28 0-.835-.284-.993-.716l-3.72-9.46c-.118-.331.139-.614.48-.464l19.474 10.306c-.149.147-.453.337-.72.334z\"/></svg>", "Azure Databricks": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M.95 14.184L12 20.403l9.919-5.55v2.21L12 22.662l-10.484-5.96-.565.308v.77L12 24l11.05-6.218v-4.317l-.515-.309L12 19.118l-9.867-5.653v-2.21L12 16.805l11.05-6.218V6.32l-.515-.308L12 11.974 2.647 6.681 12 1.388l7.76 4.368.668-.411v-.566L12 0 .95 6.27v.72L12 13.207l9.919-5.55v2.26L12 15.52 1.516 9.56l-.565.308Z\"/></svg>", "Jupyter": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M7.157 22.201A1.784 1.799 0 0 1 5.374 24a1.784 1.799 0 0 1-1.784-1.799 1.784 1.799 0 0 1 1.784-1.799 1.784 1.799 0 0 1 1.783 1.799zM20.582 1.427a1.415 1.427 0 0 1-1.415 1.428 1.415 1.427 0 0 1-1.416-1.428A1.415 1.427 0 0 1 19.167 0a1.415 1.427 0 0 1 1.415 1.427zM4.992 3.336A1.047 1.056 0 0 1 3.946 4.39a1.047 1.056 0 0 1-1.047-1.055A1.047 1.056 0 0 1 3.946 2.28a1.047 1.056 0 0 1 1.046 1.056zm7.336 1.517c3.769 0 7.06 1.38 8.768 3.424a9.363 9.363 0 0 0-3.393-4.547 9.238 9.238 0 0 0-5.377-1.728A9.238 9.238 0 0 0 6.95 3.73a9.363 9.363 0 0 0-3.394 4.547c1.713-2.04 5.004-3.424 8.772-3.424zm.001 13.295c-3.768 0-7.06-1.381-8.768-3.425a9.363 9.363 0 0 0 3.394 4.547A9.238 9.238 0 0 0 12.33 21a9.238 9.238 0 0 0 5.377-1.729 9.363 9.363 0 0 0 3.393-4.547c-1.712 2.044-5.003 3.425-8.772 3.425Z\"/></svg>", "R": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 2.746c-6.627 0-12 3.599-12 8.037 0 3.897 4.144 7.144 9.64 7.88V16.26c-2.924-.915-4.925-2.755-4.925-4.877 0-3.035 4.084-5.494 9.12-5.494 5.038 0 8.757 1.683 8.757 5.494 0 1.976-.999 3.379-2.662 4.272.09.066.174.128.258.216.169.149.25.363.372.544 2.128-1.45 3.44-3.437 3.44-5.631 0-4.44-5.373-8.038-12-8.038zm-2.111 4.99v13.516l4.093-.002-.002-5.291h1.1c.225 0 .321.066.549.25.272.22.715.982.715.982l2.164 4.063 4.627-.002-2.864-4.826s-.086-.193-.265-.383a2.22 2.22 0 00-.582-.416c-.422-.214-1.149-.434-1.149-.434s3.578-.264 3.578-3.826c0-3.562-3.744-3.63-3.744-3.63zm4.127 2.93l2.478.002s1.149-.062 1.149 1.127c0 1.165-1.149 1.17-1.149 1.17h-2.478zm1.754 6.119c-.494.049-1.012.079-1.54.088v1.807a16.622 16.622 0 002.37-.473l-.471-.891s-.108-.183-.248-.394c-.039-.054-.08-.098-.111-.137z\"/></svg>", "Azure Data Factory": "<svg viewBox=\"0 0 128 128\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M32.004 0C14.306 0 .01 4.594.01 11.29v112.419c-.036 2.332 1.816 4.255 4.13 4.291H64v-.018h59.7c2.332.036 4.255-1.816 4.29-4.13V45.687a1.03 1.03 0 0 0-1.031-1.068c-.285 0-.57.107-.766.32L95.996 75.12V45.688a1.031 1.031 0 0 0-1.033-1.069c-.285 0-.57.107-.766.32L64.07 75.05l-.07.07V11.29C64 5.182 49.702 0 32.004 0zm0 3.313c13.176 0 24.465 3.221 24.465 7.298 0 4.149-10.986 7.532-24.535 7.532-13.55 0-24.553-3.24-24.553-7.532 0-4.29 11.447-7.299 24.623-7.299zM63.57 13.18c-2.407 5.755-15.594 10.002-31.566 10.002-13.809 0-25.512-3.172-30.004-7.743 4.516 4.473 16.228 7.44 30.004 7.44 15.914 0 29.074-4.204 31.566-9.7zM36.225 93.867h12.873c1.157 0 2.1.944 2.1 2.102v12.873a2.104 2.104 0 0 1-2.1 2.101H36.225a2.106 2.106 0 0 1-2.102-2.101V95.969c-.018-1.158.926-2.102 2.102-2.102zm29.662 0H78.76c1.157 0 2.101.944 2.101 2.102v12.873a2.106 2.106 0 0 1-2.101 2.101H65.887A2.096 2.096 0 0 1 64 109.744v-14.7a2.092 2.092 0 0 1 1.887-1.177zm29.664 0h12.873c1.157 0 2.101.944 2.101 2.102v12.873a2.106 2.106 0 0 1-2.101 2.101H95.55a2.106 2.106 0 0 1-2.102-2.101V95.969c-.018-1.158.927-2.102 2.102-2.102z\"/></svg> ", "Azure Synapse": "<svg viewBox=\"0 0 128 128\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M43.983 4.653a5.911 5.911 0 015.6 4.022l35.91 106.396a5.911 5.911 0 01-5.603 7.802h41.38a5.917 5.917 0 004.8-2.465 5.909 5.909 0 00.798-5.34L90.961 8.672a5.91 5.91 0 00-5.602-4.022zm-1.336.478a5.92 5.92 0 00-5.61 4.029L1.132 115.55a5.91 5.91 0 005.6 7.8h28.893c1.239 0 2.446-.41 3.452-1.113a5.923 5.923 0 002.157-2.916l7.019-20.71-13.411-12.857c-.246-.273-1.353-2.274-.369-4.002 1.108-1.659 2.955-1.659 2.955-1.659h17.285l9.074-26.145L48.274 8.321c-.042-.205-.914-1.365-2.281-2.28-1.37-.915-3.345-.909-3.345-.909zm-4.88 75.74a2.724 2.724 0 00-1.86 4.718l37.83 35.31c1.101 1.03 2.502 1.631 4.007 1.631 0 0 1.282.068 2.055-.033 1.817-.273 3.525-1.768 4.09-2.39 1.457-1.939.794-4.95.794-4.95l-11.45-34.28z\" /></svg> ", "Jotform API": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 3h7l4 4v14H7z\"/><path d=\"M14 3v4h4M10 12h5M10 16h5\"/></svg>", "Microsoft Fabric": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3 3 8l9 5 9-5z\"/><path d=\"m3 13 9 5 9-5\"/><path d=\"m3 17.5 9 4.5 9-4.5\" opacity=\".6\"/></svg>", "SQL": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"12\" cy=\"6\" rx=\"7\" ry=\"3\"/><path d=\"M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3\"/></svg>", "Data modeling": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"6\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"6\"/><rect x=\"8.5\" y=\"15\" width=\"7\" height=\"6\"/><path d=\"M6.5 9v3h11V9M12 12v3\"/></svg>", "ETL / ELT": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7h13M13 4l3 3-3 3M21 17H8M11 14l-3 3 3 3\"/></svg>", "Power BI": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 21V13M10 21V8M16 21V4M3 21h18\"/></svg>", "Tableau": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v8M8 7h8M5 13v6M2 16h6M19 13v6M16 16h6M12 15v6M9 18h6\"/></svg>", "Statistics": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 20c3-1 4-14 9-14s6 13 9 14\"/><path d=\"M3 20h18\"/></svg>", "Logistic regression": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 19c6 0 6-14 12-14h6\"/><path d=\"M3 21h18M3 3v18\"/></svg>"};
document.querySelectorAll(".stage li,.also span").forEach(el=>{const k=el.textContent.trim();if(I[k])el.insertAdjacentHTML("afterbegin",`<i class="lgo">${I[k]}</i>`)})})();
/* pages + per-page SQL loader (Nischal-style) */
(function(){
const K=t=>['k',t],P=t=>['p',t],S=t=>['s',t];
const Q={
 home:{n:'01',t:'Home',q:[K('SELECT'),P(' * '),K('FROM'),P(' bijay.portfolio;')],r:'8 sections'},
 about:{n:'02',t:'About',q:[K('SELECT'),P(' story, focus '),K('FROM'),P(' bijay.about;')],r:'1 row'},
 stack:{n:'03',t:'Stack',q:[K('SELECT'),P(' stage, tool '),K('FROM'),P(' bijay.stack;')],r:'17 rows'},
 work:{n:'04',t:'Work',q:[K('SELECT'),P(' title, status '),K('FROM'),P(' bijay.projects;')],r:'3 rows'},
 activity:{n:'05',t:'Activity',q:[K('SELECT'),P(' repo, language '),K('FROM'),P(' github.repos;')],r:'40 rows'},
 journey:{n:'06',t:'Journey',q:[K('SELECT'),P(' role, org, period '),K('FROM'),P(' bijay.journey;')],r:'8 rows'},
 blog:{n:'07',t:'Writing',q:[K('SELECT'),P(' title '),K('FROM'),P(' blog.posts '),K('WHERE'),P(' published;')],r:'1 row'},
 contact:{n:'08',t:'Contact',q:[K('INSERT INTO'),P(' bijay.inbox '),K('VALUES'),P(' ('),S("'hello'"),P(');')],r:'ready'},
 resume:{q:[K('SELECT'),P(' * '),K('FROM'),P(' bijay.resume;')],r:'1 document'},
 cs_fraud:{q:[K('SELECT'),P(' * '),K('FROM'),P(' bijay.projects '),K('WHERE'),P(' slug = '),S("'fraud'"),P(';')],r:'1 row'},
 cs_help:{q:[K('SELECT'),P(' * '),K('FROM'),P(' bijay.projects '),K('WHERE'),P(' slug = '),S("'st-louis-help'"),P(';')],r:'1 row'},
 cs_pipeline:{q:[K('SELECT'),P(' * '),K('FROM'),P(' bijay.projects '),K('WHERE'),P(' slug = '),S("'site-pipeline'"),P(';')],r:'1 row'},
 post:{q:[K('SELECT'),P(' body '),K('FROM'),P(' blog.posts '),K('WHERE'),P(' id = 1;')],r:'1 row'}};
const pages=[...document.querySelectorAll('.pg')],links=[...document.querySelectorAll('#dock [data-p]')],pill=document.getElementById('dkPill'),dock=document.getElementById('dock'),cur=document.getElementById('dkCur');
const L=document.getElementById('pldr'),L1=document.getElementById('plL1'),L2=document.getElementById('plL2');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const render=(parts,n)=>{let left=n,out='';for(const [c,t] of parts){if(left<=0)break;const part=[...t].slice(0,left).join('');left-=[...part].length;out+=`<span class="${c}">${esc(part)}</span>`}return out};
const len=parts=>parts.reduce((a,[,t])=>a+[...t].length,0);
let now=null,timers=[],pending=null;const T=(f,ms)=>timers.push(setTimeout(f,ms));
function movePill(){const a=document.querySelector('.dk-links a.on');if(!a){pill.classList.remove('on');return}pill.style.width=a.offsetWidth+'px';pill.style.transform=`translateX(${a.offsetLeft}px)`;pill.classList.add('on')}
function show(id){if(!Q[id]||!Q[id].n)id='home';now=id;document.body.dataset.page=id;
 pages.forEach(p=>p.classList.toggle('on',id==='home'||p.id===id));links.forEach(a=>a.classList.toggle('on',a.dataset.p===id));
 cur.textContent=Q[id].t;document.title=id==='home'?'Bijay Paudel · Data Analyst & Analytics Engineer':Q[id].t+' · Bijay Paudel';
 const sh=document.querySelector('.tb div:last-child');if(sh)sh.innerHTML=`<small>SHEET</small>${Q[id].n} of 08`;
 const pg=document.getElementById(id);if(pg&&id!=='home'){const c=pg.querySelector('.pq-c'),r=pg.querySelector('.pq-r');if(c){c.innerHTML=render(Q[id].q,1e4);r.textContent='→ '+(id==='blog'&&window.__blogRows?window.__blogRows:Q[id].r);r.classList.add('on')}}
 scrollTo(0,0);movePill()}
function finish(){timers.forEach(clearTimeout);timers=[];const cb=pending;pending=null;if(cb)cb();L.classList.add('out');setTimeout(()=>{L.hidden=true;L.classList.remove('out')},260)}
function sqlLoad(key,cb){const q=Q[key];if(!q||reduce){cb();return}timers.forEach(clearTimeout);timers=[];pending=cb;
 const pre=[['g','portfolio_db › ']],full=pre.concat(q.q),n=len(full);L1.innerHTML='';L2.innerHTML='';L.hidden=false;L.classList.remove('out');
 let i=len(pre);const step=()=>{i=Math.min(n,i+2);L1.innerHTML=render(full,i)+(i<n?'<span class="cur"></span>':'');if(i<n)T(step,14);else T(()=>{L2.innerHTML=`<span class="m">→ ${esc(q.r)}</span> <span class="g">· 0.0${2+Math.floor(Math.random()*7)} s</span><span class="cur"></span>`;T(finish,300)},110)};
 L1.innerHTML=render(full,i)+'<span class="cur"></span>';T(step,90)}
window.sqlLoad=sqlLoad;
function goPage(id,o={}){if(!Q[id]||!Q[id].n)id='home';const m=document.getElementById('mpanel');m.hidden=true;document.getElementById('mb').setAttribute('aria-expanded',false);
 if(o.push!==false){const h=id==='home'?'#/':'#/'+id;if(__vh()!==h)history.pushState(null,'',__path(h))}
 if(o.instant||id===now)show(id);else sqlLoad(id,()=>show(id))}
window.goPage=goPage;
L.addEventListener('click',()=>{if(pending)finish()});addEventListener('keydown',()=>{if(pending)finish()});
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href^="#"],a[href^="/"]');if(!a||a.target==='_blank')return;const raw=a.getAttribute('href');let h=raw.startsWith('#')?raw.slice(1).replace(/^\//,''):raw.slice(1);if(h==='writing')h='blog';if(h==='top')h='';const id=h||'home';if(!Q[id]||!Q[id].n)return;e.preventDefault();goPage(id)});
document.getElementById('mb').onclick=()=>{const m=document.getElementById('mpanel'),o=m.hidden;m.hidden=!o;document.getElementById('mb').setAttribute('aria-expanded',o)};
function fromHash(){const h=__vh();if(h.startsWith('#work/'))return'work';if(h.startsWith('#blog/'))return'blog';if(h==='#resume')return now||'home';const id=h.replace(/^#\/?/,'');return Q[id]&&Q[id].n?id:'home'}
addEventListener('popstate',()=>{const h=__vh();if(h.startsWith('#work/')||h.startsWith('#blog/')||h==='#resume')return;const id=fromHash();if(id!==now)goPage(id,{push:false,instant:true})});
addEventListener('scroll',()=>dock.classList.toggle('sc',scrollY>30),{passive:true});addEventListener('resize',movePill);
show(fromHash());document.fonts&&document.fonts.ready.then(movePill);})();
/* article open/close (Writing) */
(function(){const a=document.getElementById('article'),card=document.getElementById('pLLM');
function open(){a.hidden=false;a.scrollTop=0;document.body.style.overflow='hidden';if(__vh()!=='#blog/llm-layers')history.pushState(null,'','/writing/llm-layers')}
function close(go){a.hidden=true;document.body.style.overflow='';if(__vh()==='#blog/llm-layers')history.replaceState(null,'',go==='home'?'/':__path('#/'+(go||'blog')));window.goPage&&goPage(go||'blog',{instant:true})}
const go=()=>window.sqlLoad?sqlLoad('post',open):open();card.addEventListener('click',e=>{if(e.target.closest('a'))return;window.openPost?openPost('/writing/llm-layers',false,card):location.href='/writing/llm-layers'});
document.getElementById('aClose').onclick=()=>close('blog');document.getElementById('aClose2').onclick=()=>close('blog');
document.getElementById('aContact').onclick=e=>{e.preventDefault();close('contact')};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!a.hidden)close('blog')});
})();   // (posts now open in the pop-up reader below)
/* project case-study pages */
(function(){const P={fraud:document.getElementById('cs-fraud'),help:document.getElementById('cs-help'),pipeline:document.getElementById('cs-pipeline')};
function open(k,push){const a=P[k];if(!a)return;Object.values(P).forEach(x=>{x.hidden=true;x.classList.remove('shown')});a.hidden=false;a.scrollTop=0;document.body.style.overflow='hidden';requestAnimationFrame(()=>requestAnimationFrame(()=>a.classList.add('shown')));if(push!==false&&__vh()!=='#work/'+k)history.pushState(null,'','/work/'+k)}
function close(go){Object.values(P).forEach(x=>{x.hidden=true;x.classList.remove('shown')});document.body.style.overflow='';if(__vh().startsWith('#work/'))history.replaceState(null,'',go==='home'?'/':'/'+(go||'work'));window.goPage&&goPage(go||'work',{instant:true})}
document.querySelectorAll('.cs').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const k=b.dataset.cs;window.sqlLoad?sqlLoad('cs_'+k,()=>open(k)):open(k)}));
document.querySelectorAll('.csx').forEach(b=>b.onclick=()=>close('work'));
document.querySelectorAll('.cspage [data-go]').forEach(b=>b.onclick=e=>{e.preventDefault();close(b.dataset.go)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&Object.values(P).some(x=>!x.hidden))close('work')});
// (case studies now open in the pop-up reader; this old full-screen version is only a fallback)
const m=__vh().match(/^#work\/(\w+)/);if(m)open(m[1],false);})();
/* résumé page */
(function(){const R=document.getElementById('rs');
const mon=d=>{const [y,m]=d.split('-').map(Number);return y*12+m-1};
R.querySelectorAll('.rd').forEach(el=>{const s=el.dataset.s,e=el.dataset.e;if(!s)return;const now=new Date(),em=e==='now'?now.getFullYear()*12+now.getMonth():mon(e);const n=em-mon(s)+1,y=Math.floor(n/12),m=n%12;
 el.insertAdjacentHTML('afterend',`<span class="dur">${[y?y+(y>1?' yrs':' yr'):'',m?m+(m>1?' mos':' mo'):''].filter(Boolean).join(' ')}</span>`)});
function open(push){document.querySelectorAll('.article').forEach(a=>{if(a!==R)a.hidden=true});R.hidden=false;R._p=push!==false;R.scrollTop=0;document.body.style.overflow='hidden';if(push!==false&&__vh()!=='#resume')history.pushState(null,'','/resume')}
function close(go){R.hidden=true;document.body.style.overflow='';if(__vh()==='#resume'){if(R._p)history.back();else history.replaceState(null,'','/'+(go&&go!=='home'?go:''))}if(go)setTimeout(()=>window.goPage&&goPage(go),60)}
document.querySelectorAll('.rsopen').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();window.sqlLoad?sqlLoad('resume',()=>open()):open()}));
R.querySelector('.rsx').onclick=()=>close();
R.querySelector('[data-go]').onclick=e=>{e.preventDefault();close('contact')};
R.querySelectorAll('.rproj.cs').forEach(a=>a.addEventListener('click',()=>{R.hidden=true}));
document.getElementById('rsPost').addEventListener('click',e=>{e.preventDefault();R.hidden=true;document.getElementById('pLLM').click()});
document.getElementById('rsPrint').onclick=()=>print();
addEventListener('keydown',e=>{if(e.key==='Escape'&&!R.hidden)close()});
addEventListener('popstate',()=>{if(__vh()==='#resume')open(false);else if(!R.hidden){R.hidden=true;document.body.style.overflow=''}});
if(__vh()==='#resume')open(false);})();
/* hero role as an SQL line: the value inside the quotes rolls up like a slot machine, and the rest of the line slides to fit */
/* hero role line: SELECT 'Data Analyst' AS role; the role fades out, AS role; glides smoothly to fit the next
   role while nothing is showing, then the next role fades in. No fixed gap. */
(function(){const fd=document.querySelector('.sqlf .fd'),fr=fd&&fd.querySelector('.fr');if(!fr)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const R=['Data Analyst','Analytics Engineer','Data Engineer'];let i=0;const w=ms=>new Promise(r=>setTimeout(r,ms));
  const natural=t=>{const keep=fr.textContent,old=fd.style.width;fd.style.width='auto';fr.textContent=t;const v=fd.getBoundingClientRect().width;fr.textContent=keep;fd.style.width=old;return v};
  addEventListener('resize',()=>{fd.style.width=''});
  async function next(){fd.classList.add('out');await w(400);                       // 1. fade the role out
    const from=fd.getBoundingClientRect().width;i=(i+1)%R.length;const to=natural(R[i]);
    fd.style.width=from+'px';void fd.offsetWidth;fd.classList.add('glide');fd.style.width=to+'px';   // 2. AS role; glides
    await w(450);fr.textContent=R[i];fd.classList.remove('glide');fd.style.width='';fd.classList.remove('out')}  // 3. fade in
  (function start(){const Ld=document.getElementById('ldr');if(Ld&&!Ld.classList.contains('out'))return setTimeout(start,150);
    setInterval(()=>{if(!document.hidden)next()},3200)})()})();
/* typing effect: hero role */
(function(){const el=document.querySelector('.role .tw');if(!el)return;const W=['Data Analyst','Analytics Engineer','Data Engineer'];
if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=W[0];return}
let w=0,i=0,del=false;function tick(){const t=W[w];if(!del){i++;el.textContent=t.slice(0,i);if(i===t.length){del=true;return setTimeout(tick,w===0?4200:2200)}return setTimeout(tick,70+Math.random()*60)}
 i--;el.textContent=t.slice(0,i);if(i===0){del=false;w=(w+1)%W.length;return setTimeout(tick,350)}setTimeout(tick,35)}
(function start(){const L=document.getElementById('ldr');if(L&&!L.classList.contains('out'))return setTimeout(start,150);setTimeout(tick,500)})()})();
/* share buttons on the blog post */
(function(){const URL_='https://www.bijay-paudel.com.np/writing/llm-layers',TITLE="1 API call → 8 layers: how a company's AI feature grows up";
const e=encodeURIComponent;document.querySelectorAll('#article .share').forEach(bar=>{
 bar.querySelector('[data-sh=li]').href='https://www.linkedin.com/sharing/share-offsite/?url='+e(URL_);
 bar.querySelector('[data-sh=x]').href='https://twitter.com/intent/tweet?url='+e(URL_)+'&text='+e(TITLE);
 const cp=bar.querySelector('[data-sh=copy]'),lab=cp.querySelector('span');
 cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(URL_)}catch(err){const t=document.createElement('textarea');t.value=URL_;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(_){}t.remove()}
  cp.classList.add('done');lab.textContent='Link copied ✓';setTimeout(()=>{cp.classList.remove('done');lab.textContent='Copy link'},2000)});
 const nat=bar.querySelector('[data-sh=native]');if(navigator.share&&matchMedia('(pointer:coarse)').matches){nat.hidden=false;nat.addEventListener('click',()=>navigator.share({title:TITLE,url:URL_}).catch(()=>{}))}})})();
/* clock */
(function(){const el=document.getElementById('clk');if(!el)return;setTimeout(()=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});const t=()=>el.textContent=f.format(new Date());t();setInterval(t,1000)},400)})();   // started a moment later: the first time-zone lookup is slow on phones
/* diagram tooltips */
(function(){const tip=document.getElementById('tip'),d=tip.textContent;document.querySelectorAll('#arch .node').forEach(n=>{n.addEventListener('mouseenter',()=>{tip.textContent='▸ '+n.dataset.tip;n.classList.add('lit')});n.addEventListener('mouseleave',()=>{tip.textContent=d;n.classList.remove('lit')})})})();
/* languages + repos */
(function(){const L=[['Python',644385,'#5eead4'],['JavaScript',407721,'#fbbf24'],['HTML',232559,'#f97316'],['CSS',229992,'#60a5fa'],['SCSS',60502,'#a78bfa'],['Other',38902,'#5f84a3']];
const tot=L.reduce((a,l)=>a+l[1],0);document.getElementById('bar').innerHTML=L.map(([k,v,c])=>`<i style="background:${c};flex:${v/tot}" title="${k}"></i>`).join('');
document.getElementById('keys').innerHTML=L.map(([k,v,c])=>`<span><em style="background:${c}"></em>${k} <b>${Math.max(1,Math.round(v/tot*100))}%</b></span>`).join('');
const R=[["fraud-operations-decision-intelligence","Python","Nov 17, 2026"],["fraud-mrp-v1","–","Oct 21, 2026"],["Excel-Skills-by-Forage","–","Oct 16, 2026"],["Data-Analysis-Road-Map","–","Oct 8, 2026"],["internsphere","CSS","Feb 23, 2025"]];
document.getElementById('repos').innerHTML=R.map(([n,l,d])=>`<a class="repo" href="https://github.com/CodeWithBijay/${n}"><b>${n}</b><span>${l} · ${d}</span></a>`).join('')})();
/* journey */
(function(){const J=CMS.journey||{};
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const when=e=>esc(String(e.when||'').replace(/\s*—\s*/g,' – '));
const now=e=>/present|expected|current|ongoing/i.test(e.when||'');
const tags=e=>(e.tags&&e.tags.length)?`<ul class="jt">${e.tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'';
const link=(e,label)=>e.link?`<a class="jl" href="${esc(e.link)}" target="_blank" rel="noopener">${label} <span aria-hidden="true">↗</span></a>`:'';
const ini=o=>String(o||'').split(/[\s,·]+/).filter(w=>/^[A-Za-z]/.test(w)&&!/^(of|the|and|for|at)$/i.test(w)).map(w=>w[0]).join('').slice(0,3).toUpperCase();
// Experience: a vertical timeline with a glowing dot for current roles
const R={
 exp:a=>`<ol class="jx">${a.map((e,i)=>`<li class="jx-i${now(e)?' now':''}" style="--i:${i}"><span class="jx-dot" aria-hidden="true"></span>
   <div class="jx-card"><div class="jx-hd"><div><h3>${esc(e.title)}</h3><div class="jx-org">${esc(e.org)}</div></div><div class="jx-when">${now(e)?'<em>Now</em>':''}<span>${when(e)}</span></div></div>${e.details?`<p>${esc(e.details)}</p>`:''}${e.highlight?`<span class="star">${esc(e.highlight)}</span>`:''}${tags(e)}${link(e,'Learn more')}
   ${(e.points&&e.points.length)?`<button type="button" class="jx-more" aria-expanded="false" aria-controls="jxp${i}"><span>Read more</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   <div class="jx-pts" id="jxp${i}" hidden><div><ul>${e.points.map((t,k)=>`<li style="--k:${k}">${esc(t)}</li>`).join('')}</ul></div></div>`:''}</div></li>`).join('')}</ol>`,
// Education: diploma-style cards
 edu:a=>`<div class="jd">${a.map((e,i)=>`<article class="jd-c${now(e)?' now':''}" style="--i:${i}">
   <div class="jd-top"><span class="jd-k">Degree ${String(a.length-i).padStart(2,'0')}</span>${now(e)?'<span class="jd-st"><i></i>In progress</span>':'<span class="jd-st done">✓ Completed</span>'}</div>
   <svg class="jd-ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9 3 19l21 10 21-10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 24v9c0 3 5 6 12 6s12-3 12-6v-9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M45 19v11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
   <h3>${esc(e.title)}</h3><div class="jd-org">${esc(e.org)}</div><div class="jd-when">${when(e)}</div>
   ${e.details?`<p>${esc(e.details)}</p>`:''}${e.highlight?`<span class="star">${esc(e.highlight)}</span>`:''}${tags(e)}${link(e,'School website')}</article>`).join('')}</div>`,
// Certificates: badge cards with an issuer seal
 cert:a=>`<div class="jc">${a.map((e,i)=>`<article class="jc-c" style="--i:${i}">
   <div class="jc-seal" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" class="jc-ring"/><circle cx="32" cy="32" r="23" class="jc-in"/></svg><b>${esc(ini(e.org))}</b></div>
   <div class="jc-b"><h3>${esc(e.title)}</h3><div class="jc-org">${esc(e.org)}${e.when&&!/^certificate$/i.test(e.when)?` · ${when(e)}`:''}</div>${e.details?`<p>${esc(e.details)}</p>`:''}${e.highlight?`<span class="star">${esc(e.highlight)}</span>`:''}${tags(e)}${link(e,'View credential')}</div></article>`).join('')}</div>`};
const D={exp:J.experience||[],edu:J.education||[],cert:J.certificates||[]};
const log=document.getElementById('log'),bs=[...document.querySelectorAll('.tabs button')];
// "What I did": slide the bullet points open / closed
log.addEventListener('click',e=>{const b=e.target.closest('.jx-more');if(!b)return;const p=document.getElementById(b.getAttribute('aria-controls'));if(!p)return;
  const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));b.querySelector('span').textContent=open?'Read less':'Read more';
  if(open){p.hidden=false;requestAnimationFrame(()=>p.classList.add('open'))}else{p.classList.remove('open');const done=()=>{if(!p.classList.contains('open'))p.hidden=true};p.addEventListener('transitionend',done,{once:true});setTimeout(done,450)}});
function show(k){bs.forEach(b=>{const on=b.dataset.t===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;if(on)log.setAttribute('aria-labelledby',b.id)});
  log.dataset.kind=k;log.innerHTML=D[k].length?R[k](D[k]):'<p class="jempty">Nothing here yet.</p>'}
bs.forEach(b=>b.onclick=()=>{show(b.dataset.t);log.classList.remove('go');void log.offsetWidth;log.classList.add('go')});
bs.forEach((b,i)=>b.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const n=bs[(i+(e.key==='ArrowRight'?1:bs.length-1))%bs.length];n.focus();n.click()}));show('exp')})();
/* reveal + count-up + nav highlight */
(function(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');e.target.querySelectorAll('[data-n]').forEach(el=>{const n=+el.dataset.n,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1100);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)});io.unobserve(e.target)}),{threshold:.15});
document.querySelectorAll('.rv').forEach(s=>io.observe(s));
})();

/* contact form -> /api/contact (spam checks, Neon backup, Resend email) */
/* contact pop-up: the button opens the form in a small "app window"; Esc, Cancel, × or the backdrop close it */
(function(){const cm=document.getElementById('cm'),open=document.getElementById('cfOpen');if(!cm)return;let back=null;
  const focusables=()=>[...cm.querySelectorAll('a[href],button:not([disabled]),input:not([tabindex="-1"]),textarea')].filter(x=>x.offsetParent);
  // Tally flies from its spot on the page into the form when it opens, and back again when it closes
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,critter=document.getElementById('cmTally');
  const home=()=>document.getElementById('tally');
  function fly(from,to,pose,done){const src=document.querySelector(`#tally .tl-pose[data-m="${pose}"]`)||document.querySelector('#tally .tl-pose');
    if(calm||!src||!from||!to||!from.width||!to.width){done();return}
    const c=src.cloneNode();c.className='tally-fly';c.removeAttribute('data-m');
    Object.assign(c.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});document.body.appendChild(c);
    const dx=to.left-from.left,dy=to.top-from.top,s=to.width/from.width,lift=Math.min(160,Math.abs(dx)*.25+60);
    const a=c.animate([{transform:'translate(0,0) scale(1) rotate(0deg)'},{transform:`translate(${dx*.45}px,${dy*.45-lift}px) scale(${(1+s)/2}) rotate(${dx<0?-14:14}deg)`,offset:.5},
      {transform:`translate(${dx}px,${dy}px) scale(${s}) rotate(0deg)`}],{duration:780,easing:'cubic-bezier(.45,.05,.25,1)'});
    a.onfinish=a.oncancel=()=>{c.remove();done()}}
  const rect=el=>{const r=el&&el.getBoundingClientRect();return r&&r.width?r:null};
  function show(){if(!cm.hidden)return;back=document.activeElement;const st0=document.getElementById('cfStatus');if(st0&&st0.className==='ok'){st0.className='';st0.textContent=''}cm.hidden=false;document.body.style.overflow='hidden';requestAnimationFrame(()=>requestAnimationFrame(()=>cm.classList.add('in')));setTimeout(()=>{const n=document.getElementById('n');n&&n.focus()},60);
    const h=home();if(!critter||!h)return;const from=rect(h.querySelector('.tl-pose.on'));critter.classList.add('waiting');
    // wait for the window to settle, then Tally flies over and waves hello
    setTimeout(()=>{if(cm.hidden||!cm.classList.contains('in')){critter.classList.remove('waiting');return}h.classList.add('away');fly(from,rect(critter.querySelector('.ct-pose')),'happy',()=>{critter.classList.remove('waiting');critter.classList.remove('hop');void critter.offsetWidth;critter.classList.add('hop')})},260)}
  function hide(pose){if(cm.hidden)return;const h=home(),from=critter&&rect(critter.querySelector('.ct-pose')),to=h&&rect(h.querySelector('.tl-pose'));
    if(critter)critter.classList.add('waiting');cm.classList.remove('in');document.body.style.overflow='';setTimeout(()=>{cm.hidden=true},220);back&&back.focus&&back.focus();
    if(h)fly(from,to,typeof pose==='string'?pose:'neutral',()=>{h.classList.remove('away');critter&&critter.classList.remove('waiting')})}
  window.openContact=show;window.closeContact=hide;
  open&&open.addEventListener('click',show);
  cm.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>hide()));
  addEventListener('keydown',e=>{if(cm.hidden)return;if(e.key==='Escape'){e.stopPropagation();hide()}
    if(e.key==='Tab'){const f=focusables();if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}},true);
  if(location.hash==='#write'||new URLSearchParams(location.search).has('write'))setTimeout(show,400)})();
/* contact pop-up Tally: watches what you type (eyes follow the cursor), covers its eyes while you type your email,
   smiles at a valid email, frowns at missing fields and hops when the message is sent.
   Idea from Darin Senneff's animated login avatar, rebuilt for Tally without libraries. */
(function(){const t=document.getElementById('cmTally'),f=document.getElementById('contact-form');if(!t||!f)return;
  // face style B: big glossy eyes with sparkles, blush when happy or shy, a little tear when sad
  const fg=t.querySelector('.ct-f'),poses=[...t.querySelectorAll('.ct-pose')],say=document.getElementById('ctSay');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let moodT=0,sayT=0,hold=0,cur='neutral',lx=0,ly=0,typedAt=0;
  const EYE=(cx,cy,h)=>`<ellipse cx="${cx}" cy="${cy}" rx="17" ry="${19*h}" fill="#e8fffb"/><g class="ct-pg" data-h="${h}"><ellipse cx="${cx}" cy="${cy}" rx="12" ry="${14*h}" fill="#0b2238"/><circle cx="${cx-4}" cy="${cy-6*h}" r="4.2" fill="#fff"/><circle cx="${cx+4}" cy="${cy+4*h}" r="1.8" fill="#fff"/></g>`;
  const BLUSH='<ellipse cx="28" cy="74" rx="8" ry="4" fill="#fb7185" opacity=".45"/><ellipse cx="118" cy="74" rx="8" ry="4" fill="#fb7185" opacity=".45"/>';
  const FACE={
    neutral:()=>EYE(48,50,1)+EYE(98,50,1)+'<path d="M66 82 Q73 86 80 82" stroke="#5eead4" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
    look:()=>EYE(48,50,1)+EYE(98,50,1)+'<path d="M66 81 Q73 87 80 81" stroke="#5eead4" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
    happy:()=>'<path d="M32 54 Q48 34 64 54M82 54 Q98 34 114 54" stroke="#e8fffb" stroke-width="7" fill="none" stroke-linecap="round"/>'+BLUSH+'<path d="M60 76 Q73 92 86 76 Z" fill="#5eead4"/>',
    sad:()=>EYE(48,54,.8)+EYE(98,54,.8)+'<path d="M30 42 L58 33M116 42 L88 33" stroke="#e8fffb" stroke-width="5" stroke-linecap="round"/><path d="M62 86 Q73 78 84 86" stroke="#5eead4" stroke-width="4.5" fill="none" stroke-linecap="round"/><path class="ct-tear" d="M110 68 q3 6 0 9 q-3-3 0-9" fill="#7dd3fc"/>',
    laugh:()=>'<path d="M30 52 L46 44 L30 36M116 52 L100 44 L116 36" stroke="#e8fffb" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+BLUSH+'<path d="M56 68 Q73 70 90 68 Q88 94 73 94 Q58 94 56 68Z" fill="#5eead4"/><path d="M64 86 Q73 80 82 86 Q78 93 73 93 Q68 93 64 86Z" fill="#fb7185"/><path class="ct-tear" d="M20 58 q3 6 0 9 q-3-3 0-9M126 58 q3 6 0 9 q-3-3 0-9" fill="#7dd3fc"/>',
    // option D: looks up and away with a little "o" mouth, whistling ♪ (pupils fixed, so they don't follow the cursor)
    shy:()=>'<ellipse cx="48" cy="50" rx="17" ry="19" fill="#e8fffb"/><ellipse cx="98" cy="50" rx="17" ry="19" fill="#e8fffb"/><ellipse cx="40" cy="40" rx="10" ry="12" fill="#0b2238"/><ellipse cx="90" cy="40" rx="10" ry="12" fill="#0b2238"/><circle cx="37" cy="35" r="3.4" fill="#fff"/><circle cx="87" cy="35" r="3.4" fill="#fff"/><circle class="ct-o" cx="75" cy="82" r="4.5" fill="none" stroke="#5eead4" stroke-width="3.5"/><g class="ct-notes" font-family="sans-serif"><text class="n1" x="86" y="90" font-size="17" fill="#5eead4">♪</text><text class="n2" x="86" y="90" font-size="15" fill="#7dd3fc">♫</text></g>'};
  function look(x,y){lx=x;ly=y;fg.querySelectorAll('.ct-pg').forEach(g=>{const h=+g.dataset.h;g.setAttribute('transform',`translate(${(x*.9).toFixed(2)} ${(y*h).toFixed(2)})`)})}
  function mood(m,ms){cur=m;fg.innerHTML=(FACE[m]||FACE.neutral)();look(lx,ly);
    const pose=m==='happy'||m==='laugh'?'happy':m==='sad'?'sad':'neutral';poses.forEach(p=>p.classList.toggle('on',p.dataset.m===pose));
    clearTimeout(moodT);hold=ms?Date.now()+ms:0;if(ms)moodT=setTimeout(()=>mood(document.activeElement&&f.contains(document.activeElement)?'look':'neutral'),ms)}
  function talk(txt,ms){say.textContent=txt;t.classList.add('says');clearTimeout(sayT);sayT=setTimeout(()=>t.classList.remove('says'),ms||2200)}
  // gentle blink every few seconds (only on the open-eyed faces)
  if(!calm)setInterval(()=>{if(cur==='happy'||cur==='shy'||cur==='laugh'||t.classList.contains('cover')||document.getElementById('cm').hidden)return;t.classList.add('blink');setTimeout(()=>t.classList.remove('blink'),140)},3600);
  const cv=document.createElement('canvas').getContext('2d');
  // where the text cursor is, from 0 (start of the field) to 1 (end): eyes sweep left → right as the line grows
  function caret(el){const cs=getComputedStyle(el);cv.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const before=el.value.slice(0,el.selectionStart??el.value.length),line=before.split('\n').pop();
    const w=cv.measureText(line).width*(1+parseFloat(cs.letterSpacing||0)/16),rows=before.split('\n').length-1;
    return{x:Math.min(1,w/Math.max(1,el.clientWidth-10)),row:rows}}
  function follow(el){typedAt=Date.now();const c=caret(el),id=el.id;const x=-5+c.x*10,y=(id==='m'?4+Math.min(1.5,c.row*.6):id==='e'?2:1.5);look(x,y);
    t.style.setProperty('--tilt',calm?'0deg':((c.x-.4)*7).toFixed(2)+'deg')}
  const hands=on=>t.classList.toggle('cover',on);
  f.addEventListener('focusin',e=>{const el=e.target;if(!el.matches('input,textarea')||el.name==='website')return;
    if(el.id==='e'){hands(false);mood('shy');talk('Not looking, promise ♪',2400)}else{hands(false);mood('look');follow(el)}});
  f.addEventListener('focusout',e=>{const el=e.target;if(el.id==='e'){hands(false);if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())){mood('happy',1600);talk('Nice, got your email ✓',1800)}}
    setTimeout(()=>{if(!f.contains(document.activeElement)){look(0,0);t.style.setProperty('--tilt','0deg');if(Date.now()>hold)mood('neutral')}},30)});
  f.addEventListener('input',e=>{const el=e.target;if(el.id==='n'||el.id==='m')follow(el)});
  ['keyup','click','select'].forEach(ev=>f.addEventListener(ev,e=>{const el=e.target;if(el.id==='n'||el.id==='m')follow(el)}));
  // react to the result of pressing Send (the form code sets the status text)
  const st=document.getElementById('cfStatus');
  new MutationObserver(()=>{if(st.className==='err'){hands(false);mood('sad',2200);talk('Something’s missing…',2000)}
    else if(st.className==='ok'){hands(false);mood('happy',3500);talk('Sent! Bijay will reply soon 🎉',3200);if(!calm){t.classList.remove('hop');void t.offsetWidth;t.classList.add('hop')}
      // after a moment the window closes and Tally flies back to its spot on the page
      setTimeout(()=>{const cmEl=document.getElementById('cm');if(cmEl&&!cmEl.hidden&&window.closeContact)window.closeContact('happy')},2400)}}).observe(st,{attributes:true,childList:true});
  // eyes follow the mouse anywhere on screen (the typing caret wins for a moment while you type)
  let mr=0,mxp=0,myp=0;
  addEventListener('pointermove',e=>{mxp=e.clientX;myp=e.clientY;if(mr)return;mr=requestAnimationFrame(()=>{mr=0;
    if(document.getElementById('cm').hidden||cur==='shy'||cur==='laugh'||Date.now()-typedAt<1200)return;
    const r=t.getBoundingClientRect();if(!r.width)return;const dx=mxp-(r.left+r.width*.42),dy=myp-(r.top+r.height*.3),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/260);
    look(dx/d*5*k,dy/d*4*k)})},{passive:true});
  // click Tally: a hop and a hello; click it a few times quickly and it bursts out laughing, shaking all over
  let taps=[],laughT=0;t.style.cursor='pointer';
  t.addEventListener('click',()=>{const now=Date.now();taps=taps.filter(x=>now-x<1500);taps.push(now);
    if(taps.length>=3){taps=[];mood('laugh',2200);talk(['Hahaha, that tickles! 😆','Hehe, stop it! 🤣','Ahaha, okay okay! 😂'][Math.random()*3|0],2000);
      if(!calm){t.classList.remove('laugh');void t.offsetWidth;t.classList.add('laugh');clearTimeout(laughT);laughT=setTimeout(()=>t.classList.remove('laugh'),2200)}}
    else if(cur!=='laugh'){mood('happy',900);talk(taps.length===1?'Hi! 👋':'Hehe…',1000);if(!calm){t.classList.remove('hop');void t.offsetWidth;t.classList.add('hop')}}});
  mood('neutral');look(0,0)})();
(function(){const f=document.getElementById('contact-form'),st=document.getElementById('cfStatus');if(!f)return;const def=st.textContent;
// Sends to this site's own /api/contact, which checks for spam, saves a copy and emails Bijay. t = time on page (bots are instant).
const t0=Date.now();
f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');st.className='';st.textContent=def});
f.addEventListener('submit',async e=>{e.preventDefault();const el=f.elements,bad=[];
 if(!el.name.value.trim())bad.push(el.name);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim()))bad.push(el.email);if(!el.message.value.trim())bad.push(el.message);
 bad.forEach(x=>x.closest('.fld').classList.add('bad'));if(bad.length){st.className='err';st.textContent=bad[0]===el.email&&el.email.value?'Please enter a valid email.':'Please fill in every field.';bad[0].focus();return}
 const btn=f.querySelector('button[type=submit]');btn.disabled=true;st.className='';st.textContent='Sending…';
  try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:el.name.value,email:el.email.value,message:el.message.value,website:f.elements.website?f.elements.website.value:'',t:Date.now()-t0})});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(r.status>=500?'failed':(j.error||'failed'))}window.trackClick&&trackClick('contact_form');st.className='ok';st.textContent='Sent ✓ Thanks, '+el.name.value.trim().split(' ')[0]+'. I will reply soon.';f.reset()}
 catch(err){st.className='err';const m=err&&err.message;st.textContent=m&&m!=='failed'&&!/fetch|network/i.test(m)?m:'Could not send just now. Please email '+EMAIL_ADDR+' or message me on LinkedIn.'}
 btn.disabled=false})})();


/* photo: liquid reveal of a blueprint version around the cursor (WebGL, no libraries) */
// let the browser breathe between groups of features (keeps each start-up task short)
setTimeout(()=>{
(function(){const fig=document.getElementById('ph');if(!fig)return;const box=fig.querySelector('.phbox'),img=box.querySelector('img'),cv=box.querySelector('canvas');
const gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false});if(!gl)return;
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 m;uniform float h;uniform float time;uniform vec2 sc;uniform float ar;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 perm(vec4 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec3 v3){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v3+dot(v3,C.yyy));vec3 x0=v3-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
 vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
 float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 hh=1.-abs(x)-abs(y);
 vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(hh,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
 vec3 p0=vec3(a0.xy,hh.x);vec3 p1=vec3(a0.zw,hh.y);vec3 p2=vec3(a1.xy,hh.z);vec3 p3=vec3(a1.zw,hh.w);vec4 norm=inversesqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
 vec4 mm=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);mm=mm*mm;return 42.*dot(mm*mm,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
vec2 cover(vec2 u){return u*sc+(1.-sc)*vec2(.5,.5);}
void main(){vec3 col=texture2D(t,cover(v)).rgb;
 float lum=dot(col,vec3(.299,.587,.114));vec3 bp=mix(vec3(.027,.10,.17),vec3(.37,.92,.83),smoothstep(.12,.95,lum));
 vec2 g=fract(v*vec2(36.,45.));float grid=max(step(.94,g.x),step(.94,g.y));bp=mix(bp,vec3(.49,.83,.99),grid*.22);
 vec2 q=vec2(v.x*ar,v.y),mq=vec2(m.x*ar,m.y);float d=distance(q,mq);
 float n=snoise(vec3(v*4.2,time*.35))*.55+snoise(vec3(v*11.,time*.6))*.25;
 float mask=smoothstep(.48,.52,h*(1.05-d*2.1)+n*.42*h);
 gl_FragColor=vec4(mix(bp,col,mask),1.);}`;
function sh(type,src){const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),uM=U('m'),uH=U('h'),uT=U('time'),uS=U('sc'),uA=U('ar');
const tex=gl.createTexture();let ready=false,iw=1,ih=1;
function load(){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 iw=img.naturalWidth;ih=img.naturalHeight;ready=true;size();fig.classList.add('gl');draw()}
img.loading='eager';if(img.complete&&img.naturalWidth)setTimeout(load);else img.addEventListener('load',load,{once:true});
let W=1,H=1;function size(){const r=box.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2);W=Math.max(1,r.width*dp|0);H=Math.max(1,r.height*dp|0);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);
 const ca=W/H,ia=iw/ih;gl.uniform2f(uS,ca>ia?1:ca/ia,ca>ia?ia/ca:1);gl.uniform1f(uA,ca)}
if(window.ResizeObserver)new ResizeObserver(()=>{if(ready){size();draw()}}).observe(box);
let mx=.5,my=.4,tx=.5,ty=.4,h=0,th=0,raf=null,t0=performance.now(),rx=0,ry=0,trx=0,tryy=0;const TILT=24;fig.style.perspective='900px';box.style.transformStyle='preserve-3d';box.style.willChange='transform';
function tilt(){trx=th?-(ty-.5)*2*TILT:0;tryy=th?(tx-.5)*2*TILT:0}
box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;th=1;tilt();fig.classList.add('on');kick()});
box.addEventListener('pointerleave',()=>{th=0;tilt();fig.classList.remove('on');kick()});
box.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){th=th?0:1;const r=box.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;fig.classList.toggle('on',!!th);tilt();kick()}});
function kick(){if(!raf)raf=requestAnimationFrame(step)}
function step(){raf=null;mx+=(tx-mx)*.1;my+=(ty-my)*.1;h+=(th-h)*.06;rx+=(trx-rx)*.09;ry+=(tryy-ry)*.09;
 const k=Math.hypot(rx,ry)/TILT;box.style.transform=`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(1+.04*h).toFixed(3)})`;box.style.boxShadow=`${(-ry*.9).toFixed(1)}px ${(rx*.9+14*h).toFixed(1)}px ${(30*h+10).toFixed(0)}px rgba(0,0,0,${(.25+.3*k).toFixed(2)}), 0 0 0 1px rgba(94,234,212,${(.15+.35*h).toFixed(2)})`;
 draw();if(h>.002||Math.abs(th-h)>.002||Math.abs(rx)>.05||Math.abs(ry)>.05)kick()}
function draw(){if(!ready)return;gl.uniform2f(uM,mx,my);gl.uniform1f(uH,h);gl.uniform1f(uT,(performance.now()-t0)/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
})();


/* cursor trail: a chain of chevrons that follows the mouse (after codepen.io/nosir/pen/adOqyX) */
(function(){
  if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=document.createElement('canvas');c.id='trail';c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998';
  document.body.appendChild(c);const x=c.getContext('2d');
  const N=15,SPEED=.2,SIZE=18;let W=0,H=0,dpr=1,mx=-100,my=-100,seen=false,raf=null,still=0;
  const P=Array.from({length:N},()=>({x:-100,y:-100,a:0}));
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
  size();addEventListener('resize',size);
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(!seen){seen=true;P.forEach(p=>{p.x=mx;p.y=my})}still=0;kick()},{passive:true});
  document.addEventListener('mouseleave',()=>{seen=false;x.clearRect(0,0,W,H)});
  function kick(){if(!raf)raf=requestAnimationFrame(draw)}
  function draw(){raf=null;x.clearRect(0,0,W,H);if(!seen)return;let moving=0;
    for(let i=0;i<N;i++){const p=P[i],t=i?P[i-1]:{x:mx,y:my},dx=t.x-p.x,dy=t.y-p.y;
      p.x+=dx*SPEED;p.y+=dy*SPEED;if(Math.abs(dx)+Math.abs(dy)>.3){p.a=Math.atan2(dy,dx);moving++}
      const k=Math.cos(Math.PI/2*((i+1)/N));if(k<.02)continue;
      x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(k,k);
      x.beginPath();x.moveTo(-SIZE/2*1.732,-SIZE/2);x.lineTo(0,0);x.lineTo(-SIZE/2*1.732,SIZE/2);x.lineTo(-SIZE/2*1.2,0);x.closePath();
      x.fillStyle=i<5?'#5eead4':'#7dd3fc';x.globalAlpha=.95-i*.03;x.fill();x.restore()}
    x.globalAlpha=1;if(moving)kick();else if(++still<4)kick()}
})();



/* page-view tracking for /stats: no cookies, sends only the page address and where the visitor came from */
(function(){try{if(/[?&]nostats/.test(location.search))localStorage.setItem('nostats','1');if(localStorage.getItem('nostats'))return}catch(e){}
let last='';function t(){const p=location.pathname;if(p===last)return;if(window.__tallyTour){last=p;return}const first=!last;last=p;
 const body=JSON.stringify({path:p,ref:first?document.referrer:''});
 try{if(navigator.sendBeacon)navigator.sendBeacon('/api/track',new Blob([body],{type:'application/json'}));else fetch('/api/track',{method:'POST',body,keepalive:true})}catch(e){}}
const ps=history.pushState;history.pushState=function(){const r=ps.apply(this,arguments);setTimeout(t,0);return r};
addEventListener('popstate',()=>setTimeout(t,0));t();
 // clicks that matter: which kind of link was clicked, nothing else
 const send=k=>{const b=JSON.stringify({kind:k,path:location.pathname});try{if(navigator.sendBeacon)navigator.sendBeacon('/api/track',new Blob([b],{type:'application/json'}));else fetch('/api/track',{method:'POST',body:b,keepalive:true})}catch(e){}};
 window.trackClick=send;
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';
  const k=/^mailto:/i.test(h)?'email':/linkedin\.com|lnkd\.in/i.test(h)?'linkedin':/github\.com/i.test(h)?'github':/resume\.pdf|^\/resume/i.test(h)?'resume':/cal\.com|calendly\.com/i.test(h)?'booking':'';
  if(k)send(k)},true)})();


/* Scroll effects (written for this site, no libraries):
   1. Blueprint diagrams draw themselves (boxes and arrows sketch in) when they scroll into view.
   2. Key phrases get a mint highlighter sweep as they come into view. Both are skipped for reduced-motion users. */
setTimeout(()=>{
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  const once=(els,fn,th)=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}}),{threshold:th||.35});els.forEach(el=>io.observe(el))};
  // 1. draw diagrams
  const svgs=[...document.querySelectorAll('.proj .r svg, .afig svg')];
  svgs.forEach(svg=>{let k=0;
    svg.querySelectorAll('rect,path,line,polyline,circle').forEach(el=>{if(el.closest('defs,marker'))return;
      const dashed=el.classList.contains('fl')||el.getAttribute('stroke-dasharray')||getComputedStyle(el).strokeDasharray!=='none';
      let len=0;try{len=el.tagName==='rect'?2*((+el.getAttribute('width')||0)+(+el.getAttribute('height')||0)):el.getTotalLength()}catch(e){}
      const d=(k++)*70;
      if(dashed||!len){el.style.opacity='0';el.dataset.bp='fade';el.style.transition=`opacity .5s ease ${d+250}ms`}
      else{el.style.strokeDasharray=len;el.style.strokeDashoffset=len;el.style.fillOpacity='0';el.dataset.bp='draw';
        el.style.transition=`stroke-dashoffset .8s cubic-bezier(.6,.1,.3,1) ${d}ms, fill-opacity .5s ease ${d+450}ms`}});
    svg.querySelectorAll('text').forEach((t,j)=>{t.style.opacity='0';t.dataset.bp='fade';t.style.transition=`opacity .45s ease ${300+j*35+Math.min(k,14)*40}ms`})});
  once(svgs,svg=>{svg.querySelectorAll('[data-bp]').forEach(el=>{if(el.dataset.bp==='draw'){el.style.strokeDashoffset='0';el.style.fillOpacity=''}else el.style.opacity=''});
    // tidy up afterwards so the existing flow animations keep working
    setTimeout(()=>svg.querySelectorAll('[data-bp="draw"]').forEach(el=>{el.style.strokeDasharray='';el.style.strokeDashoffset='';el.style.transition=''}),2600)},.3);
  // 2. highlighter sweep on key phrases
  const about=document.querySelector('#about p b');
  const hl=[...document.querySelectorAll('.hero .lead b, .cspage .al p > b:first-child')];if(about)hl.push(about);
  hl.forEach(b=>b.classList.add('hl'));
  once(hl,b=>b.classList.add('on'),.9);
})();

/* Interaction effects, written for this site (ideas from freefrontend.com, no libraries):
   cursor spotlight on cards · count-up numbers · reading progress bar · magnetic buttons · staggered Journey rows.
   Motion effects are skipped for reduced-motion users; hover effects only run on devices with a mouse. */
(function(){const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const once=(els,fn,th)=>{if(!('IntersectionObserver' in window)){els.forEach(fn);return}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}}),{threshold:th||.4});els.forEach(el=>io.observe(el))};

  // 2. cursor spotlight on cards (a soft glow follows the mouse; the border lights up near it)
  if(mouse)document.querySelectorAll('.proj, .kpis > div').forEach(c=>{c.classList.add('spot');
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});

  // 3. count-up numbers in the case-study summary boxes (keeps any unit, e.g. "90 days")
  const nums=[...document.querySelectorAll('.kpis b')].filter(b=>/^\s*[\d,.]+/.test(b.textContent));
  if(!calm)nums.forEach(b=>{const m=b.textContent.match(/^(\s*)([\d,.]+)(.*)$/s);b.dataset.cu=m[2];b.dataset.cs=m[3];b.textContent='0'+m[3]});
  if(!calm)once(nums,b=>{const target=parseFloat(b.dataset.cu.replace(/,/g,'')),dec=(b.dataset.cu.split('.')[1]||'').length,t0=performance.now();
    (function f(t){const k=Math.min(1,(t-t0)/1200),v=target*(1-Math.pow(1-k,3));b.textContent=(dec?v.toFixed(dec):Math.round(v).toLocaleString())+b.dataset.cs;if(k<1)requestAnimationFrame(f)})(t0)},.6);
  window.countUp=(el,target,suffix)=>{if(calm){el.textContent=target.toLocaleString()+(suffix||'');return}const t0=performance.now();
    (function f(t){const k=Math.min(1,(t-t0)/1200);el.textContent=Math.round(target*(1-Math.pow(1-k,3))).toLocaleString()+(suffix||'');if(k<1)requestAnimationFrame(f)})(t0)};

  // 4. reading progress bar on case studies and the blog post (they scroll inside their own panel)
  document.querySelectorAll('.cspage, #article').forEach(a=>{const bar=document.createElement('div');bar.className='readbar';bar.setAttribute('aria-hidden','true');(a.querySelector('.abar')||a).appendChild(bar);
    const upd=()=>{const m=a.scrollHeight-a.clientHeight;bar.style.transform=`scaleX(${m>0?Math.min(1,a.scrollTop/m):0})`};a.addEventListener('scroll',upd,{passive:true});new MutationObserver(upd).observe(a,{attributes:true,attributeFilter:['hidden']})});

  // 5. magnetic buttons: main buttons lean a little toward the cursor
  if(mouse&&!calm)document.querySelectorAll('.btn.pri, .btn.codebtn').forEach(b=>{b.classList.add('mag');
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${((e.clientX-r.left)/r.width-.5)*10}px,${((e.clientY-r.top)/r.height-.5)*8}px)`});
    b.addEventListener('pointerleave',()=>{b.style.transform=''})});

  // 6. Journey rows slide in one after another when the section scrolls into view (and on tab switch)
  const lg=document.getElementById('log');if(lg&&!calm){lg.classList.add('stg');once([lg],el=>el.classList.add('go'),.2)}
})();

/* 3D touches (CSS 3D + a little JS, no libraries):
   1 tilting blueprint sheet · 2 layered name · 4 grid horizon (CSS only) · 5 flip-to-spec project figures.
   Mouse-driven tilts only run with a mouse; reduced-motion visitors get a still version. */
(function(){const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  // a card that tilts toward the cursor, with a light sheen that follows it
  function tilt(el,max){if(!el||!mouse||calm)return;el.classList.add('tilt3d');const sh=document.createElement('i');sh.className='sheen';sh.setAttribute('aria-hidden','true');el.appendChild(sh);
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      el.style.transform=`perspective(1100px) rotateX(${((.5-y)*max).toFixed(2)}deg) rotateY(${((x-.5)*max).toFixed(2)}deg)`;el.style.setProperty('--sx',x*100+'%');el.style.setProperty('--sy',y*100+'%');el.classList.add('on')});
    el.addEventListener('pointerleave',()=>{el.style.transform='';el.classList.remove('on')})}
  // 1. the homepage blueprint sheet
  tilt(document.querySelector('.hero .sheet'),7);

  // 2. layered name: the dotted and outlined lines sit on different depths and shift with the mouse
  const h1=document.getElementById('nameH1'),hero=document.querySelector('.hero');
  // each word moves on its own: the mouse over "Bijay" shifts only Bijay, over "Paudel" only Paudel
  if(h1&&hero&&mouse&&!calm){h1.classList.add('depth');const bjw=document.getElementById('bj'),pdw=h1.querySelector('.outline');
    const set=(k,x,y)=>{h1.style.setProperty('--'+k+'x',x);h1.style.setProperty('--'+k+'y',y)};
    const part=(el,e)=>{const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom?[((e.clientX-r.left)/r.width-.5).toFixed(3),((e.clientY-r.top)/r.height-.5).toFixed(3)]:null};
    h1.addEventListener('pointermove',e=>{const b=bjw&&part(bjw,e),p=pdw&&part(pdw,e);b?set('b',b[0],b[1]):set('b',0,0);p?set('p',p[0],p[1]):set('p',0,0)});
    h1.addEventListener('pointerleave',()=>{set('b',0,0);set('p',0,0)})}

  // 5. (removed) project figures used to flip to a spec sheet; that info is already in the text beside each diagram
})();

/* Live line under the hero button: real numbers from the site's own pipeline (/api/pulse). Hidden if anything fails. */
(function(){const ll=document.getElementById('liveLine'),tx=document.getElementById('liveTxt');if(!ll||!tx)return;
  fetch('/api/pulse',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(p=>{if(!p||!p.views30)return;
    const ago=p.lastRun?Math.max(0,Math.round((Date.now()-new Date(p.lastRun))/3600e3)):null;
    const when=ago===null?'':ago<1?'pipeline ran under an hour ago':ago<48?`pipeline ran ${ago} h ago`:`pipeline ran ${Math.round(ago/24)} days ago`;
    tx.innerHTML='';const num=document.createElement('span');num.textContent='0';tx.append(num,document.createTextNode(' page views tracked this month'+(when?' · '+when:'')));ll.hidden=false;window.countUp?countUp(num,p.views30):num.textContent=p.views30.toLocaleString()}).catch(()=>{})})();

/* Tally: the little robot assistant. Floats along the bottom of the screen with three moods, a sonar ping,
   page reactions, sleep, curiosity, a rise-in entrance, chat celebrations, scroll leans, look-around and a playful dodge.
   Extras: quick actions, job-description matcher, guided tour, page-aware help, live visitor lines, seasonal outfits,
   returning-visitor memory, local greetings, easter eggs (click fast / type "tally"), optional sounds and dragging.
   Clicking it opens the existing chat (the old Pixel button stays hidden and does the chat work). */
// let the browser breathe between groups of features (keeps each start-up task short)
setTimeout(()=>{
(function(){
const pxBot=document.getElementById('pxBot'),pxChat=document.getElementById('pxChat');if(!pxBot||!pxChat)return;
const CALL_URL='';   // paste a Calendly / Cal.com link here and "Book a call" opens it; empty = use the contact form
const EMAIL=EMAIL_ADDR;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const qs=new URLSearchParams(location.search);
const bot=document.createElement('div');bot.id='tally';bot.setAttribute('role','button');bot.tabIndex=0;
bot.innerHTML=`<span class="tl-sr">Chat with Tally, Bijay's assistant. </span><div class="tl-bub" id="tlBub">Hi! Ask me about Bijay</div>
  <div class="tl-ping" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="tl-zz" aria-hidden="true"><span>z</span><span>z</span><span>z</span></div>
  <div class="tl-stars" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
  <img class="tl-pose on" data-m="neutral" src="/tally/neutral.webp" alt="" draggable="false">
  <img class="tl-pose" data-m="happy" src="/tally/happy.webp" alt="" draggable="false">
  <img class="tl-pose" data-m="sad" src="/tally/sad.webp" alt="" draggable="false">
  <svg class="tl-face" id="tlFace" viewBox="0 0 146 99" aria-hidden="true">
    <g id="tlBrows" fill="none" stroke="#e8fffb" stroke-width="5" stroke-linecap="round"><path id="tlBrowL"/><path id="tlBrowR"/></g>
    <g class="tl-blush"><ellipse cx="26" cy="76" rx="8" ry="4" fill="#fb7185" opacity=".45"/><ellipse cx="120" cy="76" rx="8" ry="4" fill="#fb7185" opacity=".45"/></g>
    <g id="tlEyes"><g class="tl-eye" transform="translate(48 54)"><g class="tl-eo"><ellipse rx="17" ry="19" fill="#e8fffb"/><g class="tl-pup"><ellipse rx="12" ry="14" fill="#0b2238"/><circle cx="-4" cy="-6" r="4.2" fill="#fff"/><circle cx="4" cy="4" r="1.8" fill="#fff"/></g></g><path class="tl-hap" d="M-16 4 Q0 -16 16 4" fill="none" stroke="#e8fffb" stroke-width="7" stroke-linecap="round"/></g>
      <g class="tl-eye" transform="translate(98 54)"><g class="tl-eo"><ellipse rx="17" ry="19" fill="#e8fffb"/><g class="tl-pup"><ellipse rx="12" ry="14" fill="#0b2238"/><circle cx="-4" cy="-6" r="4.2" fill="#fff"/><circle cx="4" cy="4" r="1.8" fill="#fff"/></g></g><path class="tl-hap" d="M-16 4 Q0 -16 16 4" fill="none" stroke="#e8fffb" stroke-width="7" stroke-linecap="round"/></g></g>
    <path class="tl-tear" d="M114 70 q3 6 0 9 q-3-3 0-9" fill="#7dd3fc"/>
    <path id="tlMouth" fill="none" stroke="#5eead4" stroke-width="5" stroke-linecap="round"/>
  </svg>
  <svg class="tl-hat" id="tlHat" viewBox="0 0 70 30" aria-hidden="true"></svg>
  <svg class="tl-mug" id="tlMug" viewBox="0 0 24 24" aria-hidden="true" hidden></svg>
  <div class="tl-shadow" id="tlSh"></div>`;document.body.appendChild(bot);
const bub=bot.querySelector('#tlBub'),sh=bot.querySelector('#tlSh');
const poses=[...bot.querySelectorAll('.tl-pose')],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=innerWidth,H=innerHeight;addEventListener('resize',()=>{W=innerWidth;H=innerHeight});
const chatOpen=()=>!pxChat.hidden;let wasOpen=false;
const T=window.tallyChat||{};

/* ---------- 7. seasonal outfits (try ?outfit=grad | santa | coffee) ---------- */
const OUTFIT={grad:`<path d="M20 15V22Q35 28 50 22V15" fill="#0b2238" stroke="#5eead4" stroke-width="1.5"/><path d="M35 7L63 14L35 21L7 14Z" fill="#0b2238" stroke="#5eead4" stroke-width="1.5" stroke-linejoin="round"/><path d="M35 14L57 16V25" fill="none" stroke="#f59e0b" stroke-width="1.5"/><circle cx="57" cy="26" r="2.3" fill="#f59e0b"/>`,
 santa:`<path d="M13 23Q17 3 42 5Q57 7 61 20Z" fill="#ef4444" stroke="#991b1b" stroke-width="1"/><rect x="9" y="19" width="50" height="8" rx="4" fill="#f1f5f9"/><circle cx="61" cy="20" r="4.2" fill="#f1f5f9"/>`};
const MUG=`<path d="M5 9h11v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#f1f5f9" stroke="#0b2238" stroke-width="1.2"/><path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="#0b2238" stroke-width="1.2"/><rect x="5.6" y="12.5" width="9.8" height="2.6" fill="#5eead4"/><g class="tl-steam" fill="none" stroke="#8fb0cc" stroke-width="1.1" stroke-linecap="round"><path d="M8.5 7Q7 5 8.5 3"/><path d="M12.5 7Q11 5 12.5 3"/></g>`;
const now0=new Date(),force=qs.get('outfit');
const hat=force?(OUTFIT[force]?force:''):(now0.getMonth()===11?(now0.getFullYear()===2026&&now0.getDate()<=20?'grad':'santa'):'');
if(hat){bot.querySelector('#tlHat').innerHTML=OUTFIT[hat];bot.classList.add('hat')}
if(force==='coffee'||(!force&&now0.getHours()>=6&&now0.getHours()<10)){const m=bot.querySelector('#tlMug');m.innerHTML=MUG;m.hidden=false}

/* ---------- face & moods ---------- */
// face style B (same as the contact pop-up): big glossy eyes, closed happy arcs, blush, a tear when sad
const FACE={neutral:{l:'',r:'',m:'M66 84 Q73 88 80 84'},
 happy:{l:'',r:'',m:'M60 80 Q73 94 86 80'},
 sad:{l:'M30 31 L58 23',r:'M116 31 L88 23',m:'M62 88 Q73 80 84 88'},
 sleep:{l:'',r:'',m:'M66 84 Q73 87 80 84'},
 surprised:{l:'M34 24 Q47 14 60 22',r:'M86 22 Q99 14 112 24',m:'M68 82 Q73 92 78 82 Q73 74 68 82'},
 dizzy:{l:'M34 26 Q47 32 60 24',r:'M86 30 Q99 20 112 28',m:'M60 82 Q66 76 73 82 Q80 88 86 82'}};
const browL=bot.querySelector('#tlBrowL'),browR=bot.querySelector('#tlBrowR'),mouth=bot.querySelector('#tlMouth');
const pups=[...bot.querySelectorAll('.tl-pup')],eyeG=[...bot.querySelectorAll('.tl-eye')];
let mood='neutral',moodUntil=0;
function setFace(f){const F=FACE[f];browL.setAttribute('d',F.l);browR.setAttribute('d',F.r);mouth.setAttribute('d',F.m)}
function setMood(m,ms){mood=m;moodUntil=ms?performance.now()+ms:0;const pose=m==='happy'||m==='surprised'?'happy':m==='sad'?'sad':'neutral';
  poses.forEach(p=>p.classList.toggle('on',p.dataset.m===pose));setFace(m);bot.classList.toggle('happy',m==='happy');bot.classList.toggle('sad',m==='sad')}
let sayT;function say(t,ms){bub.textContent=t;bub.classList.toggle('wide',t.length>34);bot.classList.add('talk');clearTimeout(sayT);sayT=setTimeout(()=>bot.classList.remove('talk'),ms||2400)}
setFace('neutral');

/* ---------- 11. sounds (off by default; the speaker button in the chat header turns them on) ---------- */
let snd=!!LS.get('tally-snd',false),actx=null;
function blip(kind){if(!snd)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  const seq={open:[660,880],close:[620,440],msg:[760],hop:[880],dizzy:[640,540,440,340,260],dance:[523,659,784,1047,784,1047]}[kind]||[700];
  seq.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.09;o.type='triangle';o.frequency.setValueAtTime(f,t);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.13);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+.15)})}catch(e){}}
const head=pxChat.querySelector('.px-head'),closeB=document.getElementById('pxClose');
const sb=document.createElement('button');sb.type='button';sb.className='px-snd';sb.id='pxSnd';
function paintSnd(){sb.setAttribute('aria-label',snd?'Turn Tally sounds off':'Turn Tally sounds on');sb.setAttribute('aria-pressed',String(snd));sb.title=snd?'Sound on':'Sound off';
  sb.innerHTML=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${snd?'<path d="M16 9q2 3 0 6M18.5 6.5q4.2 5.5 0 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'}</svg>`}
sb.onclick=()=>{snd=!snd;LS.set('tally-snd',snd);paintSnd();blip('msg')};paintSnd();if(head)head.insertBefore(sb,closeB);

/* ---------- state ---------- */
let x=W-90,dir=-1,moving=false,until=0,hover=false,last=performance.now(),hop=0,spin=0,nod=0;
let mx=W/2,my=H/2,pmx=mx,pmy=my,pmt=performance.now(),mspeed=0,lastAct=performance.now(),asleep=false;
let firstInSession=false;
let enterT=(()=>{try{if(sessionStorage.getItem('tally-in'))return -1e9;sessionStorage.setItem('tally-in','1')}catch(e){}firstInSession=true;return performance.now()})(),pauseT=0,goTo=null,dodgeV=0,dodgeCool=0,lean=0,curiousSaid=0;
let dizzyUntil=0,danceUntil=0,tour=null,pending=null,drag=null,dragged=false,dropT=0,dropFrom=0,talking=false,mouthWasTalk=false;
addEventListener('tally:talk',e=>{talking=!!e.detail;if(talking)activity()});
const LINES=['Looking for a data analyst?','Click me to chat','Bijay builds data pipelines','Got a job post? I can match it'];
function activity(){lastAct=performance.now();if(asleep){asleep=false;bot.classList.remove('sleep');setMood('surprised',900);hop=performance.now();
  setTimeout(()=>{if(mood==='surprised')setMood('happy',1500)},900);say('Oh! Hi!',1800)}}
const busyFx=()=>performance.now()<dizzyUntil||performance.now()<danceUntil||!!tour||!!(drag&&drag.on);

/* ---------- 8. remember returning visitors (stored only in this browser) ---------- */
const visit=LS.get('tally-v',{n:0,t:0,cs:''});
const returning=firstInSession&&visit.n>0&&Date.now()-visit.t>30*60e3;
if(firstInSession){visit.n++;visit.t=Date.now();LS.set('tally-v',visit)}
const CSNAME={fraud:'the fraud case study',help:'the St. Louis HELP case study',pipeline:'the website pipeline case study'};
// only offer to "pick up where you left off" when there is something to pick up: a case study they read or a chat they had
let chatted=false;try{chatted=!!localStorage.getItem('tally-chatted')}catch(e){}
const pickUp=returning&&(visit.cs||chatted);
if(pickUp)T.hello=`Welcome back! \u{1F44B} ${visit.cs?'Last time you were reading '+CSNAME[visit.cs]+'. Want to pick up where you left off, or ask something new?':'Want to pick up where we left off, or ask something new?'}`;

/* ---------- 6. live visitor lines + 9. country for the greeting ---------- */
let pulse={};
fetch('/api/pulse',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(p=>{pulse=p||{};
  if(pulse.today>1)LINES.push(`You’re one of ${pulse.today} visitors today`);
  if(pulse.source)LINES.push(`Most visitors find Bijay via ${pulse.source}`)}).catch(()=>{});
function greeting(){const h=new Date().getHours(),c=pulse.country||'';
  const local={NP:'Namaste!',IN:'Namaste!',ES:'¡Hola!',MX:'¡Hola!',AR:'¡Hola!',CO:'¡Hola!',FR:'Bonjour!',DE:'Hallo!',IT:'Ciao!',BR:'Olá!',PT:'Olá!',JP:'こんにちは!',CN:'你好!'}[c];
  if(pickUp)return 'Welcome back! Click me to chat';
  const t=local||(h<5?'Up late?':h<12?'Good morning!':h<17?'Good afternoon!':h<22?'Good evening!':'Up late?');
  return `${t} I’m Tally. Ask me about Bijay`}

/* ---------- inputs ---------- */
addEventListener('pointermove',e=>{const t=performance.now(),d=Math.hypot(e.clientX-pmx,e.clientY-pmy);mspeed=d/Math.max(1,t-pmt);pmx=e.clientX;pmy=e.clientY;pmt=t;mx=e.clientX;my=e.clientY;activity()},{passive:true});
// 10b. type "tally" anywhere (outside a text box) and it dances
let keys='';
addEventListener('keydown',e=>{activity();const el=e.target;if(el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)))return;
  if(e.key&&e.key.length===1){keys=(keys+e.key.toLowerCase()).slice(-5);if(keys==='tally'){keys='';dance()}}});
let lastY=scrollY;addEventListener('scroll',()=>{activity();const v=scrollY-lastY;lastY=scrollY;
  if(!reduce&&Math.abs(v)>60){lean=Math.max(-.22,Math.min(.22,-Math.sign(v)*.22));bot.classList.add('burst');clearTimeout(bot._b);bot._b=setTimeout(()=>bot.classList.remove('burst'),650)}},{passive:true});
// a click near Tally (but not on it) makes it turn and look
addEventListener('pointerdown',e=>{activity();if(bot.contains(e.target)||pxChat.contains(e.target))return;const bx=x,by=H-60;
  if(Math.hypot(e.clientX-bx,e.clientY-by)<240&&!busyFx()){hop=performance.now();setMood('surprised',800);say('?',900);mx=e.clientX;my=e.clientY}});
let hoverT=0;bot.addEventListener('pointerenter',()=>{hover=true;hoverT=performance.now();setTimeout(()=>{if(hover&&!chatOpen()&&!asleep&&!busyFx()&&!pending&&performance.now()-hoverT>=180){setMood('happy');say('Hi there!',1600)}},200)});
bot.addEventListener('pointerleave',()=>{hover=false;if(!chatOpen()&&mood==='happy'&&!moodUntil)setMood('neutral')});

/* ---------- 13. drag Tally anywhere along the screen (drops back down with a bounce) ---------- */
bot.addEventListener('pointerdown',e=>{if(e.button)return;drag={sx:e.clientX,sy:e.clientY,ox:x,dx:0,dy:0,on:false,id:e.pointerId};dragged=false});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
  if(!drag.on&&Math.hypot(dx,dy)>6){drag.on=true;dragged=true;try{bot.setPointerCapture(drag.id)}catch(_){}bot.classList.add('drag');stopTour(true);setMood('surprised');say('Whee!',1200);blip('hop')}
  if(drag.on){drag.dx=dx;drag.dy=Math.min(0,Math.max(-(H-150),dy))}});
function endDrag(){if(!drag)return;if(drag.on){bot.classList.remove('drag');dropT=performance.now();dropFrom=drag.dy;setMood('happy',1500);goTo=null;moving=false;until=performance.now()+3000;pauseT=performance.now()}drag=null}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
const bounce=t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375};

/* ---------- click: open chat, answer an offered question, or 10a. get dizzy from fast clicks ---------- */
let clicks=[];
function toggle(){const t=performance.now();clicks=clicks.filter(c=>t-c<1300);clicks.push(t);
  if(clicks.length>=4){clicks=[];dizzy();return}
  if(tour){stopTour();return}
  if(pending&&t<pending.until&&!chatOpen()){const q=pending.q;pending=null;pxBot.click();setTimeout(()=>T.ask&&T.ask(q),450);return}
  pxBot.click()}
bot.addEventListener('click',()=>{if(dragged){dragged=false;return}toggle()});
bot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
function dizzy(){if(chatOpen())pxBot.click();dizzyUntil=performance.now()+2800;bot.classList.add('dizzy');setMood('dizzy',2800);say('Whoa… so dizzy',2400);blip('dizzy');
  setTimeout(()=>{bot.classList.remove('dizzy');setMood('happy',1200);say('Okay, I’m fine \u{1F605}',1500)},2800)}
function dance(){if(reduce)return;danceUntil=performance.now()+3400;setMood('happy',3400);say('♪ beep boop ♪',3200);blip('dance');bot.classList.add('dance');setTimeout(()=>bot.classList.remove('dance'),3400)}

// 5. celebrate when a question is sent, nod (and blip) when the answer arrives
const celebrate=()=>{spin=performance.now();setMood('happy',1400)};
const pxForm=document.getElementById('pxForm');if(pxForm)pxForm.addEventListener('submit',()=>{const v=document.getElementById('pxIn');if(v&&v.value.trim())celebrate()},true);
const pxQuick=document.getElementById('pxQuick');if(pxQuick)pxQuick.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')celebrate()});
const pxLog=document.getElementById('pxLog');let nodT=0;
if(pxLog)new MutationObserver(()=>{const m=pxLog.querySelector('.px-msg.bot:last-child');if(m&&!m.classList.contains('typing')&&pxLog.children.length>1&&performance.now()-nodT>1500){nodT=performance.now();nod=nodT;blip('msg')}}).observe(pxLog,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

/* ---------- 1. quick actions inside the chat ---------- */
const acts=document.createElement('div');acts.className='px-acts';acts.id='pxActs';
acts.innerHTML=`<a href="/resume.pdf" download>Résumé ↓</a><a href="mailto:${EMAIL}">Email</a><button type="button" data-a="work">Projects</button><button type="button" data-a="call">Book a call</button><button type="button" data-a="jd">Match a job</button><button type="button" data-a="tour">Take the tour</button>`;
if(pxQuick)pxQuick.parentNode.insertBefore(acts,pxQuick);
const closeChat=()=>{if(chatOpen())pxBot.click()};
acts.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;celebrate();
  if(a==='work'){closeChat();window.goPage&&goPage('work');setTimeout(()=>say('Here are his projects',2200),600)}
  else if(a==='call'){if(CALL_URL){window.open(CALL_URL,'_blank','noopener');return}closeChat();window.goPage&&goPage('contact');
    setTimeout(()=>{window.openContact&&openContact();const m=document.getElementById('m'),n=document.getElementById('n');if(m&&!m.value.trim())m.value='Hi Bijay, I’d like to set up a short call about [role / project]. Times that work for me (with time zone): [ ]';n&&n.focus();say('Leave your details and Bijay will pick a time',3000)},700)}
  else if(a==='jd'){T.setJD&&T.setJD(true);T.add&&T.typeOut&&T.typeOut(T.add('bot',''),'Paste a job description below and I’ll show where Bijay fits the role (and anything that isn’t in his profile yet).')}
  else if(a==='tour'){closeChat();setTimeout(startTour,300)}});

/* ---------- 3. guided tour ---------- */
const STOPS=[['home','Welcome! Quick tour. Click me anytime to stop.'],['about','About: his studies and the pipelines he builds.'],['stack','His toolkit: one lane builds, one analyzes.'],['work','Projects: fraud alert ranking + a nonprofit data stack.'],['journey','Experience, education and certificates.'],['blog','Field notes on how he builds things.'],['contact','And here’s how to reach him. Tour done! \u{1F44B}']];
function startTour(){if(!window.goPage||tour)return;tour={i:0,t:0};window.__tallyTour=true;activity();nextStop()}
function nextStop(){if(!tour)return;if(tour.i>=STOPS.length){stopTour(true);return}const [p,line]=STOPS[tour.i++];activity();goPage(p);
  setTimeout(()=>{if(!tour)return;goTo=Math.round(W/2);setMood('happy',3000);hop=performance.now();blip('hop');say(line,3900)},450);tour.t=setTimeout(nextStop,4400)}
function stopTour(quiet){if(!tour)return;clearTimeout(tour.t);tour=null;window.__tallyTour=false;if(!quiet)say('Tour stopped. Click me to chat!',2200)}
addEventListener('keydown',e=>{if(e.key==='Escape')stopTour()});

/* ---------- 4. page-aware help ---------- */
function offer(line,q){if(chatOpen()||busyFx()||asleep)return;pending={q,until:performance.now()+9000};setMood('happy',2400);hop=performance.now();say(line,4200)}
['fraud','help','pipeline'].forEach(k=>{const el=document.getElementById('cs-'+k);if(!el)return;let t=0;
  const chk=()=>{clearTimeout(t);if(el.hidden)return;visit.cs=k;LS.set('tally-v',visit);
    t=setTimeout(()=>{if(!el.hidden)offer('Want the 30-second summary? Click me',k==='fraud'?'Give me the 30-second summary of the fraud operations project':k==='help'?'Give me the 30-second summary of the St. Louis HELP pipeline project':'Give me the 30-second summary of the data pipeline that runs this website')},5000)};
  new MutationObserver(chk).observe(el,{attributes:true,attributeFilter:['hidden']});chk()});
document.querySelectorAll('.proj').forEach(p=>{let t=0;const name=(p.querySelector('h3')||{}).textContent||'this project';
  p.addEventListener('pointerenter',()=>{clearTimeout(t);t=setTimeout(()=>offer('Questions about this one? Click me','Tell me about the '+name.trim()+' project'),4000)});
  p.addEventListener('pointerleave',()=>clearTimeout(t))});
function contactInView(){const f=document.getElementById('cfOpen')||document.getElementById('contact');if(!f)return false;const r=f.getBoundingClientRect();return r.width>0&&r.top<H&&r.bottom>0}
function offerMessageHelp(){const m=document.getElementById('m');if(!m||m.value.trim()||!contactInView()||!T.add)return;
  setTimeout(()=>{const d=T.add('bot','Not sure what to write? I can start the message for you.');const b=document.createElement('button');b.type='button';b.className='px-inl';b.textContent='Start my message';
    b.onclick=()=>{window.openContact&&openContact();m.value='Hi Bijay, I’m [name] from [company]. We’re hiring for a [role] and your [SQL / pipeline / Power BI] work looks like a good fit. Could we set up a quick call?';closeChat();m.focus();m.setSelectionRange(0,0);say('Fill in the [brackets] and send!',2800)};
    d.appendChild(document.createElement('br'));d.appendChild(b)},1600)}

/* ---------- 1. reacts to the page sections ---------- */
const SECTIONS={work:'These are Bijay’s projects',blog:'Want the short version? Ask me',contact:'Write to Bijay here ↓'},seen={};
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{const id=en.target.id;if(!en.isIntersecting||en.intersectionRatio<.45)return;
  const t=performance.now();if(seen[id]&&t-seen[id]<20000)return;seen[id]=t;if(asleep||chatOpen()||busyFx())return;
  setMood('happy',2200);say(SECTIONS[id],2600);hop=t;
  }),{threshold:[.45]});   // (Tally stays in its corner; it no longer walks over to the contact button)
 Object.keys(SECTIONS).forEach(id=>{const el=document.getElementById(id);if(el)io.observe(el)})}

/* ---------- main loop ---------- */
/* Calm corner: Tally's home zone is the right half of the bottom edge (just the corner on phones).
   It strolls slowly with long pauses, and only leaves the zone for a job (contact form, tour) or when dragged, then walks back. */
let lastLine=0;
function step(now){const dt=Math.min(.05,(now-last)/1000);last=now;const phone=W<700,lo=phone?42:54,hi=W-lo;
  // home zone: a small patch in the bottom-right corner (Tally only drifts a little there)
  const zLo=phone?W-58:Math.max(lo,hi-150),zHi=hi;
  const open=chatOpen();if(open&&!wasOpen){setMood('happy');hop=now;document.body.classList.add('chat-on');blip('open');stopTour(true);offerMessageHelp()}
  if(!open&&wasOpen){if(now>dizzyUntil){setMood('sad',1800);say('Bye for now…',1700)}blip('close');document.body.classList.remove('chat-on')}wasOpen=open;
  if(moodUntil&&now>moodUntil){moodUntil=0;setMood(asleep?'sleep':hover||chatOpen()?'happy':'neutral')}
  const dz=now<dizzyUntil,dn=now<danceUntil,dragging=!!(drag&&drag.on);
  // 2. fall asleep after 30 s without activity
  if(!asleep&&!chatOpen()&&!reduce&&!tour&&now-lastAct>30000){asleep=true;bot.classList.add('sleep');setMood('sleep');moving=false}
  const entering=now-enterT<1100;                                                   // 4. rise in from the bottom
  let speed=0;
  if(dragging){x=Math.max(lo,Math.min(hi,drag.ox+drag.dx));moving=false}
  else if(reduce&&!tour){x=W-80;moving=false}
  else if(goTo!==null&&!entering&&!dz&&!dn){const d=goTo-x;dir=Math.sign(d)||dir;speed=Math.min(tour?420:140,Math.abs(d)*(tour?4:2));if(Math.abs(d)<4){goTo=null;until=now+2500;moving=false;pauseT=now}}
  else if(entering||asleep||hover||chatOpen()||dz||dn||tour){moving=false}
  else if(x<zLo-2||x>zHi+2){ // outside the home zone (after a job, a drag or a dodge): walk back after a short pause
    if(now>until){moving=true;dir=x<zLo?1:-1;speed=phone?60:44}}
  else if(phone){moving=false}   // phones: parked in the corner
  else{ // slow stroll inside the zone, long pauses, a chatter line at most every 90 s
    if(now>until){if(moving){moving=false;pauseT=now;until=now+4500+Math.random()*5500;
        if(now-lastLine>90000&&Math.random()<.5&&!pending){lastLine=now;setMood('happy',1800);say(LINES[Math.random()*LINES.length|0],2400);hop=now}}
      else{moving=true;until=now+1400+Math.random()*1600;if(Math.random()<.5)dir=-dir}}
    if(moving){if(x<=zLo+4)dir=1;if(x>=zHi-4)dir=-1;speed=16}}
  // 8. dodge a fast swoop of the mouse (gently, with a cooldown)
  if(!reduce&&!dragging&&!dz&&!tour&&!chatOpen()&&(!hover||now-hoverT<180)&&now>dodgeCool&&mspeed>2.2&&Math.hypot(mx-x,my-(H-60))<110){dodgeV=(x>mx?1:-1)*160;dodgeCool=now+4000;setMood('happy',1200);say('Hehe, missed me!',1400);hop=now}
  dodgeV*=Math.pow(.02,dt);if(!dragging)x+=(dir*speed+dodgeV)*dt;if(x<lo){x=lo;dir=1;dodgeV=Math.abs(dodgeV)}if(x>hi){x=hi;dir=-1;dodgeV=-Math.abs(dodgeV)}
  mspeed*=Math.pow(.05,dt);lean*=Math.pow(.04,dt);
  // vertical: float, hop, nod, sleep sag, entrance, dance, drag lift and the bouncy drop
  const fl=reduce?0:Math.sin(now/(asleep?1100:520))*(asleep?2:4);
  const hp=Math.max(0,1-(now-hop)/500),jump=reduce?0:Math.sin(hp*Math.PI)*11;
  const nd=Math.max(0,1-(now-nod)/700),nodY=reduce?0:Math.sin(nd*Math.PI*3)*3*nd;
  const ent=entering&&!reduce?Math.pow(1-Math.min(1,(now-enterT)/900),3)*130:0;
  const dance=dn?Math.abs(Math.sin(now/190))*14:0;
  let lift=0;if(dragging)lift=drag.dy-8;else if(dropT&&now-dropT<750)lift=dropFrom*(1-bounce((now-dropT)/750));
  const y=H-98+(dragging?0:fl)-jump+nodY+(asleep?7:0)+ent-dance+lift;
  const sp=Math.max(0,1-(now-spin)/650),spinA=reduce?0:(1-sp)*Math.PI*2*(sp>0&&sp<1?1:0);
  const tilt=(speed>0?dir*.07:0)+(mood==='happy'&&!reduce&&speed===0?Math.sin(now/140)*.03:0)+lean+(dodgeV/320)*.25+(dz?Math.sin(now/110)*.2:0)+(dn?Math.sin(now/150)*.24:0)+(dragging?Math.max(-.3,Math.min(.3,-(pmx-x)*.01)):0);
  bot.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(tilt+spinA).toFixed(3)}rad)`;bot.classList.toggle('r',x<300);
  const k=Math.max(.3,1-(fl+jump+dance-lift+5)/30);sh.style.transform=`translateY(${(-fl+jump+dance-ent-lift).toFixed(1)}px) scale(${k.toFixed(2)})`;sh.style.opacity=(.5+k*.4).toFixed(2);
  // eyes: 7. look around when stopped, otherwise at the mouse or the way it's going; dizzy eyes spin
  let tx,ty;const since=now-pauseT;
  if(dz){tx=Math.cos(now/80)*100;ty=Math.sin(now/80)*100}
  else if(entering){const e=(now-enterT)/1100;tx=e<.75?-100:100;ty=0}
  else if(speed===0&&!hover&&!chatOpen()&&since<1800&&!asleep){tx=since<600?-100:since<1200?100:mx-x;ty=since<1200?-10:my-(y+30)}
  else if(speed>0&&Math.hypot(mx-x,my-y)>260){tx=dir*100;ty=0}else{tx=mx-x;ty=my-(y+30)}
  const d=Math.hypot(tx,ty)||1,kk=Math.min(5,d/40);pups.forEach((p,i)=>{const s=dz&&i?-1:1;p.setAttribute('transform',`translate(${(s*tx/d*kk).toFixed(2)} ${(ty/d*kk).toFixed(2)})`)});
  const bl=asleep?.1:(!reduce&&!dz&&(now%4000)<130?.12:(mood==='happy'?.92:mood==='surprised'?1.12:1));
  eyeG.forEach((g,i)=>g.setAttribute('transform',`translate(${i?98:48} 54) scale(${mood==='surprised'?1.08:1} ${bl})`));
  // mouth moves while Tally is speaking
  if(talking){const o=Math.abs(Math.sin(now/95))*(.55+.45*Math.abs(Math.sin(now/310))),h=(2+o*11).toFixed(1);mouth.setAttribute('d',`M61 80 Q73 ${(80+(+h)).toFixed(1)} 85 80 Q73 ${(80-(+h)*.35).toFixed(1)} 61 80`);mouthWasTalk=true}
  else if(mouthWasTalk){mouthWasTalk=false;setFace(mood in FACE?mood:'neutral')}
  if(chatOpen()){const cw=pxChat.offsetWidth,ch=pxChat.offsetHeight;pxChat.style.left=Math.max(12,Math.min(W-cw-12,x-cw/2))+'px';pxChat.style.top=Math.max(12,y-ch-6)+'px'}
  requestAnimationFrame(step)}
requestAnimationFrame(step);
// wave after rising in (9. time-of-day / country / welcome-back greeting)
setTimeout(()=>{if(!asleep&&!busyFx()&&!chatOpen()){setMood('happy',2400);say(greeting(),3000);hop=performance.now()}},2600);
})();

/* sheet titles: dual colour on scroll (idea: "Dual Color Text Scroll Effect" by Raymond Lopez on CodePen).
   A mint copy of each title sits on top and is clipped at a fixed line on the screen, so as a title scrolls up
   past that line the split sweeps through the letters: mint below the line, white above it. */
(function(){const hs=[...document.querySelectorAll('.sh h2,.contact h2')];if(!hs.length)return;
  hs.forEach(h=>{if(h.querySelector('.dual'))return;const d=document.createElement('span');d.className='dual';d.setAttribute('aria-hidden','true');d.innerHTML=h.innerHTML;h.classList.add('has-dual');h.appendChild(d)});
  let raf=0;const line=()=>innerHeight*.62;
  function upd(){raf=0;const L=line();for(const h of hs){const r=h.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)continue;
      const cut=Math.max(0,Math.min(r.height+20,L-r.top));h.style.setProperty('--cut',cut.toFixed(1)+'px')}}
  const q=()=>{if(!raf)raf=requestAnimationFrame(upd)};addEventListener('scroll',q,{passive:true});addEventListener('resize',q);
  document.addEventListener('click',()=>setTimeout(q,60));setInterval(q,800);upd()})();


/* Projects page: filter all projects by type and tool, search, sort.
   The list lives in data/projects.json; chips, counts and cards are built from it. */
setTimeout(()=>{
(function(){const grid=document.getElementById('pfGrid');if(!grid)return;
  const P=(CMS.projects||[]).map((p,i)=>({...p,_i:i}));
  const $=id=>document.getElementById(id),q=$('pfQ'),sortSel=$('pfSort'),tBox=$('pfType'),toolBox=$('pfTool'),cnt=$('pfCount'),clr=$('pfClear'),empty=$('pfEmpty'),sql=$('pfSql');
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const tally=key=>{const m=new Map();P.forEach(p=>(p[key]||[]).forEach(v=>m.set(v,(m.get(v)||0)+1)));return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
  const TYPES=tally('types'),TOOLS=tally('tools');
  const st={type:'',tools:new Set(),q:'',sort:'new'};
  // read a shared link like /work?type=analytics&tool=python,sql&q=fraud
  (function(){const u=new URLSearchParams(location.search);const ty=u.get('type'),tl=u.get('tool');
    if(ty){const f=TYPES.find(([t])=>slug(t)===ty);if(f)st.type=f[0]}
    if(tl)tl.split(',').forEach(s=>{const f=TOOLS.find(([t])=>slug(t)===s);if(f)st.tools.add(f[0])});
    if(u.get('q'))st.q=u.get('q');if(u.get('sort')==='az')st.sort='az';q.value=st.q;sortSel.value=st.sort})();
  const chip=(label,n,on,kind)=>`<button type="button" class="pf-chip${on?' on':''}" data-k="${kind}" data-v="${esc(label)}" aria-pressed="${on}">${esc(label)}<em>${n}</em></button>`;
  function chips(){tBox.innerHTML=chip('All',P.length,!st.type,'type-all')+TYPES.map(([t,n])=>chip(t,n,st.type===t,'type')).join('');
    // show the 10 most-used tools (plus any that are switched on); the rest sit behind "+ N more"
    const LIM=10,shown=TOOLS.filter(([t],k)=>moreOpen||k<LIM||st.tools.has(t)),hid=TOOLS.length-shown.length;
    toolBox.innerHTML=shown.map(([t,n])=>chip(t,n,st.tools.has(t),'tool')).join('')+(TOOLS.length>LIM?`<button type="button" class="pf-chip pf-more-t" data-k="more">${moreOpen?'Show fewer':'+ '+hid+' more'}</button>`:'')}
  let moreOpen=false;
  const match=p=>{if(st.type&&!(p.types||[]).includes(st.type))return false;
    for(const t of st.tools)if(!(p.tools||[]).includes(t))return false;
    if(st.q){const hay=[p.title,p.summary,p.org,...(p.types||[]),...(p.tools||[])].join(' ').toLowerCase();if(!st.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>hay.includes(w)))return false}return true};
  const GH='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>';
  const EXT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const card=p=>{const L=p.links||{},main=L.caseStudy||L.live||L.code||'';const ext=u=>/^https?:/.test(u)?' target="_blank" rel="noopener"':'';
    const stc=/progress/i.test(p.status)?'wip':'ok';
    return `<article class="pf-card" data-id="${esc(p.id||p._i)}">
      <div class="pf-top"><svg class="pf-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
        <span class="pf-links">${L.code?`<a href="${esc(L.code)}"${ext(L.code)} aria-label="Code for ${esc(p.title)}">${GH}</a>`:''}${L.live?`<a href="${esc(L.live)}"${ext(L.live)} aria-label="Live version of ${esc(p.title)}">${EXT}</a>`:''}</span></div>
      <div class="pf-ty">${(p.types||[]).map(esc).join(' · ')}${p.featured?' <b>★ Featured</b>':''}</div>
      <h3>${main?`<a class="pf-main" href="${esc(main)}"${ext(main)}>${esc(p.title)}</a>`:esc(p.title)}</h3>
      <p>${esc(p.summary||'')}</p>${p.result?`<p class="pf-res"><b>Result</b>${esc(p.result)}</p>`:''}
      <div class="pf-foot"><ul class="pf-tools">${(p.tools||[]).map(t=>`<li class="${st.tools.has(t)?'hit':''}">${esc(t)}</li>`).join('')}</ul>
        <div class="pf-yr"><span class="pf-st ${stc}">● ${esc(p.status||'')}</span>${p.org?` · ${esc(p.org)}`:''}${p.year?` · ${p.year}`:''}</div></div></article>`};
  // Headline results from the editor, shown on the big hand-built project layouts too
  document.querySelectorAll('.pj .proj[data-case]').forEach(el=>{const p=(CMS.projects||[]).find(x=>x.links&&x.links.caseStudy===el.dataset.case);
    const h=el.querySelector('h3');if(p&&p.result&&h&&!el.querySelector('.pf-res')){const r=document.createElement('div');r.className='pf-res';r.innerHTML=`<b>Result</b>${esc(p.result)}`;h.after(r)}});
  // Home page: featured projects that don't have one of the big hand-built layouts get a card under them
  {const ex=document.getElementById('pfHomeExtra');if(ex){const big=new Set([...document.querySelectorAll('.pj .proj[data-case]')].map(a=>a.dataset.case));
    const more=(CMS.projects||[]).filter(p=>p.featured&&!(p.links&&big.has(p.links.caseStudy)));if(more.length){ex.innerHTML=more.map(card).join('');ex.hidden=false}}}
  function writeSql(){const w=[];if(st.type)w.push(`type = '${st.type}'`);st.tools.forEach(t=>w.push(`'${t}' IN tools`));if(st.q)w.push(`title LIKE '%${st.q}%'`);
    sql.innerHTML=`<b>SELECT</b> * <b>FROM</b> projects${w.length?` <b>WHERE</b> ${w.map(esc).join(' <b>AND</b> ')}`:''} <b>ORDER BY</b> ${st.sort==='az'?'title':'year DESC'};`}
  function url(){const u=new URLSearchParams();if(st.type)u.set('type',slug(st.type));if(st.tools.size)u.set('tool',[...st.tools].map(slug).join(','));if(st.q)u.set('q',st.q);if(st.sort==='az')u.set('sort','az');
    if(document.body.dataset.page!=='work')return;const s=u.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:''))}
  let first=true;
  function render(){const before=new Map([...grid.children].map(el=>[el.dataset.id,el.getBoundingClientRect()]));
    let list=P.filter(match);list.sort(st.sort==='az'?(a,b)=>a.title.localeCompare(b.title):(a,b)=>(b.year||0)-(a.year||0)||a._i-b._i);
    grid.innerHTML=list.map(card).join('');empty.hidden=list.length>0;
    const any=st.type||st.tools.size||st.q;clr.hidden=!any;
    cnt.textContent=any?`${list.length} of ${P.length} project${P.length===1?'':'s'}`:`${P.length} project${P.length===1?'':'s'}`;
    writeSql();chips();if(!first)url();
    // smooth re-arrange: cards slide from their old spot, new ones fade up
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!first)[...grid.children].forEach((el,k)=>{const b=before.get(el.dataset.id),a=el.getBoundingClientRect();
      if(b)el.animate([{transform:`translate(${b.left-a.left}px,${b.top-a.top}px)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});
      else el.animate([{opacity:0,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}],{duration:340,delay:k*35,easing:'ease-out',fill:'backwards'})});
    first=false}
  document.getElementById('pf').addEventListener('click',e=>{const b=e.target.closest('.pf-chip');if(!b)return;const v=b.dataset.v;
    if(b.dataset.k==='more'){moreOpen=!moreOpen;chips();return}if(b.dataset.k==='type-all')st.type='';else if(b.dataset.k==='type')st.type=st.type===v?'':v;else st.tools.has(v)?st.tools.delete(v):st.tools.add(v);render()});
  let qt=0;q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{st.q=q.value.trim();render()},120)});
  sortSel.addEventListener('change',()=>{st.sort=sortSel.value;render()});
  const reset=()=>{st.type='';st.tools.clear();st.q='';q.value='';render()};clr.onclick=reset;$('pfClear2').onclick=reset;
  render()})();


/* Writing: posts written in Keystatic appear as cards under the hand-built post; each opens its own page */
(function(){const box=document.querySelector('#blog .posts'),posts=CMS.posts||[];if(!box)return;
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmt=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}catch{return d}};
  box.insertAdjacentHTML('beforeend',posts.map(p=>`<a class="post cms-post" data-date="${esc(p.date)}" data-topic="${esc(p.topic||'Notes')}" data-tags="${esc((p.tags||[]).join('|'))}" href="/writing/${encodeURIComponent(p.slug)}">
    ${p.cover?`<img class="post-cover" src="${esc(p.cover)}" alt="Cover image: ${esc(p.title)}" loading="lazy">`:''}
    <div class="pmeta"><span>${esc(p.topic||'Notes')} · ~${p.minutes} min read</span><span class="pdate">${esc(fmt(p.date))}</span></div>
    <h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
    ${p.tags.length?`<div class="tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}
    <div class="cslinks"><span class="btn out postbtn">Read post <span class="ar" aria-hidden="true">→</span></span></div></a>`).join(''));
  // newest first everywhere; the home page shows only the 2 newest (the rest are on /writing)
  const all=[...box.querySelectorAll('.post')].sort((a,b)=>(b.dataset.date||'').localeCompare(a.dataset.date||''));
  all.forEach((el,i)=>{box.appendChild(el);el.classList.toggle('home-hide',i>=2)});
  const top=document.getElementById('pLLM');if(top&&all[0]!==top){const pill=top.querySelector('.pill.ok');if(pill)pill.remove()}
  })();


  /* News ticker under the hero: LinkedIn updates + newest blog posts, from Keystatic ("News ticker") */
  (function(){
    const box=document.getElementById('ntk'),track=document.getElementById('ntkTrack');if(!box||!track)return;
    const items=(CMS.updates||[]).filter(u=>u&&u.headline&&u.link);if(!items.length)return;
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const ago=d=>{if(!d)return'';const t=new Date(d+'T12:00:00'),days=Math.round((Date.now()-t)/864e5);
      if(days<1)return'today';if(days<2)return'yesterday';if(days<7)return days+'d ago';if(days<30)return Math.round(days/7)+'w ago';
      return t.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
    const ICON={linkedin:'<b class="ntk-src li" aria-label="LinkedIn">in</b>',blog:'<b class="ntk-src bl" aria-label="Blog post">✎</b>',github:'<b class="ntk-src gh" aria-label="GitHub">&lt;/&gt;</b>',other:'<b class="ntk-src ot" aria-hidden="true">●</b>'};
    const one=(u,dup)=>{const ext=/^https?:/i.test(u.link);
      return `<a class="ntk-it" href="${esc(u.link)}"${ext?' target="_blank" rel="noopener"':''}${dup?' tabindex="-1" aria-hidden="true"':''}>${ICON[u.source]||ICON.other}<span class="ntk-h">${esc(u.headline)}</span>${u.date?`<span class="ntk-d">${esc(ago(u.date))}</span>`:''}</a>`};
    const group=dup=>`<div class="ntk-g"${dup?' aria-hidden="true"':''}>${items.map(u=>one(u,dup)).join('<span class="ntk-sep" aria-hidden="true">◆</span>')}<span class="ntk-sep" aria-hidden="true">◆</span></div>`;
    track.innerHTML=group(false)+group(true);
    box.hidden=false;
    // speed: about 60px a second, whatever the number of headlines
    const set=()=>{const w=track.firstElementChild.getBoundingClientRect().width;track.style.setProperty('--ntk-dur',Math.max(14,w/60)+'s')};
    set();addEventListener('resize',set);if(document.fonts)document.fonts.ready.then(set);
    // entrance: the label wipes in from the left, then the headlines glide in from the right edge
    // and hand over to the steady scroll at exactly the same speed (no jump)
    const run=()=>box.classList.add('run');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!track.animate){box.classList.add('in');run()}
    else{
      const go=()=>{box.classList.add('in');
        const D=track.parentElement.getBoundingClientRect().width,dur=Math.min(2200,Math.max(1300,D*1.5)),slope=60*(dur/1000)/D,x2=.5,y2=Math.max(.5,1-(1-x2)*slope);
        const a=track.animate([{transform:`translateX(${D}px)`},{transform:'translateX(0)'}],{duration:dur,delay:280,easing:`cubic-bezier(.16,.84,${x2},${y2.toFixed(3)})`,fill:'backwards'});
        a.onfinish=run};
      const watch=()=>{if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();go()}},{threshold:.4});io.observe(box)}else go()};
      // wait for the opening loader to finish, so the entrance isn't hidden behind it
      const ldr=document.getElementById('ldr'),done=()=>!ldr||ldr.hidden||ldr.classList.contains('out')||getComputedStyle(ldr).display==='none';
      if(done())watch();else{const mo=new MutationObserver(()=>{if(done()){mo.disconnect();setTimeout(watch,350)}});mo.observe(ldr,{attributes:true})}
    }
    // pause while the keyboard is inside it
    box.addEventListener('focusin',()=>box.classList.add('hold'));box.addEventListener('focusout',()=>box.classList.remove('hold'));
  })();



  /* Writing page filter: search, topic, tags, sort (like the projects filter). Hidden on the home page. */
  (function(){const box=document.querySelector('#blog .posts'),$=id=>document.getElementById(id),q=$('bfQ');if(!box||!q)return;
    const sortSel=$('bfSort'),topBox=$('bfTopic'),tagBox=$('bfTag'),cnt=$('bfCount'),clr=$('bfClear'),empty=$('bfEmpty');
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const cards=[...box.querySelectorAll('.post')].map(el=>({el,date:el.dataset.date||'',topic:el.dataset.topic||'',tags:(el.dataset.tags||'').split('|').filter(Boolean),
      title:(el.querySelector('h3')||{}).textContent||'',text:el.textContent.toLowerCase()}));
    if(cards.length<2){document.getElementById('bf').hidden=true;return}
    const count=f=>{const m=new Map();cards.forEach(c=>f(c).forEach(v=>m.set(v,(m.get(v)||0)+1)));return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
    const TOPICS=count(c=>c.topic?[c.topic]:[]),TAGS=count(c=>c.tags);
    const st={topic:'',tags:new Set(),q:'',sort:'new'};let moreOpen=false;
    {const u=new URLSearchParams(location.search);const tp=u.get('topic'),tg=u.get('tag');
      if(tp){const f=TOPICS.find(([t])=>slug(t)===tp);if(f)st.topic=f[0]}
      if(tg)tg.split(',').forEach(x=>{const f=TAGS.find(([t])=>slug(t)===x);if(f)st.tags.add(f[0])});
      if(u.get('q'))st.q=u.get('q');if(['old','az'].includes(u.get('sort')))st.sort=u.get('sort');q.value=st.q;sortSel.value=st.sort}
    const chip=(label,n,on,k)=>`<button type="button" class="pf-chip${on?' on':''}" data-k="${k}" data-v="${esc(label)}" aria-pressed="${on}">${esc(label)}<em>${n}</em></button>`;
    function chips(){topBox.innerHTML=chip('All',cards.length,!st.topic,'all')+TOPICS.map(([t,n])=>chip(t,n,st.topic===t,'topic')).join('');
      const LIM=10,shown=TAGS.filter(([t],k)=>moreOpen||k<LIM||st.tags.has(t)),hid=TAGS.length-shown.length;
      tagBox.innerHTML=shown.map(([t,n])=>chip(t,n,st.tags.has(t),'tag')).join('')+(TAGS.length>LIM?`<button type="button" class="pf-chip pf-more-t" data-k="more">${moreOpen?'Show fewer':'+ '+hid+' more'}</button>`:'')}
    const match=c=>{if(st.topic&&c.topic!==st.topic)return false;for(const t of st.tags)if(!c.tags.includes(t))return false;
      if(st.q&&!st.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>c.text.includes(w)))return false;return true};
    function url(){if(document.body.dataset.page!=='blog')return;const u=new URLSearchParams();if(st.topic)u.set('topic',slug(st.topic));if(st.tags.size)u.set('tag',[...st.tags].map(slug).join(','));
      if(st.q)u.set('q',st.q);if(st.sort!=='new')u.set('sort',st.sort);const s=u.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:''))}
    function render(){const list=cards.filter(match).sort((a,b)=>st.sort==='az'?a.title.localeCompare(b.title):st.sort==='old'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
      const showSet=new Set(list);cards.forEach(c=>{c.el.classList.toggle('bf-off',!showSet.has(c))});list.forEach(c=>box.appendChild(c.el));
      // the big full-width layout only for the hand-built post when it is first in the list (otherwise it would leave a gap)
      const big=document.getElementById('pLLM');if(big)big.classList.toggle('top',list[0]&&list[0].el===big);
      const rows=list.length+(list.length===1?' row':' rows');window.__blogRows=rows;const pr=document.querySelector('#blog .pq-r');if(pr&&pr.textContent)pr.textContent='→ '+rows;
      // the home page keeps showing only the 2 newest, whatever the filter
      [...cards].sort((a,b)=>b.date.localeCompare(a.date)).forEach((c,i)=>c.el.classList.toggle('home-hide',i>=2));
      const filtered=!!(st.topic||st.tags.size||st.q);cnt.textContent=filtered?`${list.length} of ${cards.length} posts`:`${cards.length} posts`;
      clr.hidden=!filtered;empty.hidden=list.length>0;chips();url()}
    topBox.addEventListener('click',e=>{const b=e.target.closest('.pf-chip');if(!b)return;st.topic=b.dataset.k==='all'||st.topic===b.dataset.v?'':b.dataset.v;render()});
    tagBox.addEventListener('click',e=>{const b=e.target.closest('.pf-chip');if(!b)return;if(b.dataset.k==='more'){moreOpen=!moreOpen;chips();return}
      const v=b.dataset.v;st.tags.has(v)?st.tags.delete(v):st.tags.add(v);render()});
    let qt;q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{st.q=q.value.trim();render()},150)});
    sortSel.addEventListener('change',()=>{st.sort=sortSel.value;render()});
    const reset=()=>{st.topic='';st.tags.clear();st.q='';q.value='';render()};clr.onclick=reset;$('bfClear2').onclick=reset;
    render()})();
  /* Testimonials (Keystatic "Testimonials"): hidden until there is at least one */
  (function(){const box=document.getElementById('tst'),grid=document.getElementById('tstGrid');if(!box||!grid)return;
    const list=(CMS.testimonials||[]).filter(t=>t&&t.quote&&t.name);if(!list.length)return;
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const ini=n=>n.split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase();
    grid.innerHTML=list.map(t=>`<figure class="tst-c"><blockquote>“${esc(t.quote)}”</blockquote><figcaption><span class="tst-av" aria-hidden="true">${esc(ini(t.name))}</span><span><b>${t.link?`<a href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.name)}</a>`:esc(t.name)}</b><small>${esc(t.role)}${t.relation?` · ${esc(t.relation)}`:''}</small></span></figcaption></figure>`).join('');
    box.hidden=false;})();

  /* Pop-up reader: blog posts open in a window over the site (the post's own page is loaded into it).
     The address changes to /writing/<post> so it can be shared; Back or Esc closes it. Direct visits show the full page. */
setTimeout(()=>{
  (function(){
    const isPost=u=>{try{const x=new URL(u,location.href);return x.origin===location.origin&&/^\/(writing|work)\/[^/]+\/?$/.test(x.pathname)}catch(e){return false}};
    let pm=null,scroller=null,bar=null,back=null,pushed=false,openUrl='',beforeUrl='',cache=new Map(),spy=null;
    function build(){pm=document.createElement('div');pm.className='pm';pm.hidden=true;pm.setAttribute('role','dialog');pm.setAttribute('aria-modal','true');pm.setAttribute('aria-label','Article');
      pm.innerHTML='<div class="pm-bg" data-close></div><div class="pm-win"><div class="pm-bar" aria-hidden="true"><i></i></div><button type="button" class="pm-x" data-close aria-label="Close">✕</button><div class="pm-scroll" tabindex="-1"></div></div>';
      document.body.appendChild(pm);scroller=pm.querySelector('.pm-scroll');bar=pm.querySelector('.pm-bar i');
      pm.addEventListener('click',e=>{if(e.target.closest('[data-close]')){e.preventDefault();close()}});
      scroller.addEventListener('scroll',onScroll,{passive:true});
      // links inside the pop-up: other posts load in place, "All writing" closes, table-of-contents links scroll the window
      scroller.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const h=a.getAttribute('href')||'';
        if(h.startsWith('#')){e.preventDefault();const t=scroller.querySelector(h.replace(/([^\w#-])/g,'\\$1'));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return}
        if(isPost(a.href)){e.preventDefault();load(a.href,'replace');return}   // switching posts inside the window doesn't stack up history
        if(h==='/writing'){e.preventDefault();close('blog');return}
        if(h==='/work'){e.preventDefault();close('work');return}
        if(h==='/contact'){e.preventDefault();close('contact');return}});
      document.addEventListener('keydown',e=>{if(pm.hidden)return;if(e.key==='Escape'){e.preventDefault();close()}
        if(e.key==='Tab'){const f=[...pm.querySelectorAll('a[href],button,[tabindex="0"]')].filter(el=>el.offsetParent);if(!f.length)return;const i=f.indexOf(document.activeElement);
          if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}})}
    function onScroll(){if(!bar)return;const max=scroller.scrollHeight-scroller.clientHeight;bar.style.transform=`scaleX(${max>0?Math.min(1,scroller.scrollTop/max):0})`;if(spy)spy()}
    async function fetchPost(url){const key=new URL(url,location.href).pathname.replace(/\/$/,'');if(cache.has(key))return cache.get(key);
      const r=await fetch(key,{credentials:'same-origin'});if(!r.ok)throw new Error(r.status);const doc=new DOMParser().parseFromString(await r.text(),'text/html');
      const main=doc.querySelector('main.rp');if(!main)throw new Error('no post');const out={html:main.innerHTML,title:doc.title};cache.set(key,out);return out}
    function enhance(){
      // copy buttons
      scroller.querySelectorAll('#rpContent pre').forEach(pre=>{const b=document.createElement('button');b.type='button';b.className='rp-copy';b.setAttribute('aria-label','Copy code');
        b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Copy</span>';
        b.onclick=async()=>{try{await navigator.clipboard.writeText((pre.querySelector('code')||pre).innerText)}catch(e){}b.classList.add('done');b.lastChild.textContent='Copied';setTimeout(()=>{b.classList.remove('done');b.lastChild.textContent='Copy'},1600)};pre.appendChild(b)});
      // "On this page" highlight follows the scroll inside the pop-up
      const links=[...scroller.querySelectorAll('[data-toc]')],heads=links.map(a=>scroller.querySelector('#'+CSS.escape(a.dataset.toc))).filter(Boolean);
      spy=heads.length?()=>{const top=scroller.getBoundingClientRect().top+scroller.clientHeight*.3;let cur=heads[0].id;for(const h of heads)if(h.getBoundingClientRect().top<top)cur=h.id;links.forEach(a=>a.classList.toggle('on',a.dataset.toc===cur))}:null;
      if(spy)spy()}
    async function load(url,push){if(!pm)build();const path=new URL(url,location.href).pathname.replace(/\/$/,'');openUrl=path;
      scroller.innerHTML='<div class="pm-load" role="status"><i></i>Loading…</div>';bar.style.transform='scaleX(0)';
      if(push==='replace')history.replaceState({pm:path},'',path);else if(push){history.pushState({pm:path},'',path);pushed=true}
      try{const p=await fetchPost(path);if(openUrl!==path)return;scroller.innerHTML=`<div class="rp pm-rp pm-reveal">${p.html}</div>`;document.title=p.title;scroller.scrollTop=0;enhance();onScroll()}
      catch(e){location.href=path}}    // if anything goes wrong, just open the full page
    const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    let srcEl=null,growing=null;
    const cardOf=el=>el&&(el.closest('.post,.pf-card,.rproj,.ntk-it')||el);   // big project layouts grow from the button itself
    // the window's clip shape that matches where the card sits on screen
    function insetFor(el){const w=pm.querySelector('.pm-win').getBoundingClientRect(),r=el.getBoundingClientRect();
      if(!r.width||r.bottom<0||r.top>innerHeight)return null;
      const c=v=>Math.max(0,Math.round(v));return `inset(${c(r.top-w.top)}px ${c(w.right-r.right)}px ${c(w.bottom-r.bottom)}px ${c(r.left-w.left)}px round 14px)`}
    function open(url,noPush,from){if(!pm)build();if(!pm.hidden){load(url,!noPush);return}
      back=document.activeElement;beforeUrl=noPush?'/writing':location.pathname+location.search;pushed=false;
      srcEl=cardOf(from);
      pm.hidden=false;document.body.classList.add('pm-on');
      const win=pm.querySelector('.pm-win'),start=srcEl&&!reduce()?insetFor(srcEl):null;
      if(start&&win.animate){pm.classList.add('grow');srcEl.classList.add('pm-src');
        growing=win.animate([{clipPath:start,opacity:.6},{clipPath:'inset(0px 0px 0px 0px round 18px)',opacity:1}],{duration:560,easing:'cubic-bezier(.2,.8,.2,1)'});
        growing.onfinish=()=>{growing=null;srcEl&&srcEl.classList.remove('pm-src')}}
      else pm.classList.remove('grow');
      requestAnimationFrame(()=>pm.classList.add('in'));
      load(url,!noPush);if(noPush)pushed=true;setTimeout(()=>pm.querySelector('.pm-x').focus(),60)}
    function close(go){if(!pm||pm.hidden)return;spy=null;
      const win=pm.querySelector('.pm-win');if(growing){growing.cancel();growing=null}
      // shrink back into the card (only when staying on the same page and the card is visible)
      document.body.classList.remove('pm-on');
      const end=!go&&srcEl&&!reduce()&&win.animate?insetFor(srcEl):null;
      pm.classList.remove('in');
      if(end){pm.classList.add('grow');scroller.style.opacity='0';
        const an=win.animate([{clipPath:'inset(0px 0px 0px 0px round 18px)',opacity:1},{clipPath:end,opacity:.4}],{duration:420,easing:'cubic-bezier(.6,0,.4,1)'});
        an.onfinish=()=>{pm.hidden=true;scroller.innerHTML='';scroller.style.opacity=''}}
      else setTimeout(()=>{pm.hidden=true;scroller.innerHTML=''},260);
      const target=go==='contact'?'/contact':go==='blog'?'/writing':go==='work'?'/work':(beforeUrl||'/');
      if(pushed){pushed=false;history.replaceState(null,'',target)}
      document.title=go==='contact'?'Contact · Bijay Paudel':document.title;
      if(go&&window.goPage)goPage(go,{instant:true});
      if(back&&back.focus)try{back.focus({preventScroll:true})}catch(e){}}
    window.openPost=open;
    // open from any link to a post inside the site (cards, ticker headlines, "Read post" buttons)
    document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const a=e.target.closest('a[href]');if(!a||(pm&&pm.contains(a))||a.target==='_blank'||!isPost(a.href))return;
      if(!document.getElementById('site'))return;e.preventDefault();e.stopPropagation();open(a.href,false,a)},true);
    addEventListener('popstate',()=>{if(pm&&!pm.hidden&&!isPost(location.href)){pushed=false;close()}
      else if((!pm||pm.hidden)&&isPost(location.href)&&document.getElementById('site'))open(location.href,true)});
  })();

  /* Search (⌘K / Ctrl+K or "/"): pages, projects, posts and Journey in one box. Results are real links,
     so the usual handlers open them (sections slide in, posts and case studies open in the pop-up). */
  (function(){const btn=document.getElementById('skOpen');
    const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const PAGES=[['Home','/','Start here'],['Work','/work','All projects, with filters'],['Journey','/journey','Experience, education and certificates'],['Writing','/writing','Blog posts'],
      ['Contact','/contact','Send a message'],['Résumé','/resume','One-page résumé (PDF)'],['About','/about','How I work'],['Stack','/stack','Tools I use'],['GitHub activity','/activity','Recent repositories']];
    let items=null;
    function build(){const out=PAGES.map(([t,u,d])=>({g:'Pages',t,u,d,k:`${t} ${d}`}));
      (CMS.projects||[]).forEach(p=>{const L=p.links||{},u=L.caseStudy||L.live||L.code;if(u)out.push({g:'Projects',t:p.title,u,d:p.result||p.summary||'',k:[p.title,p.summary,p.result,p.org,...(p.types||[]),...(p.tools||[])].join(' ')})});
      const seen=new Set();(CMS.posts||[]).forEach(p=>{seen.add(p.slug);out.push({g:'Writing',t:p.title,u:'/writing/'+p.slug,d:[p.topic,p.date&&new Date(p.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})].filter(Boolean).join(' · '),k:[p.title,p.summary,p.topic,...(p.tags||[])].join(' ')})});
      const ll=document.getElementById('pLLM');if(ll&&!seen.has('llm-layers')){const h=ll.querySelector('h3'),s=ll.querySelector('p');out.push({g:'Writing',t:h?h.textContent:'LLM layers',u:'/writing/llm-layers',d:ll.dataset.topic||'',k:[h&&h.textContent,s&&s.textContent,ll.dataset.tags].join(' ')})}
      const J=CMS.journey||{};[['experience','Experience'],['education','Education'],['certificates','Certificate']].forEach(([k,lab])=>(J[k]||[]).forEach(e=>out.push({g:'Journey',t:e.title,u:'/journey',d:[lab,e.org,e.when].filter(Boolean).join(' · '),k:[e.title,e.org,e.details,...(e.tags||[])].join(' ')})));
      return out.map(x=>({...x,lt:x.t.toLowerCase(),lk:String(x.k||'').toLowerCase()}))}
    function score(x,q){if(!q)return x.g==='Pages'?1:0;const ws=q.split(/\s+/).filter(Boolean);let s=0;
      for(const w of ws){if(x.lt.startsWith(w))s+=6;else if(x.lt.includes(' '+w))s+=4;else if(x.lt.includes(w))s+=3;else if(x.lk.includes(w))s+=1;else return 0}return s}
    let el,inp,list,sel=0,shown=[],back=null;
    function make(){el=document.createElement('div');el.className='sk';el.hidden=true;
      el.innerHTML=`<div class="sk-bg" data-x></div><div class="sk-box" role="dialog" aria-modal="true" aria-label="Search the site">
        <div class="sk-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <input id="skQ" type="search" placeholder="Search projects, posts, tools…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="skList" aria-autocomplete="list"><kbd data-x>esc</kbd></div>
        <div class="sk-list" id="skList" role="listbox"></div>
        <div class="sk-ft"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div></div>`;
      document.body.appendChild(el);inp=el.querySelector('#skQ');list=el.querySelector('#skList');
      el.addEventListener('click',e=>{if(e.target.closest('[data-x]'))close();else if(e.target.closest('a.sk-it'))close(true)});
      inp.addEventListener('input',()=>{sel=0;render()});
      inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!shown.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;mark()}
        else if(e.key==='Enter'){e.preventDefault();const a=list.querySelector(`[data-i="${sel}"]`);if(a){close(true);a.click()}}
        else if(e.key==='Escape'){e.preventDefault();close()}
        else if(e.key==='Tab')e.preventDefault()})}
    const hl=(t,q)=>{let s=esc(t);if(!q)return s;q.split(/\s+/).filter(w=>w.length>1).forEach(w=>{s=s.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});return s};
    function render(){const q=inp.value.trim().toLowerCase();
      shown=items.map(x=>[score(x,q),x]).filter(([s])=>s>0).sort((a,b)=>b[0]-a[0]).slice(0,q?14:10).map(([,x])=>x);
      if(!shown.length){list.innerHTML=`<p class="sk-none">Nothing for “${esc(inp.value.trim())}”. Try a tool like <b>SQL</b> or <b>Power BI</b>.</p>`;return}
      const groups=['Pages','Projects','Writing','Journey'].filter(g=>shown.some(x=>x.g===g));let i=0,html='';
      groups.forEach(g=>{html+=`<div class="sk-g">${g}</div>`;shown.filter(x=>x.g===g).forEach(x=>{html+=`<a class="sk-it" href="${esc(x.u)}"${/^https?:/.test(x.u)?' target="_blank" rel="noopener"':''} role="option" data-i="${i}" id="sk${i}"><b>${hl(x.t,q)}</b><span>${hl(x.d,q)}</span></a>`;i++})});
      shown=groups.flatMap(g=>shown.filter(x=>x.g===g));list.innerHTML=html;mark()}
    function mark(){list.querySelectorAll('.sk-it').forEach(a=>{const on=+a.dataset.i===sel;a.classList.toggle('on',on);a.setAttribute('aria-selected',on)});
      const a=list.querySelector('.sk-it.on');if(a){inp.setAttribute('aria-activedescendant',a.id);a.scrollIntoView({block:'nearest'})}}
    function open(){if(!el)make();if(!items)items=build();back=document.activeElement;el.hidden=false;document.documentElement.classList.add('sk-on');inp.value='';sel=0;render();requestAnimationFrame(()=>{el.classList.add('show');inp.focus()})}
    function close(going){if(!el||el.hidden)return;el.classList.remove('show');el.hidden=true;document.documentElement.classList.remove('sk-on');if(!going&&back&&back.focus)try{back.focus({preventScroll:true})}catch(e){}}
    window.openSearch=open;
    if(btn){btn.addEventListener('click',open);const k=btn.querySelector('kbd');if(k&&!/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent))k.textContent='Ctrl K'}
    addEventListener('keydown',e=>{const t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();el&&!el.hidden?close():open()}
      else if(e.key==='/'&&!typing&&!e.metaKey&&!e.ctrlKey){e.preventDefault();open()}});
  })();

  /* Tools: live data pipeline. Data dots flow along the line; the active stage lights up and its tools show below.
     It steps through the stages by itself until the visitor points at, taps or tabs to one. */
  (function(){const pl=document.getElementById('pl');if(!pl)return;const btns=[...pl.querySelectorAll('.pl-btn')],panel=document.getElementById('plPanel');if(!btns.length)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let cur=-1,timer=0,pause=0,inView=false;
    function set(i,user){if(i===cur&&!user)return;cur=i;btns.forEach((b,k)=>{const on=k===i;b.setAttribute('aria-pressed',String(on));b.parentElement.classList.toggle('on',on);b.parentElement.classList.toggle('past',k<i)});
      pl.style.setProperty('--at',i);const li=btns[i].parentElement,info=li.querySelector('.pl-info');
      panel.innerHTML=`<div class="pl-ph"><span class="pl-pn">${String(i+1).padStart(2,'0')}</span><b>${btns[i].querySelector('.pl-name').textContent}</b><span>${info.dataset.desc}</span></div><ul>${info.querySelector('ul').innerHTML}</ul>`;
      panel.classList.remove('go');void panel.offsetWidth;panel.classList.add('go')}
    const tick=()=>{if(!inView||Date.now()<pause||document.hidden)return;set((cur+1)%btns.length)};
    btns.forEach((b,i)=>{const user=()=>{pause=Date.now()+9000;set(i,true)};b.addEventListener('click',user);b.addEventListener('mouseenter',user);b.addEventListener('focus',user)});
    set(0);
    if(!reduce&&'IntersectionObserver' in window){new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(inView&&!timer)timer=setInterval(tick,2600)},{threshold:.35}).observe(pl)}
  })();
  {const st=document.getElementById('site');if(st){const h=innerHeight;st.querySelectorAll('.rv:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.height&&r.top<h&&r.bottom>0)el.classList.add('in')});st.classList.add('ready')}}
},0)},0)},0)},0)},0)
}
