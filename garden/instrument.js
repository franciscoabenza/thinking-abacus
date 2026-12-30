// Nocturne. Only gesture transitions and a short pulse history live in this tab.
function instrument(tree,blow){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pitches=[0,2,4,7,9,12,14,16,19,21,24,26,28]
  const model=pitches.map(()=>pitches.map(()=>0))
  const intervals=[], touches=new Map()
  let ctx,bus,previous=-1,lastTap=0,pulse=.55,epoch=0,fruit,thread,timeout,on=false,token=0
  function predict(i){
    const row=model[i],best=Math.max(...row)
    return best?row.indexOf(best):i
  }
  function note(i,when,level,shine,pan){
    const freq=146.83*2**(pitches[i]/12)
    const stereo=ctx.createStereoPanner()
    stereo.pan.value=pan;stereo.connect(bus)
    const parts=[1,2.003,3.012+shine*.11,5.01+shine*.4]
    parts.forEach((ratio,k)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain(),life=(1.4+shine*1.9)/(1+k*.93)
      osc.frequency.setValueAtTime(freq*ratio*(k?1:1.009),when)
      osc.frequency.exponentialRampToValueAtTime(freq*ratio,when+.041)
      gain.gain.setValueAtTime(.00001,when)
      gain.gain.exponentialRampToValueAtTime(level*[.16,.038,.024*shine,.011*shine][k]+.00001,when+.009)
      gain.gain.exponentialRampToValueAtTime(.00001,when+life)
      osc.connect(gain);gain.connect(stereo);osc.start(when);osc.stop(when+life+.03)
      if(!k)osc.onended=()=>stereo.disconnect()
    })
  }
  function element(tag,attrs){
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const k in attrs)node.setAttribute(k,attrs[k])
    $('#growth').append(node);return node
  }
  function ring(x,y,r=14){
    const disk=element('circle',{cx:x,cy:y,r,fill:'#ffbf52aa',stroke:'#fff8bc','stroke-width':2})
    disk.style.transformOrigin=x+'px '+y+'px'
    const a=disk.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:reduced.matches?'scale(1)':'scale(4)'}],{duration:760})
    a.onfinish=()=>disk.remove()
  }
  function strike(x,y,attack=true){
    if(!on)return
    let i=Math.max(0,Math.min(12,Math.floor(x*.013))),now=ctx.currentTime
    if(attack){
      const dt=now-lastTap
      if(lastTap&&dt>.15&&dt<1.6){
        intervals.push(dt);if(intervals.length>7)intervals.shift()
        pulse=Math.min(.96,Math.max(.26,[...intervals].sort((a,b)=>a-b)[Math.floor(intervals.length/2)]))
      }else if(!lastTap||dt>=1.6)epoch=now
      lastTap=now
    }
    if(previous!==-1) {
      const row=model[previous]
      for(let j=0;j<row.length;j++)row[j]*=.92
      row[i]++
    }
    previous=i
    const light=Math.max(.08,Math.min(1,1-y/1920)),pan=(i-6)/9
    note(i,now,attack?.86:.41,light,pan)
    const grid=epoch+Math.ceil((now-epoch)/pulse+.45)*pulse
    note(i,now+pulse*.65+(grid-now)*.35,attack?.26:.1,.8-light*.57,-pan)
    if(attack)note(predict(i),grid+pulse,.21,.9,pan*.5)
    ring(x,y);blow(x,y)
  }
  function reset(){
    clearTimeout(timeout);token++;fruit?.remove();thread?.remove();fruit=thread=null
  }
  function release(x,y,duration,angle){
    reset()
    const seq=token, next=predict(previous),beat=pulse*1000
    const b=tree.getBoundingClientRect()
    const size=Math.min(innerWidth,innerHeight)*(.03+.06*Math.min(1,duration/2000))
    const color='hsl('+(12+next*2)+' 95% 65%)'
    const dest=300+next*35, rootY=Math.max(1730,y+30)
    let line='M'+x+' '+y
    const spine=[[462,363],[539,598],[494,749],[534,948],[430,1175],[473,1333],[401,1544],[481,1700]]
    let start=true
    for(const [u,v] of spine)if(v>y+18){
      line+=start?' Q'+(x*.55+u*.45)+' '+(v-16)+' '+u+' '+v:' L'+u+' '+v;start=false
    }
    line+=' Q'+dest+' '+(rootY-35)+' '+dest+' '+rootY
    thread=element('path',{d:line,stroke:'#ffda66','stroke-width':2,fill:'none',pathLength:1})
    if(!reduced.matches)thread.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:8000+beat*8,easing:'steps('+Math.round(8000/beat+8)+',start)',fill:'forwards'})
    thread.style.strokeDasharray='1'
    fruit=document.createElement('button');fruit.className='fruit';fruit.ariaLabel='Return fruit to ink'
    fruit.style.cssText='left:'+x/10+'%;top:'+y/19.2+'%;width:'+size+'px;--direction:'+angle+'rad;--pigment:'+color
    const dissolve=e=>{e.stopPropagation();ring(x,y,28);reset()}
    fruit.onpointerdown=dissolve
    fruit.onclick=e=>{if(e.detail===0)dissolve(e)}
    $('#ripples').append(fruit)
    const f=fruit
    async function ripen(){
      if(!reduced.matches){
        await f.animate([{scale:'.28'},{scale:'1'}],{duration:6000,fill:'forwards'}).finished
        if(seq!==token)return
        await f.animate([{scale:'1'},{scale:'1.14'},{scale:'1'}],{duration:beat,iterations:8}).finished
        if(seq!==token)return
        await f.animate([{transform:'translateY(0)'},{transform:'translateY(135px)',opacity:0}],{duration:1200,easing:'ease-in',fill:'forwards'}).finished
      }
      if(seq!==token)return
      const mark=element('circle',{class:'print',cx:dest,cy:rootY,r:size*500/b.width,fill:color,opacity:.56,stroke:'#ffd87c'})
      if(document.querySelectorAll('.print').length>64)document.querySelector('.print').remove()
      blow(x,y);reset()
    }
    timeout=setTimeout(()=>ripen().catch(e=>{if(e.name!=='AbortError')throw e}),reduced.matches?2200:2000)
  }
  function point(e){
    const b=tree.getBoundingClientRect()
    return [Math.max(16,Math.min(984,(e.clientX-b.left)*1000/b.width)),Math.max(25,Math.min(1650,(e.clientY-b.top)*1920/b.height))]
  }
  tree.onpointerdown=e=>{
    if(!on||e.target.closest('button'))return
    const [x,y]=point(e)
    tree.setPointerCapture(e.pointerId);reset()
    touches.set(e.pointerId,{x,y,t:performance.now(),angle:0});strike(x,y)
  }
  tree.onpointermove=e=>{
    const touch=touches.get(e.pointerId)
    if(!on||!touch)return
    const [x,y]=point(e),dx=x-touch.x,dy=y-touch.y,now=performance.now()
    if(Math.hypot(dx,dy)<38||now-(touch.last||touch.t)<96)return
    Object.assign(touch,{x,y,last:now,angle:Math.atan2(dy,dx)})
    strike(x,y,false)
  }
  tree.onpointerup=e=>{
    const touch=touches.get(e.pointerId)
    if(!on||!touch)return
    touches.delete(e.pointerId)
    if(!touches.size)release(...point(e),performance.now()-touch.t,touch.angle)
  }
  tree.onpointercancel=e=>touches.delete(e.pointerId)
  // The first touch of the tree is already a note. The page keeps still under the finger.
  tree.onclick=e=>{
    if(on||e.target.closest('button'))return
    const [x,y]=point(e)
    toggle(true,true)
    if(!on)return
    strike(x,y);release(x,y,300,0)
  }
  function toggle(enable,touched=false){
    if(enable===on)return
    if(enable){
      try{
        ctx=new AudioContext();ctx.resume();bus=ctx.createDynamicsCompressor()
        bus.threshold.value=-16;bus.ratio.value=8;bus.connect(ctx.destination)
      }catch{ $('#hint').textContent='Audio is unavailable in this browser.';return }
      lastTap=epoch=0
    }else{
      reset();touches.clear();ctx.close()
    }
    on=enable
    document.body.classList.toggle('playing',on)
    document.body.classList.toggle('staged',on&&!touched)
    $('#play').setAttribute('aria-pressed',String(on))
    $('#play em').textContent=on?'Stop':'Play the tree'
    $('#hint').textContent=on&&!touched?(innerWidth<761?'Tap or drag across the tree':'Drag across the tree or use keys 1–9.'):''
    if(on&&!touched){
      if(innerWidth<761)scrollTo({top:0,behavior:'instant'})
      note(5,ctx.currentTime,.5,.75,0)
      blow(688,330)
    }
  }
  $('#play').onclick=()=>toggle(!on)
  document.addEventListener('keydown',e=>{
    if(!on||e.repeat||e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key==='Escape')toggle(false)
    if(/^[1-9]$/.test(e.key)){
      const rect=tree.getBoundingClientRect()
      const x=+e.key*100,y=Math.max(80,Math.min(1640,(innerHeight*.5-rect.top)/rect.height*1920))
      strike(x,y);release(x,y,860,0)
    }
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(false)})
  return toggle
}
