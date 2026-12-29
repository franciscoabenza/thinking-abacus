const $=q=>document.querySelector(q)
const blow=paintGarden(1)
const play=instrument($('#tree'),blow)
const modal=$('dialog'),host=$('#inside')
const works={
  nocturne:[70.8,12.4],
  atlas:[32,43,'atlas.html'],
  vested:[67,65,'../hackathon/vested/']
}
for(const row of document.querySelectorAll('.entry')){
  const id=row.dataset.work
  const [x,y,src]=works[id]
  const pin=document.createElement('button')
  pin.className='work';pin.id=id
  pin.style.left=x+'%';pin.style.top=y+'%'
  pin.textContent=row.querySelector('small').textContent
  const name=row.querySelector('span').textContent
  pin.setAttribute('aria-label',id==='nocturne'?'Play Nocturne':name)
  pin.tabIndex=-1
  $('#works').append(pin)
  const highlight=on=>{
    for(const node of [pin,row])node.classList.toggle('active',on)
    if(on)blow(x*10,y*19.2)
  }
  for(const node of [pin,row]){
    node.onpointerenter=()=>highlight(true)
    node.onpointerleave=()=>highlight(false)
    node.onfocus=()=>highlight(true)
    node.onblur=()=>highlight(false)
  }
  if(src)row.onclick=()=>{
    play(false)
    $('#modalName').textContent=name
    const frame=document.createElement('iframe')
    if(id==='atlas')frame.setAttribute('sandbox','allow-scripts')
    frame.title=name;frame.referrerPolicy='no-referrer'
    frame.src=src;$('#open').href=src
    host.replaceChildren(frame)
    modal.showModal()
    $('#close').focus({preventScroll:true})
  }
  pin.onclick=()=>{highlight(false);row.click()}
}
modal.onclose=()=>host.replaceChildren()
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{
  const r=modal.getBoundingClientRect()
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
}
$('#top').onclick=()=>scrollTo({top:0})
