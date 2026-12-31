// Your booking and payment links. Paste a link between the quotes and the matching buttons use it.
// While a link is empty, the button opens the contact form instead.
const LINKS={
'pay|shoot':'https://buy.stripe.com/eVq00l0ttdQQcf7blUcjS0c',
'chat|':'https://cal.com/amarz-pu7bnm/15min',
'consult|':'https://cal.com/amarz-pu7bnm/one-hour-consultation',
'coffee|':'https://buy.stripe.com/7sYcN73FFdQQfrj4XwcjS0a',
'shop|Shopify store bundle':'https://buy.stripe.com/dRmaEZ3FF6oo6UNahQcjS00',
'shop|Social media design pack':'https://buy.stripe.com/4gM3cx5NN4gg1AtahQcjS01',
'shop|T-shirt design bundle':'https://buy.stripe.com/3cI8wR4JJ1442ExblUcjS02',
'shop|WordPress website bundle':'https://buy.stripe.com/8x24gB0tt3cccf7blUcjS03',
'shop|Font and brand kit':'https://buy.stripe.com/bJeeVf4JJdQQ4MF1LkcjS04',
'shop|3D product mockups':'https://buy.stripe.com/aFaeVfb87dQQfrjfCacjS05',
'shop|DesignX supporter t-shirt':'',
'course|Web development':'https://buy.stripe.com/fZuaEZccb5kk6UN1LkcjS06',
'course|UI/UX design in Figma':'https://buy.stripe.com/bJe5kF0ttdQQ1At2PocjS07',
'course|Selling on Amazon':'https://buy.stripe.com/28E5kF8ZZ7ss6UN61AcjS08',
'course|AI automation and calling agents':'https://buy.stripe.com/28E5kF7VVfYYfrj2PocjS09'
};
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
// Videos start from a big play button
$$('.vs video').forEach(v=>{const b=document.createElement('button');b.className='pl';b.setAttribute('aria-label','Play '+v.getAttribute('aria-label'));v.controls=false;v.parentNode.classList.add('vb');v.after(b);b.onclick=()=>{b.remove();v.controls=true;$$('video').forEach(x=>x!==v&&x.pause());v.play();v.focus()}});
// Company videos load from YouTube only after a tap
$$('.yt').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&rel=0';f.title=a.getAttribute('aria-label').slice(5);f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';a.replaceWith(f);f.focus()});
// Large picture
const dg=$('#dg'),di=$('#di');$$('.cv').forEach(b=>b.onclick=()=>{di.replaceChildren(b.firstElementChild.cloneNode(true));$$('img',di).forEach(i=>i.loading='eager');dg.showModal()});$('#dx').onclick=()=>dg.close();dg.onclick=e=>{if(e.target===dg)dg.close()};
// T-shirt colours
const tee=$('#tee');if(tee){const sw=$$('.sw button');sw.forEach(b=>b.onclick=()=>{pick(sw,b);tee.style.setProperty('--t',b.dataset.t);tee.style.setProperty('--p',b.dataset.p)})}
// Contact form. Buttons elsewhere on the site choose the right option first.
const fm=$('#fm');let next='';
const kind=()=>$('[name=w]:checked',fm).dataset.k,steps=()=>$$('[data-for]',fm).forEach(x=>x.hidden=!x.dataset.for.split(' ').includes(kind()));
const choose=v=>{if(!fm||!v)return;const [k,item]=v.split('|'),radio=$('#w-'+k);if(!radio)return;radio.checked=true;steps();if(!item)return;if(k==='demo')$$('[type=checkbox]',fm).forEach(c=>c.checked=c.value===item);const list=$(k==='course'?'#cs':'#pd');[...list.options].forEach(o=>{if(o.value.startsWith(item))list.value=o.value})};
$$('[data-go]').forEach(a=>{const l=LINKS[a.dataset.go];if(l){a.href=l;a.target='_blank';a.rel='noopener';if(a.dataset.go.startsWith('shop|'))a.textContent='Buy now';return}a.addEventListener('click',()=>{next=a.dataset.go;if(fm)choose(next);else try{sessionStorage.setItem('go',next)}catch{}})});
if(fm){let v='';try{v=sessionStorage.getItem('go')||'';sessionStorage.removeItem('go')}catch{}choose(v);steps();
const nt=$('#nt'),val=i=>$(i).value.trim();$$('[name=w]',fm).forEach(x=>x.onchange=steps);fm.onsubmit=e=>e.preventDefault();
const details=()=>{const k=kind(),about=$$('[type=checkbox]:checked',fm).map(x=>x.value).join(', ');return {shoot:val('#dt'),shop:$('#pd').value,course:$('#cs').value}[k]??(['demo','chat','consult'].includes(k)?about:'')},want=()=>$('[name=w]:checked',fm).value;
const text=()=>['Hi Amar,','','I would like: '+want(),details()&&'Details: '+details(),'Name: '+val('#nm'),'Email: '+val('#em'),'Phone: '+val('#ph'),val('#ms')&&'\n'+val('#ms')].filter((x,i)=>x||i===1).join('\n');
const sm=$('#sm');sm.onclick=async()=>{if(!fm.reportValidity())return;sm.disabled=true;sm.textContent='Sending';nt.textContent='';
try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:val('#nm'),email:val('#em'),phone:val('#ph'),want:want(),details:details(),message:val('#ms'),text:text(),website:$('#wb').value})});if(!r.ok)throw 0;fm.reset();steps();nt.textContent='Thank you. Your message is sent, and I will reply by email.'}
catch{nt.textContent='Your message was not sent. Please email hello@amarakram.com or use the Instagram button.'}
sm.disabled=false;sm.textContent='Send message'};
$('#cp').onclick=()=>{if(!fm.reportValidity())return;navigator.clipboard.writeText(text()).then(()=>{nt.textContent='Your message is copied. Paste it into a message to @amar_designx.';window.open('https://www.instagram.com/amar_designx/','_blank','noopener')},()=>nt.textContent='Copying did not work. Please message @amar_designx on Instagram.')}}
}
