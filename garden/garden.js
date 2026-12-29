const edition = 1
const works=[
  ['nocturne','Nocturne','Dec 2026',72,18,'#ffcb59','Gesture instrument'],
  ['atlas','Atlas of Matter','Nov 2026',24,29,'#80e4db','Interactive 3D atlas'],
  ['trace','TRACE','Sep 2026',79,44,'#ffa679','Handheld puzzle study'],
  ['pond','Idea Pond','Aug 2026',23,59,'#aed9ff','Concept map study'],
  ['parrot','Bayesian Parrot','Jun 2023',72,72,'#e7d279','Decision model study']
]
const $=q=>document.querySelector(q)
const blow=paintGarden(edition)
$('#index sup').textContent=works.length
for(const [id,title,date,x,y,tone] of works){
  let b=document.createElement('button')
  b.className='work';b.id=id
  b.style.cssText='--x:'+x+'%;--y:'+y+'%;--tone:'+tone
  b.innerHTML='<i aria-hidden="true">+</i>'+title
  b.onclick=()=>openWork(id)
  b.onpointerenter=()=>blow(x*10,y*19.2)
  $('#works').append(b)
}

const play=instrument($('#tree'),blow)
const modal=$('dialog'),host=$('#inside')
function show(title,type){
  play(false)
  modal.className=type;$('#modalName').textContent=title
  host.replaceChildren()
  if(!modal.open)modal.showModal()
  $('#close').focus({preventScroll:true})
}
modal.onclose=()=>host.replaceChildren()
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{
  const r=modal.getBoundingClientRect()
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
}
function openWork(id){
  const [,title]=works.find(w=>w[0]===id)
  show(title,id)
  if(id==='nocturne'){
    host.innerHTML='<p class="meta">An instrument for one tree</p><p>Touch the painting. Move right for higher notes, up for a brighter tone. Play a few taps and listen for a reply.</p><p>Let go. A fruit grows to the pulse of your hand. Follow the thread down to the roots.</p><button class="pill">Play the tree</button>'
    host.querySelector('button').onclick=()=>{modal.close();play(true);$('#play').focus({preventScroll:true})}
  }
  if(id==='atlas')host.innerHTML='<iframe title="Atlas of Matter, interactive 3D projection" src="atlas.html" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>'
  if(id==='trace')traceStudy(host)
  if(id==='pond')pondStudy(host)
  if(id==='parrot')parrotStudy(host)
}
$('#index').onclick=()=>{
  show('Index','list')
  for(const [id,title,date,x,y,tone,category] of works){
    let b=document.createElement('button');b.className='row'
    b.innerHTML='<small>'+date+'</small><span>'+title+'</span> ↗'
    b.onclick=()=>openWork(id);host.append(b)
  }
}
$('#about').onclick=()=>{
  show('About the garden','about')
  host.innerHTML='<p>I’m Fran Abenza. At Thinking Abacus in Copenhagen, I build instruments, puzzles and ways to see what we know.</p><p>Start at the canopy for the newest work. The atlas is the published visualization. TRACE, Idea Pond and Bayesian Parrot are smaller studies made for this garden.</p><p>Nocturne turns the painting into an instrument. It learns from the timing and direction of your gestures in this tab. The pattern disappears when you leave.</p><a href="https://cal.com/thinkingabacus/embedded-web" rel="noopener" target="_blank">Talk to me ↗</a>'
}
const bottom=()=>window.scrollY+innerHeight>=document.documentElement.scrollHeight-4
window.addEventListener('scroll',()=>$('#scroll span').textContent=bottom()?'Back to the canopy':'Scroll to explore',{passive:true})
$('#scroll').onclick=()=>scrollTo({top:bottom()?0:scrollY+innerHeight*.72})
$('#top').onclick=()=>scrollTo({top:0})
