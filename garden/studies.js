// Self-contained web studies. No native capture, private notes or server calls.
function traceStudy(host) {
  host.innerHTML='<p class="meta">Handheld instrument · Web study</p><p>Light all five windows. The buttons hide their rules. Your last moves leave a trace you can rewind.</p><div class="trace"><div id="lights"></div><div id="controls"></div><output aria-live="polite"></output><button id="undo">Undo</button><button id="reset">Reset</button></div><div class="worknote">An original puzzle for the web version of <a href="https://github.com/franciscoabenza/trace-handheld" target="_blank" rel="noopener">TRACE ↗</a></div>'
  // A flips the low two bits, B rotates the row, C inverts the middle three.
  const ops={A:n=>n^3,B:n=>((n<<1)&31)|(n>>4),C:n=>n^14}
  let history=[{n:4,key:'·'}]
  function paint(){
    const n=history.at(-1).n
    $('#lights').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(n&(16>>i)?'on':'')+'"></i>').join('')
    $('#lights').ariaLabel=n.toString(2).padStart(5,'0')
    $('.trace output').textContent=(n===31?'Solved in '+(history.length-1)+' moves · ':'')+history.slice(-11).map(h=>h.key).join(' ')
    $('#undo').disabled=history.length<2
    for(const b of $('#controls').children)b.disabled=n===31
  }
  for(const key in ops){
    let b=document.createElement('button');b.textContent=key
    b.onclick=()=>{history.push({n:ops[key](history.at(-1).n),key});paint()}
    $('#controls').append(b)
  }
  $('#undo').onclick=()=>{if(history.length>1)history.pop();paint()}
  $('#reset').onclick=()=>{history.length=1;paint()};paint()
}
function parrotStudy(host) {
  host.innerHTML='<p class="meta">Decision making · Web study</p><h3>Will the seed sprout?</h3><p>A green test strip suggests that a seed is viable. How much should you trust a positive result?</p><div class="study"><div class="gauge"><output aria-live="polite"></output></div></div><div class="worknote">Probability of a viable seed after a positive test. Fictional data for <a href="https://github.com/franciscoabenza/bayesian-parrot" target="_blank" rel="noopener">Bayesian Parrot ↗</a></div>'
  const labels=['Viable seeds in the batch','Positive test if viable','Positive test if not viable']
  labels.forEach((s,i)=>$('.study').insertAdjacentHTML('beforeend','<label for="r'+i+'">'+s+'<span></span></label><input id="r'+i+'" type="range" min="1" max="99" value="'+[20,90,10][i]+'">'))
  function change(){
    const [p,t,f]=[...host.querySelectorAll('input')].map(e=>{
      e.previousElementSibling.lastChild.textContent=e.value+'%';return +e.value
    })
    const val=(100*p*t/(p*t+(100-p)*f)).toFixed(1)+'%'
    $('.gauge').style.setProperty('--pct',val);$('.gauge output').value=val
  }
  $('.study').oninput=change;change()
}
function pondStudy(host) {
  host.innerHTML='<p class="meta">Thinking Abacus · Web study</p><p>Drag a thought. Its neighbours give up space. Select a cell to read the question behind it.</p><svg id="pondMap" viewBox="0 0 520 310" aria-label="Movable ideas"></svg><p id="thought" aria-live="polite"></p>'
  const points=[
    [90,85,'Pulse','How long does a pause have to be before you hear a rhythm?','#275470'],
    [235,66,'Memory','What should an instrument remember about the last person who played it?','#8d4737'],
    [416,85,'Belief','What would change your mind about a rule you can’t see?','#315c86'],
    [98,231,'Feedback','If the echo comes back a little different, whose idea is it?','#126462'],
    [276,185,'Attention','What disappears when the thing you’re looking at gets bigger?','#796032'],
    [445,242,'Play','When does a mistake become a discovery?','#575282']
  ]
  const svg=$('#pondMap')
  let active=4,drag=null
  points.forEach(([x,y,name,,col],i)=>{
    svg.insertAdjacentHTML('beforeend','<g tabindex="0" role="button" aria-label="'+name+'"><polygon fill="'+col+'"/><text>'+name+'</text></g>')
    let g=svg.lastChild
    g.onpointerdown=e=>{drag=active=i;g.setPointerCapture(e.pointerId);draw()}
    g.onlostpointercapture=()=>drag=null
    g.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)){e.preventDefault();active=i;draw()}
      if(e.key.startsWith('Arrow')){
        e.preventDefault();active=i;move(points[i][0]+({ArrowLeft:-10,ArrowRight:10}[e.key]||0),points[i][1]+({ArrowUp:-10,ArrowDown:10}[e.key]||0))
      }
    }
  })
  function move(x,y){
    x=Math.max(50,Math.min(470,x));y=Math.max(30,Math.min(280,y))
    if(points.some(([a,b],i)=>i!==active&&Math.abs(a-x)<100&&Math.abs(b-y)<44))return
    points[active][0]=x;points[active][1]=y;draw()
  }
  svg.onpointermove=e=>{
    if(drag===null)return
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());move(p.x,p.y)
  }
  function draw(){
    points.forEach(([x,y],i)=>{
      let poly=[[1,1],[519,1],[519,309],[1,309]]
      points.forEach(([u,v],j)=>{
        if(i===j)return
        const score=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y)
        let out=[]
        poly.forEach((p,k)=>{
          const q=poly[(k+1)%poly.length],s=score(p),t=score(q)
          if(s<=0)out.push(p)
          if((s<=0)!==(t<=0))out.push(p.map((a,l)=>a+(q[l]-a)*s/(s-t)))
        });poly=out
      })
      const g=svg.children[i]
      g.firstChild.setAttribute('points',poly.join(' '))
      g.firstChild.setAttribute('stroke',i===active?'#ffda75':'#0b1c39')
      g.firstChild.setAttribute('stroke-width',i===active?4:2)
      g.lastChild.setAttribute('x',x);g.lastChild.setAttribute('y',y+6)
    })
    $('#thought').textContent=points[active][3]
  }
  draw()
}
