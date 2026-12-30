// Put your business email here, for example 'hello@yourdomain.ie'. The email button uses it.
const EMAIL='hello@amarakram.com';
// Put your Buy Me a Coffee page here, for example 'https://buymeacoffee.com/yourname'.
const COFFEE='';
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// Header and menu
const hdr=$('#hdr'),nav=$('#nav'),menu=$('#menu'),open=o=>{nav.classList.toggle('on',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
const onScroll=()=>hdr.classList.toggle('s',scrollY>8);addEventListener('scroll',onScroll,{passive:true});onScroll();
menu.onclick=()=>open(!nav.classList.contains('on'));nav.addEventListener('click',()=>open(false));
// Pages inside one file (preview only)
const views=$$('.vw'),mark=p=>$$('[data-n]').forEach(a=>a.dataset.n===p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
if(views.length){const go=()=>{const k=location.hash.slice(1);if(k==='main')return;const v=document.getElementById('v-'+k)||$('#v-index');views.forEach(x=>x.hidden=x!==v);document.title=v.dataset.t;mark(k);scrollTo(0,0)};addEventListener('hashchange',go);if(location.hash)go()}else mark(document.body.dataset.p);
// Work filter
const pick=(bs,b)=>bs.forEach(x=>x.setAttribute('aria-pressed',x===b)),fs=$$('[data-f]');fs.forEach(b=>b.onclick=()=>{pick(fs,b);$$('#pg .pj').forEach(p=>{p.hidden=!!b.dataset.f&&p.dataset.k!==b.dataset.f})});
// Large picture
const dg=$('#dg'),di=$('#di');$$('.cv').forEach(b=>b.onclick=()=>{di.replaceChildren(b.firstElementChild.cloneNode(true));$$('img',di).forEach(i=>i.loading='eager');dg.showModal()});$('#dx').onclick=()=>dg.close();dg.onclick=e=>{if(e.target===dg)dg.close()};
// T-shirt colours
const tee=$('#tee');if(tee){const sw=$$('.sw button');sw.forEach(b=>b.onclick=()=>{pick(sw,b);tee.style.setProperty('--t',b.dataset.t);tee.style.setProperty('--p',b.dataset.p)})}
// Contact form. Buttons elsewhere on the site choose the right option first.
const fm=$('#fm');let next='';
const kind=()=>$('[name=w]:checked',fm).dataset.k,steps=()=>$$('[data-for]',fm).forEach(x=>x.hidden=!x.dataset.for.split(' ').includes(kind()));
const choose=v=>{if(!fm||!v)return;const [k,item]=v.split('|'),radio=$('#w-'+k);if(!radio)return;radio.checked=true;steps();if(!item)return;if(k==='demo')$$('[type=checkbox]',fm).forEach(c=>c.checked=c.value===item);const list=$(k==='course'?'#cs':'#pd');[...list.options].forEach(o=>{if(o.value.startsWith(item))list.value=o.value})};
$$('[data-go]').forEach(a=>{if(COFFEE&&a.dataset.go==='coffee|'){a.href=COFFEE;return}a.addEventListener('click',()=>{next=a.dataset.go;if(fm)choose(next);else try{sessionStorage.setItem('go',next)}catch{}})});
if(fm){let v='';try{v=sessionStorage.getItem('go')||'';sessionStorage.removeItem('go')}catch{}choose(v);steps();
const nt=$('#nt'),val=i=>$(i).value.trim();$$('[name=w]',fm).forEach(x=>x.onchange=steps);fm.onsubmit=e=>e.preventDefault();
const text=()=>{const k=kind(),about=$$('[type=checkbox]:checked',fm).map(x=>x.value).join(', '),extra={shoot:val('#dt'),shop:$('#pd').value,course:$('#cs').value}[k]??(['demo','chat','consult'].includes(k)?about:'');return ['Hi Amar,','','I would like: '+$('[name=w]:checked',fm).value,extra&&'Details: '+extra,'Name: '+val('#nm'),'Email: '+val('#em'),'Phone: '+val('#ph'),val('#ms')&&'\n'+val('#ms')].filter((x,i)=>x||i===1).join('\n')};
$('#sm').onclick=()=>{if(!fm.reportValidity())return;location.href=`mailto:${EMAIL}?subject=${encodeURIComponent('Website enquiry from '+val('#nm'))}&body=${encodeURIComponent(text())}`;nt.textContent='Your email app should open with the message ready. Press send there.'};
$('#cp').onclick=()=>{if(!fm.reportValidity())return;navigator.clipboard.writeText(text()).then(()=>{nt.textContent='Your message is copied. Paste it into a message to @amar_designx.';window.open('https://www.instagram.com/amar_designx/','_blank','noopener')},()=>nt.textContent='Copying did not work. Please message @amar_designx on Instagram.')}}
}
