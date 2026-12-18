(() => {
const de = document.documentElement.lang === 'de'
const local = (en, german) => de ? german : en
const mint='#89fadd', navy='#041322', white='#eaf4ff', amber='#ffce79'
const art=new Image()
art.src='projects.png'
const flower=new Image()
flower.src='flower.png'

const clamp=x=>Math.max(0,Math.min(x,1))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const canvases=Array.from(document.querySelectorAll('.scene canvas'))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const toggle=document.querySelector('#story-motion')
let running=!motion.matches
let c
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(x,y,u,v,color,width=2){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function text(str,x,y,size=21,color=white,align='left'){
 c.font='500 '+size+'px monospace';c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)
}
function label(str){rect(0,451,768,61,'#041322ef');text(str,24,489,21,mint)}
function detect(t){
 c.drawImage(art,0,0,768,512,0,0,768,512)
 const scan=clamp(t/.65)*768
 const g=c.createLinearGradient(scan-95,0,scan,0)
 g.addColorStop(0,'#61ffe000');g.addColorStop(1,'#61ffe04a')
 rect(scan-95,0,95,450,g)
 line(scan,0,scan,450,mint,3)
 for(const [x,y,w,h,title] of [[48,225,52,114,'Person'],[164,250,27,59,''],[350,247,142,107,local('Car','Auto')],[602,235,44,88,'Person'],[698,240,39,83,'']]){
   const f=ease((scan-x)/65)*(1-ease((t-.85)/.15))
   c.globalAlpha=f;c.strokeStyle=mint;c.lineWidth=3;c.strokeRect(x,y,w,h)
   if(title){rect(x,y-33,90,33,navy);text(title,x+6,y-9,20,mint)}
 }
 c.globalAlpha=1
 label(t<.65?local('Detect objects','Objekte erkennen'):local('Compare predictions with labels','Vorhersagen mit Annotationen vergleichen'))
}
function home(t){
 c.drawImage(art,768,0,768,512,0,0,768,512)
 for(const [x,y] of [[152,164],[466,108],[317,337]]){
  const k=clamp(t*2.7)
  dot(x+(628-x)*k,y+(185-y)*k-38*Math.sin(k*Math.PI),6,mint)
 }
 c.globalAlpha=ease((t-.18)*8)*(1-ease((t-.88)*9))
 rect(35,52,292,330,'#f1f0e9')
 text(local('Receipt','Kassenbon'),60,100,26,navy)
 const items=[local('Bread','Brot'),local('Milk','Milch'),local('Apples','Äpfel'),local('Total','Summe')]
 items.forEach((s,i)=>{text(s,60,159+i*48,22,navy);text(['2,20','1,30','2,50','6,00'][i]+' €',302,159+i*48,22,navy,'right')})
 line(55,272,305,272,navy)
 const y=119+clamp((t-.28)*3)*212
 rect(43,y,276,4,'#179681')
 if(t>.62){rect(46,337,270,37,'#126453');text(local('Total verified','Summe geprüft'),61,363)}
 c.globalAlpha=1
 label(t<.3?local('Prepare image','Bild vorbereiten'):t<.65?local('Read items and prices','Positionen und Preise lesen'):local('Check total · review before saving','Summe prüfen · vor Speichern bestätigen'))
}
function pipeline(t){
 const phase=Math.floor(t*6), f=t*6-phase
 const stages=de?['Daten laden','Aufbereiten','Prüfen','Aufteilen','Trainieren','Auswerten']:['Download','Prepare','Check','Split','Train','Evaluate']
 const captions=de?['Datensatz laden','Text und Merkmale aufbereiten','Eingabedaten prüfen','Klassenanteile je Teilmenge erhalten','Random Forest trainieren und validieren','Testdaten · ROC AUC und Konfusionsmatrix']:['Download the dataset','Prepare text and other features','Check the input data','Preserve class proportions in each split','Train and validate a random forest','Test data · ROC AUC and confusion matrix']
 const colors=[mint,'#75aeef',amber]
 for(let y=10;y<450;y+=20)for(let x=10;x<768;x+=20)dot(x,y,1,'#1c3748')
 for(let j=0;j<6;j++){
   const x=34+j*119
   line(x,66,x+105,66,'#294354',4)
   if(j<=phase)line(x,66,x+105*(j===phase?f:1),66,mint,4)
   text(stages[j],x+52,103,de?16:18,j===phase?mint:white,'center')
 }
 // Three illustrative classes in each partition. Test data bypasses training.
 const groups=de?['Training','Validierung','Test']:['Train','Validation','Test']
 for(let g=0;g<3;g++){
   const y=151+g*92
   text(groups[g],45,y+47,18,'#b3cfdd')
   for(let j=0;j<9;j++){
     const x=45+j*16
     const a=phase===0?ease(f*2-g*.4):1
     const shifted=phase<3?0:phase===3?ease(f):1
     c.globalAlpha=a
     rect(x,y-7*g*(1-shifted),12,23,phase===0?'#698295':colors[Math.floor(j/3)])
     if(phase===2&&Math.floor(f*9)===j)rect(x,y,12,23,white)
   }
 }
 c.globalAlpha=1
 const path=(x,y,u,v,stage)=>{
   line(x,y,u,v,'#42657c')
   if(phase===stage)dot(x+(u-x)*f,y+(v-y)*f,5,mint)
 }
 path(196,163,324,163,4)
 path(196,255,324,255,4)
 path(196,347,637,347,5)
 path(637,347,637,287,5)
 path(443,216,568,216,5)
 for(let a=0;a<3;a++){
   const x=384,y=135+58*a
   const color=phase===4&&f*3>a?white:mint
   for(const side of [-1,1]){
     line(x,y,x+30*side,y+19,color)
     for(const d of [-1,1]){
       line(x+30*side,y+19,x+30*side+d*14,y+38,color)
       dot(x+30*side+d*14,y+38,4,color)
     }
     dot(x+30*side,y+19,5,color)
   }
   dot(x,y,6,color)
 }
 text('Random forest',384,317,17,white,'center')
 // Schematic matrix only. No model scores are presented as measured results.
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   c.globalAlpha=(i===j?.96:.22)*(phase===5?ease(f*2-i*.23):.46)
   rect(576+i*42,154+j*42,38,38,colors[j])
 }
 c.globalAlpha=1
 text(local('Example','Beispiel'),637,139,17,white,'center')
 text('Hydra    /    MLflow    /    scikit-learn',384,422,19,'#a4c3db','center')
 label(captions[phase])
}
// Each coordinate samples a square of the intact flower, in canvas units.
const patches=[[393,104],[424,144],[452,176],[419,211],[389,245],[351,296],[335,111],[318,151],[294,188],[320,219],[346,261],[311,318]]
const layers=[[552,6],[620,4],[682,3],[735,1]].map(([x,n])=>
 Array.from({length:n},(_,i)=>[x,234+(i-(n-1)/2)*53]))
function classify(t){
 // One fixed frame. All moving samples come from its original pixel coordinates.
 c.drawImage(flower,0,0,768,512)
 const still=!running && motion.matches
 const phase=t*3
 for(let k=1;k<layers.length;k++){
   const progress=(phase+1-(k-1)/3)%1
   for(const [x,y] of layers[k-1])for(const [u,v] of layers[k]){
     line(x,y,u,v,'#37657a',1.5)
     if(!still && progress<1/3){
       const f=progress*3
       dot(x+(u-x)*f,y+(v-y)*f,2.7,mint)
     }
   }
 }
 layers.forEach(nodes=>nodes.forEach(([x,y])=>{
   dot(x,y,10,'#143547')
   dot(x,y,5,mint)
 }))
 text(local('Input','Eingabe'),552,69,19,mint,'center')
 text(local('Class scores','Klassenwerte'),635,430,19,amber,'center')
 if(still)return
 // Stagger the tiles across the loop boundary so the stream never stops.
 for(const [i,[x,y]] of patches.entries()){
   const f=((phase+1-i/patches.length)%1)/.48
   if(f>=1)continue
   const [u,v]=layers[0][i%6]
   const q=ease(f),size=22-14*q
   const cx=x+(u-x)*q,cy=y+(v-y)*q-22*Math.sin(Math.PI*f)
   c.globalAlpha=ease(f*9)*(1-ease((f-.52)/.48))
   rect(x-11,y-11,22,22,'#061b2de8')
   c.globalAlpha=Math.min(1,f*12,(1-f)*10)
   c.drawImage(flower,(x-11)*2,(y-11)*2,44,44,cx-size/2,cy-size/2,size,size)
   c.strokeStyle='#9ffbea';c.lineWidth=1.3
   c.strokeRect(cx-size/2,cy-size/2,size,size)
   if(f>.84)dot(u,v,12,'#8bffde88')
 }
 c.globalAlpha=1
}
const draw=[detect,home,pipeline,classify]
const active=new Set()
const elapsed=[0,0,0,0]
let last=0,id
function paint(i,t){
 c=canvases[i].getContext('2d')
 c.globalAlpha=1;rect(0,0,768,512,navy);draw[i](t)
}
function tick(now){
 if(now-last>=40){
   for(const i of active){
     elapsed[i]+=last?Math.min(now-last,100):0
     paint(i,(elapsed[i]/[6800,8600,13200,10800][i])%1)
   }
   last=now
 }
 id=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(id);last=0
 toggle.textContent=running?local('Pause illustrations','Illustrationen pausieren'):local('Play illustrations','Illustrationen starten')
 if(running&&active.size&&!document.hidden)id=requestAnimationFrame(tick)
}
Promise.all([art.decode(),flower.decode()]).then(()=>{
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     const i=canvases.indexOf(entry.target)
     if(entry.isIntersecting)active.add(i);else active.delete(i)
   }
   sync()
 })
 canvases.forEach((canvas,i)=>{paint(i,[.72,.68,.4,0][i]);observer.observe(canvas)})
 toggle.onclick=()=>{running=!running;sync()}
 motion.onchange=()=>{running=!motion.matches;sync()}
 document.addEventListener('visibilitychange',sync)
 sync()
})
})()
