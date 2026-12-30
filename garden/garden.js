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
  const name=row.querySelector('span').textContent
  // Pointing at a title stirs its part of the tree.
  const highlight=on=>{
    row.classList.toggle('active',on)
    if(on)blow(x*10,y*19.2)
  }
  row.onpointerenter=()=>highlight(true)
  row.onpointerleave=()=>highlight(false)
  row.onfocus=()=>highlight(true)
  row.onblur=()=>highlight(false)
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
}
modal.onclose=()=>host.replaceChildren()
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{
  const r=modal.getBoundingClientRect()
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
}
$('#top').onclick=()=>scrollTo({top:0})
