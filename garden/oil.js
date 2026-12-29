// Oil on canvas. Coordinates relative to the tree, with a second field of sky to its left.
function paintGarden(edition) {
  const oil = document.querySelector('#oil'), wind = document.querySelector('#wind')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const scale = innerWidth < 750 ? .95 : Math.min(1.42, Math.max(1, innerWidth/1170))
  for (const canvas of [oil,wind]) {
    canvas.width = Math.round(1740*scale); canvas.height = Math.round(1920*scale)
    canvas.getContext('2d').setTransform(scale,0,0,scale,740*scale,0)
  }
  let c=oil.getContext('2d'), state=3029
  const PI=Math.PI, sin=Math.sin, cos=Math.cos, atan=Math.atan2
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const r=(a=1)=>a*rand(), range=(a,b)=>a+r(b-a), pick=a=>a[Math.floor(r(a.length))]
  const motions=[],twigs=[]
  // A loaded brush: bent belly, broken ends and a narrow ridge catching the light.
  function dab(x,y,a,l,w,color,bend=0,detail=true) {
    const dx=cos(a),dy=sin(a)
    c.setTransform(dx*scale,dy*scale,-dy*scale,dx*scale,(x+740)*scale,y*scale)
    c.fillStyle=color
    c.beginPath()
    c.moveTo(-l*.53,w*.15)
    c.quadraticCurveTo(-l*.26,bend-w*.83,l*.25,bend*.5-w*.34)
    c.lineTo(l*.48,-w*.22); c.lineTo(l*.37,-w*.07); c.lineTo(l*.55,0)
    c.quadraticCurveTo(l*.02,bend+w*.81,-l*.47,w*.28)
    c.fill()
    if(!detail)return
    c.lineWidth=Math.max(.56,w*.08)
    c.strokeStyle='rgba(255,244,183,.28)'
    c.beginPath(); c.moveTo(-l*.39,-w*.035);c.quadraticCurveTo(-l*.1,bend-w*.64,l*.45,-w*.19);c.stroke()
    c.strokeStyle='rgba(1,7,30,.32)'
    c.beginPath();c.moveTo(-l*.5,w*.31);c.quadraticCurveTo(-l*.08,bend+w*.49,l*.36,w*.18);c.stroke()
  }
  function base(){c.setTransform(scale,0,0,scale,740*scale,0)}
  function haze(x,y,radius,colors) {
    base()
    const g=c.createRadialGradient(x,y,0,x,y,radius)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
  const sky=['#132958','#17376d','#122557','#18558c','#14367b','#286790','#214781','#192e63','#265c9a','#132460']
  const ice=['#7eb9b5','#55a6ce','#2567a4','#396db2','#266591','#305aa3','#317fbb','#4c94bc']
  const fire=['#ffdc62','#f7a628','#ffec99','#ffd64d','#f67628','#f8ca49','#e29125','#fffaaf']
  const teal=['#074361','#007779','#008787','#36aca1','#7ed4af','#1a9399','#9ac78a']
  const pink=['#9d455c','#e15a44','#f17238','#ff9850','#ffbb48','#f75730','#db4447']
  const dark=['#050e24','#071431','#090e26','#0a1c37','#07112c','#071738']
  const bark=['#0f2c56','#1d4472','#1b3956','#275080','#246585','#467382','#6d826f']
  const ground=c.createLinearGradient(0,0,0,1920)
  ;['#081638','#134076','#0c2651','#173965','#215074','#9e665c','#0a2947'].forEach((col,i)=>ground.addColorStop(i/6,col))
  c.fillStyle=ground;c.fillRect(-740,0,1740,1920)
  haze(680,265,580,['#5394b8','#155890','#18397800'])
  const vortices=[[708,238,200],[97,272,145],[814,976,160],[135,982,92],[-480,1180,200],[430,1420,190]]
  function flow(x,y) {
    let a=.21*sin(y*.02+x*.011)+.38*cos(y*.011-x*.007)
    for(const [u,v,size] of vortices){
      let dx=x-u,dy=y-v,d=Math.hypot(dx,dy)/size
      if(d>2.2)continue
      let f=Math.min(1,(2.2-d)/1.24),b=atan(dy,dx)+1.4
      a+=atan(sin(2*(b-a)),cos(2*(b-a)))*.5*f
    }
    return a
  }
  for(let i=0;i<23700;i++) {
    let x=range(-740,1020), y=r(1820), a=flow(x,y)
    c.globalAlpha=range(.18,.61)
    dab(x,y,a+range(-.16,.16),range(15,76),range(4,17),pick(y>1450?ice:sky),range(-5,5),i%4===0)
  }
  c.globalAlpha=1
  function whirl(x,y,rad,arms,turn,palette,opacity) {
    for(let arm=0;arm<arms;arm++) {
      let phase=arm*2*PI/arms
      for(let j=0;j<800;j++){
        let t=r(),d=rad*(.1+.92*t)+range(-15,15),a=phase+turn*t+range(-.14,.14)
        const u=x+cos(a)*d,v=y+sin(a)*d*.75
        c.globalAlpha=r(opacity)*(1-t*.58)
        dab(u,v,a+1.48-.24*(1-t),range(15,59),range(2,10),pick(palette),range(-4,1),j%3===0)
      }
    }
    c.globalAlpha=1
  }
  whirl(92,273,228,2,5.3,ice,.7);whirl(814,978,265,3,5.7,ice,.61);whirl(-410,1190,350,2,5.1,ice,.6)
  function star(x,y,rad,moon=false) {
    const n=moon?1450:Math.ceil(rad*8)
    haze(x,y,rad*3.4,['#ffda70ed','#eeb94055','#f6aa3100'])
    for(let i=0;i<n;i++) {
      const t=r(),d=rad*(1+t*(moon?2.45:1.55)),a=r(2*PI)
      c.globalAlpha=range(.2,.8)*(1-t)
      dab(x+d*cos(a),y+d*sin(a),a+PI/2,range(.18,.7)*rad,range(.03,.14)*rad,pick(t>.48?ice:fire),-d*.037,moon)
    }
    c.globalAlpha=1
    base();c.beginPath();c.arc(x,y,rad,0,2*PI);c.fillStyle='#ffdc61';c.fill()
    for(let i=0;i<n*.4;i++) {
      const d=rad*Math.sqrt(r()),a=r(PI*2)
      dab(x+d*cos(a),y+d*sin(a),a+1.57,rad*range(.12,.48),rad*range(.05,.2),pick(['#fff9b8','#ffe270','#fff19a','#fffcd0','#ffce46']),-rad*.032,moon&&i%3===0)
    }
  }
  for(let i=0;i<165;i++)star(range(-670,990),range(30,1480),range(.8,3.8))
  ;[[94,267,13],[320,109,8],[909,444,14],[57,734,9],[740,918,13],[349,1277,8],[139,1345,14],[855,1220,8],[-95,775,12],[-380,111,8],[-120,198,5],[531,787,6]].forEach(a=>star(...a))
  star(708,238,69,true)
  // Distant hills and broken reflections at the foot of the tree.
  for(let k=0;k<4;k++){
    const ridge=x=>1550+k*38+sin(x*.005+k*2)*42+20*cos(x*.011+k)+12*sin(x*.023)
    base();c.fillStyle=['#365979','#253e5b','#182f51','#0a1e39'][k]
    c.beginPath();c.moveTo(-740,1880);for(let x=-740;x<=1010;x+=6)c.lineTo(x,ridge(x))
    c.lineTo(1010,1880);c.fill()
    for(let i=0;i<1600;i++){
      let x=range(-740,1000),y=ridge(x)
      c.globalAlpha=range(.17,.48)
      dab(x,y+r(55),atan(ridge(x+10)-y,10),range(8,40),range(3,10),pick(k>1?dark:ice),2,false)
    }
    c.globalAlpha=1
  }
  for(let i=0;i<4200;i++) {
    let x=range(-740,1000),y=range(1680,1930)
    c.globalAlpha=range(.28,.92)
    dab(x,y,range(-.08,.08),range(5,85),range(2,11),pick(Math.abs(x-700)<r(175)&&rand()<.52?fire:rand()<.72?sky:ice),range(-2,3),i%4===0)
  }
  c.globalAlpha=1
  // A spline is a bundle of long bristles. Highlights follow each fork individually.
  function branch(points,width,kind=0) {
    function at(t) {
      const n=points.length-1, i=Math.min(n-1,Math.floor(t*n)), f=t*n-i
      return [0,1].map(k=>{
        const a=points[Math.max(0,i-1)][k],b=points[i][k],d=points[i+1][k],e=points[Math.min(n,i+2)][k]
        return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))
      })
    }
    const count=points.length*10,thin=kind&&width<15
    const path=Array.from({length:count+1},(_,i)=>at(i/count))
    if(thin)twigs.push([path,width,motions.length])
    for(let j=0;j<3;j++){
      base();c.lineCap='round'
      for(let i=0;i<count;i++){
        c.lineWidth=width*(1-i/count)**.87*(1-j*.25)+.36
        c.strokeStyle=j===0?'#050d23':j===1?'#102544':'#080f26'
        c.beginPath();c.moveTo(...path[i]);c.lineTo(...path[i+1]);c.stroke()
      }
    }
    for(let q=0;q<Math.max(3,width*.64);q++){
      const side=range(-.48,.48),phase=r(6),hot=side>.32&&rand()<.53
      const pal=hot?['#bc7834','#f8b645','#829571','#ffce63']:side>.12||rand()<.22?bark:dark
      for(let i=0;i<count-1;i+=2){
        let t=i/count,[x,y]=path[i],a=atan(path[i+2][1]-y,path[i+2][0]-x)
        let off=width*(1-t)**.87*(side+.06*sin(phase+t*19)),w=Math.min(6,width*.135)*(1-t)+.3
        let l=Math.min(49,Math.hypot(path[i+2][0]-x,path[i+2][1]-y)*1.6)
        const u=x-sin(a)*off,v=y+cos(a)*off,col=pick(pal)
        dab(u,v,a,l,w,col,w*sin(phase+t*26)*.55,width>17)
        if(rand()<.09)motions.push([u,v,a,l,w,col,kind?1:2,u,v,thin?0:kind*t*Math.min(1,14/width)])
      }
    }
  }
  branch([[481,1728],[401,1544],[473,1333],[430,1175],[534,948],[494,749],[535,602],[445,418],[474,276],[408,158]],102)
  for(const [pts,w] of [
    [[[466,1684],[344,1726],[204,1746],[68,1792],[-135,1790]],73],
    [[[428,1595],[512,1691],[738,1730],[880,1785],[1030,1802]],67],
    [[[451,1633],[408,1731],[333,1780],[307,1857],[183,1913]],41],
    [[[474,1672],[555,1750],[623,1790],[671,1880],[781,1923]],38],
    [[[448,1576],[357,1672],[201,1690],[81,1724]],29],
    [[[460,1336],[541,1422],[718,1386],[881,1284]],56],
    [[[459,1218],[349,1241],[253,1141],[93,1096]],46],
    [[[505,1037],[584,928],[734,877],[789,781],[932,698]],53],
    [[[505,823],[403,732],[288,716],[163,619],[20,613]],51],
    [[[516,682],[662,579],[758,546],[825,428],[939,376]],39],
    [[[524,562],[337,509],[252,403],[121,345]],34],
    [[[462,445],[513,355],[599,301],[619,157]],25],
    [[[448,374],[349,347],[329,244],[194,195]],23]
  ])branch(pts,w,1)
  // The painting before its twigs: what shows again when one bends away.
  const plate=document.createElement('canvas');plate.width=oil.width;plate.height=oil.height
  const pc=plate.getContext('2d');pc.drawImage(oil,0,0)
  function spray(x,y,a,len,w,depth,pal) {
    const b=a+range(-.6,.6),u=x+cos(b)*len,v=y+sin(b)*len
    branch([[x,y],[x+cos(a)*len*.52,y+sin(a)*len*.52],[u,v]],w,1)
    if(depth) {
      spray(u,v,b-.47,len*.67,w*.64,depth-1,pal)
      spray(u,v,b+.49,len*.74,w*.57,depth-1,pal)
    }else tuft(u,v,b,len*.98+17,pal)
  }
  function tuft(x,y,a,size,pal) {
    const hx=x-cos(a)*size*.9,hy=y-sin(a)*size*.9
    for(let i=0;i<102;i++) {
      const t=r(2*PI),d=Math.sqrt(rand())*size,xx=cos(t)*d,yy=sin(t)*d*.64
      const u=x+xx*cos(a)-yy*sin(a),v=y+xx*sin(a)+yy*cos(a)
      const theta=a+sin(t)*.77+range(-.29,.29)
      const l=range(9,33)*Math.min(size/45,1.3),w=l*range(.17,.43)
      const col=pick(i<29?dark:i<55?bark:pal)
      dab(u,v,theta,l,w,col,w*range(-.75,.75))
      if(i>55&&i%4===0)motions.push([u,v,theta,l,w,col,0,hx,hy,Math.hypot(u-hx,v-hy)/size/1.9])
    }
  }
  ;[
    [450,356,-1.92,90,fire],[406,357,-2.5,102,teal],[369,359,-2.94,116,ice],
    [474,284,-1.3,79,teal],[507,365,-.95,62,fire],[518,553,-.66,119,teal],
    [633,595,-1.08,111,pink],[742,548,-.69,98,fire],[745,552,.03,91,teal],
    [375,531,-2.91,114,fire],[303,482,-2.14,94,pink],[276,445,-3.22,86,teal],
    [371,721,-2.14,80,ice],[294,720,-2.9,100,teal],[254,694,2.77,65,fire],
    [601,915,-1.21,118,teal],[719,885,-.58,114,fire],[770,796,-.32,81,pink],
    [387,1238,-1.94,123,teal],[270,1166,-2.27,99,pink],[267,1155,-3.22,95,fire],
    [578,1413,-1.02,113,ice],[694,1392,-.54,115,fire],[727,1385,.12,78,teal]
  ].forEach(([x,y,a,l,p])=>spray(x,y,a,l,12,2,p))
  for(let i=0;i<Math.min(edition,64);i++){
    const [x,y,a]=motions[Math.floor(r(motions.length))]
    tuft(x,y,a,range(14,32),pick([teal,fire,pink]))
  }
  // Ragged, translucent canvas grain.
  base()
  const grain=document.createElement('canvas');grain.width=grain.height=180
  const gc=grain.getContext('2d'),pixels=gc.createImageData(180,180)
  for(let i=0;i<pixels.data.length;i+=4){
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=rand()<.5?0:255;pixels.data[i+3]=r(21)
  }
  gc.putImageData(pixels,0,0);c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(-740,0,1740,1920)
  pc.setTransform(scale,0,0,scale,740*scale,0);pc.fillStyle=pc.createPattern(grain,'repeat');pc.fillRect(-740,0,1740,1920)
  c=wind.getContext('2d')
  let start=performance.now()-900,gusts=[],gesture=null,still=false
  const LIFE=1900
  const mix=(col,to,f)=>'rgb('+[1,3,5].map((i,k)=>Math.round(parseInt(col.slice(i,i+2),16)*(1-f)+to[k]*f))+')'
  // Every mobile stroke is a damped spring: p is its lean, q its speed (in units of lean).
  // Strokes buried under a later tuft stay put: lifting them would drag hidden paint to the surface.
  const buried=([x,y,,,,,,hx],i)=>motions.slice(i+1).some(m=>m[6]===0&&m[7]!==hx&&Math.hypot(m[0]-x,m[1]-y)<18)
  // Leaves share the wind felt at their tuft's hinge; long ones are softer, twigs softest and last.
  const bodies=motions.filter((m,i)=>m[9]>.2&&!buried(m,i)).map(([x,y,a,l,w,col,k,hx,hy,lever])=>{
    const grain=sin(x*12.9+y*78.2),warm=parseInt(col.slice(1,3),16)>parseInt(col.slice(3,5),16)
    return {x,y,a,l,w,col,k,hx,hy,lever,grain,px:0,py:0,qx:0,qy:0,
      stiff:k?5.6:10.4-l*.07+grain*.4,damp:k?.36:.29,lag:k*230+l*2+40*sin(hy*.013),
      shade:mix(col,warm?[132,40,28]:[6,22,62],.55),lit:[.14,.26,.38,.5].map(f=>mix(col,k?[255,196,96]:[255,240,190],f))}
  }).sort((a,b)=>b.k-a.k)
  // A thin twig bows as one piece, held at its fork and at its tuft. Parts under foliage are left alone.
  const bows=twigs.map(([path,width,from],n)=>{
    const [x,y]=path[0],[u,v]=path[path.length-1],a=atan(v-y,u-x),leaves=motions.slice(from).filter(m=>m[6]===0)
    const open=path.map(([x,y])=>!leaves.some(m=>Math.hypot(m[0]-x,m[1]-y)<17)),parts=[]
    for(let i=0;i<path.length-2;i+=2){
      const t=i/(path.length-1)
      // Only stretches of some length: a lone gap between leaves would show as a stray mark.
      if([0,2,4,6].some(k=>i>=k&&open.slice(i-k,i-k+8).length===8&&open.slice(i-k,i-k+8).every(Boolean)))parts.push([i,sin(PI*t),width*(1-t)**.87+1,sin(i*7+n*5)])
    }
    return {path,a,parts,hx:(x+u)/2,hy:(y+v)/2,reach:Math.hypot(u-x,v-y)*.13,px:0,py:0,qx:0,qy:0,stiff:6.4,damp:.24,lag:250}
  }).filter(b=>b.parts.length)
  function drawTwigs(lifted){
    // Layers: the sky that was behind, a dark body, then bark bristles and broken moonlight.
    const line=(x,y,u,v,w,color)=>{
      c.setTransform(1,0,0,1,0,0);c.lineCap='round';c.lineWidth=w*scale;c.strokeStyle=color
      c.beginPath();c.moveTo((x+740)*scale,y*scale);c.lineTo((u+740)*scale,v*scale);c.stroke()
    }
    for(let layer=0;layer<3;layer++){
      for(const [{path,a,parts,reach,px,py},load] of lifted){
        const lean=cos(a)*py-sin(a)*px,bow=reach*lean/(1+.3*Math.abs(lean)),nx=-sin(a)*bow,ny=cos(a)*bow
        for(const [i,arc,w,grain] of parts){
          const next=sin(PI*(i+2)/(path.length-1)),x=path[i][0]+nx*arc,y=path[i][1]+ny*arc,u=path[i+2][0]+nx*next,v=path[i+2][1]+ny*next
          if(layer===0){if(Math.abs(bow*arc)>.6)line(...path[i],...path[i+2],w*1.2+2,'#17376d');continue}
          if(layer===1){line(x,y,u,v,w*.95,'#080f26');continue}
          const b=atan(v-y,u-x),l=Math.hypot(u-x,v-y)*1.8,side=sin(atan(238-y,708-x)-b)<0?-w:w
          const bristle=(off,width,color)=>dab((x+u)/2-sin(b)*off,(y+v)/2+cos(b)*off,b,l,width,color,0,false)
          bristle(.13*side,w*.2,bark[i%5]);bristle(-.2*side,w*.15,bark[(i+3)%7])
          if(load>.4&&arc>.3&&grain>-.2)bristle(.34*side,w*.24*load,grain>.6?'#f8b645':grain>.2?'#bc7834':'#829571')
        }
      }
      if(layer)continue
      // One copy per frame: the old places, already drawn, are filled with the sky they hid.
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.drawImage(plate,0,0);c.globalCompositeOperation='source-over'
    }
  }
  // A tap bursts outwards; quick successive touches make a directed gust, stronger with speed.
  function blow(x,y){
    const now=performance.now(),last=gesture
    if(last&&now-last[2]<90)return
    gesture=[x,y,now]
    let dx=0,dy=0
    if(last&&now-last[2]<600){
      const d=Math.hypot(x-last[0],y-last[1]),push=Math.min(1,d/(now-last[2])/.9)
      if(d){dx=(x-last[0])/d*push;dy=(y-last[1])/d*push}
    }
    gusts=[...gusts,[x,y,now,dx,dy]]
  }
  // Pressure as the front goes by: abrupt arrival, long exhale. The springs do the rest.
  const pulse=(t,len)=>t<=0||t>=len?0:sin(PI*(t/len)**.6)
  function push(s,now,elapsed){
    let f=pulse(elapsed-(s.hx+240)*2-s.lag-90,900)*.7,fx=f,fy=f*-.3
    for(const [gx,gy,time,dx,dy] of gusts){
      const u=s.hx-gx,v=s.hy-gy,d=Math.hypot(u,v),speed=Math.hypot(dx,dy)
      const ahead=(u*dx+v*dy)/(d+30),reach=1-d/(960*(1+.6*ahead))
      if(reach<=0)continue
      f=pulse(now-time-d*(.95-.35*ahead)-s.lag,540)*Math.min(1,reach*1.6)
      const burst=1.25*(1-.75*speed)/(d+30)
      fx+=f*(u*burst+dx*1.5);fy+=f*(v*burst+dy*1.5)
    }
    const raw=Math.hypot(fx,fy),cap=raw>1?(2.2-1.2/raw)/raw:1
    return [fx*cap,fy*cap]
  }
  function animate() {
    if(document.hidden)return
    const now=performance.now(),elapsed=now-start
    if(elapsed>4300)start=now+range(4800,9700)
    gusts=gusts.filter(g=>now-g[2]<LIFE)
    if(reduced.matches){gusts=[];for(const s of [...bows,...bodies])s.px=s.py=s.qx=s.qy=0}
    if(!still){base();c.clearRect(-740,0,1740,1920);still=true}
    if(reduced.matches)return
    const lifted=[]
    for(const s of [...bows,...bodies]){
      const [fx,fy]=push(s,now,elapsed)
      for(let i=0,h=s.stiff*.025;i<5;i++){
        s.qx+=h*(fx-s.px-2*s.damp*s.qx);s.qy+=h*(fy-s.py-2*s.damp*s.qy)
        s.px+=h*s.qx;s.py+=h*s.qy
      }
      // Lean plus speed never crosses zero mid-swing: paint is opaque while it moves, absent at rest.
      const energy=Math.hypot(s.px,s.py,s.qx,s.qy)
      if(energy>.06)lifted.push([s,Math.min(1,energy*2.2)])
      else if(!fx&&!fy)s.px=s.py=s.qx=s.qy=0
    }
    still=!lifted.length
    const bent=lifted.filter(([s])=>s.path),strokes=lifted.filter(([s])=>!s.path)
    if(bent.length)drawTwigs(bent)
    // First every vacated place, in the leaf's own hue turned to shade; then the lifted paint.
    for(const [{x,y,a,l,w,shade},load] of strokes)dab(x,y,a,l*.96,w*load,shade,0,false)
    for(const [{x,y,a,l,w,col,k,px,py,qx,qy,grain,lever,shade,lit},load] of strokes){
      // Twigs slide along their limb and barely leave it; leaves swing free from the hinge.
      const along=k?(px*cos(a)+py*sin(a))*9*lever:0,travel=(k?4:19)*lever
      const lean=(k?.07:.6)*(cos(a)*(py-.55*qy)-sin(a)*(px-.55*qx))+(k?0:grain*.14*px)
      // The tail rides the tuft; the tip turns downwind and trails behind its own speed.
      const turn=lean/(1+.35*Math.abs(lean)),b=a+turn,bend=-w*turn*.8,W=w*(.7+.38*load)
      const u=x+px*travel+along*cos(a)+(cos(b)-cos(a))*l*.5,v=y+py*travel+along*sin(a)+(sin(b)-sin(a))*l*.5
      dab(u,v,b,l*(k?1.2:1.04+.06*load),W,col,bend)
      if(load<.45)continue
      // Impasto under raking moonlight: strokes across its rays catch it, strokes along them stay matt.
      const rake=sin(atan(238-v,708-u)-b),side=rake<0?-W:W,nx=-sin(b)*side,ny=cos(b)*side
      if(!k)dab(u-nx*.26,v-ny*.26,b,l*.72,w*.14,shade,bend*.8,false)
      dab(u+nx*.2,v+ny*.2,b,l*.62,w*(k?.5:.1+.18*load*Math.abs(rake)),lit[k?3:Math.min(3,Math.floor(rake*rake*load*4))],bend*.8,false)
    }
  }
  setInterval(animate,125)
  return blow
}
