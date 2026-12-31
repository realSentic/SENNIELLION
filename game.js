const questions=["Name a basketball player","Name a sauce or condiment brand","Name a TV show where the main character's name is in the title","Name something transparent (no liquids or gases)","Name something that is priceless"]
const tiers=["Plankton","Too Clever","Schooler","Rare","Deep Cut","One in a Senniellion"], points=[10,15,30,60,85,100]
if(typeof module!=='undefined') module.exports={questions,tiers}
else{
const panel=document.querySelector('#panel'), ending=document.querySelector('#ending')
const font={
 S:['01111','11000','11000','01110','00011','00011','11110'],
 E:['11111','11000','11000','11110','11000','11000','11111'],
 N:['110011','111011','111011','111111','110111','110111','110011'],
 I:['111','010','010','010','010','010','111'],
 L:['11000','11000','11000','11000','11000','11000','11111'],
 O:['011110','110011','110011','110011','110011','110011','011110']
}
let pixels='',offset=0
for(const char of 'SENNIELLION'){
 font[char].forEach((row,y)=>[...row].forEach((p,x)=>{
   if(p==='1') pixels+='M'+(x+offset)+' '+y+'h1v1h-1Z'
 }))
 offset+=font[char][0].length+1
}
const logo=document.querySelector('#logo')
logo.setAttribute('viewBox','-3 -2 '+(offset+5)+' 13')
logo.innerHTML='<defs><path id="type" d="'+pixels+'"/><linearGradient id="ink" x2="0" y2="1"><stop offset="70%" stop-color="#fffceb"/><stop offset="70%" stop-color="#affff3"/></linearGradient></defs><use href="#type" y="1.6" stroke="#021d47" stroke-width="1.7"/><use href="#type" stroke="#021d47" stroke-width="1.7"/><use href="#type" y="1" fill="#1599b7"/><use href="#type" fill="url(#ink)"/>'
document.querySelector('#play').onclick=async()=>{
 if(location.protocol==='file:'){
   panel.className='box'
   panel.innerHTML='<small>AI SCORING</small><p>Run Play.cmd in the SENNIELLION folder to start the game. Enter your Gemini key in the launcher.</p><a href="http://127.0.0.1:4832/" style="color:var(--mint)">Already running? Open game →</a>'
   return
 }
 panel.style.visibility='hidden'
 document.body.classList.add('playing')
 await sea.dive(0,true)
 panel.style.visibility=''
 start()
}
document.querySelector('#help').onclick=()=>document.querySelector('#rules').showModal()
document.querySelector('aside').innerHTML=tiers.map((t,i)=>'<div><b>'+points[i]+' pts</b>'+t+'</div>').join('')
let i=0,total=0
async function grade(round,raw){
 const response=await fetch('/api/judge',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({i:round,a:raw}),signal:AbortSignal.timeout(16000)
 })
 if(!response.ok)throw Error('AI unavailable')
 const result=await response.json()
 if(!Number.isInteger(result.tier)||result.tier< -1||result.tier>=tiers.length)throw Error('Missing verdict')
 return result
}
function start(){
 panel.hidden=false
 panel.className='box'
 panel.innerHTML='<nav><small>ROUND '+(i+1)+' / 5</small><small>'+total+' PTS</small><small id="clock">25s</small></nav><hr><h2>'+questions[i]+'</h2><form><input maxlength="90" autocomplete="off" aria-label="Answer" placeholder="Your answer…"><button aria-label="Submit">→</button></form><p id="hint" role="status"></p>'
 const form=panel.querySelector('form'),input=form.elements[0],hint=document.querySelector('#hint')
 input.setAttribute('autocorrect','off')
 input.spellcheck=false
 input.focus({preventScroll:true})
 let deadline=performance.now()+25000,state='playing',pausedTime=0
 const timer=setInterval(()=>{
   if(state!=='playing')return
   const left=Math.max(0,deadline-performance.now())
   panel.querySelector('hr').style.transform='scaleX('+left/25000+')'
   document.querySelector('#clock').textContent=Math.ceil(left/1000)+'s'
   if(left<6000)panel.querySelector('hr').style.background='#ff9984'
   if(!left)complete('')
 },80)
 function complete(raw,result){
   state='done'
   clearInterval(timer)
   input.blur()
   if(i===4)return reveal(!!raw)
   return finish(raw,result)
 }
 function retry(text){
   input.readOnly=false
   form.elements[1].disabled=false
   hint.textContent=text
   hint.className='retry'
   input.focus({preventScroll:true})
   input.select()
 }
 input.oninput=()=>{if(state==='playing'){hint.textContent='';hint.className=''}}
 form.onsubmit=async e=>{
   e.preventDefault()
   if(state!=='playing'&&state!=='paused')return
   const left=state==='paused'?pausedTime:deadline-performance.now()
   if(left<=0)return complete('')
   const raw=input.value.trim()
   if(!raw)return
   if(i===4)return raw.toLowerCase()==='me'?complete(raw):retry('Keep guessing…')
   state='checking'
   input.readOnly=true
   form.elements[1].disabled=true
   hint.className=''
   hint.textContent='Checking answer…'
   let result
   try{
     result=await grade(i,raw)
   }catch{
     state='paused'
     pausedTime=left
     retry('AI unavailable. Clock paused. Submit again to retry.')
     return
   }
   if(result.tier===-1){
     deadline=performance.now()+left
     state='playing'
     return retry('That doesn’t fit the question. Try again!')
   }
   complete(raw,result)
 }
}
async function finish(raw,{tier=-1,answer=raw,corrected=false}={}){
 total+=points[tier]||0
 panel.style.visibility='hidden'
 await sea.dive(total*10)
 panel.style.visibility=''
 panel.style.minHeight=''
 panel.className=''
 void panel.offsetWidth
 panel.className='box'
 panel.innerHTML='<small>ROUND '+(++i)+' / 5 · '+total+' PTS</small><h2></h2><p class="result"></p><button class="go">Next round ↓</button>'
 panel.querySelector('.go').onclick=start
 panel.querySelector('.go').focus({preventScroll:true})
 const title=panel.querySelector('h2')
 title.textContent=answer||'Time’s up!'
 if(corrected){
   const notice=document.createElement('div')
   notice.className='correction'
   notice.textContent='Autocorrected from “'+raw+'”'
   title.after(notice)
 }
 panel.querySelector('.result').textContent=(tiers[tier]||'No answer')+' · +'+(points[tier]||0)+' pts'
}
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function reveal(correct){
 document.querySelector('#game').inert=true;sea.stop()
 if(!correct){
 ending.textContent='do you seriously not know?'
 ending.classList.add('show')
 await delay(3200)
 }
 ending.innerHTML=''
 ending.classList.add('pink','show')
 await delay(1200)
 ending.innerHTML='<strong>YOU.</strong>'
 await delay(2600)
 ending.classList.remove('pink')
 await delay(800)
 album()
}
function album(){
 ending.classList.add('pink')
 ending.innerHTML='<article><small>ONE IN A SENNIELLION</small><figure><div id="slide"></div></figure><nav><button aria-label="Previous photo">←</button><span></span><button aria-label="Next photo">→</button></nav><div id="letter"></div><button onclick="location.reload()">Play again</button></article>'
 const slide=document.querySelector('#slide'),count=photos.length||3
 let n=0,loop,x
 function show(d){
 n=(n+d+count)%count
 slide.textContent=['♥','☾','∞'][n%3]
 slide.style.background=['#ffe1dd','#e4e1ff','#ffefc9'][n%3]
 if(photos.length){const pic=new Image();pic.alt='Memory '+(n+1);pic.src=photos[n];slide.replaceChildren(pic)}
 ending.querySelector('span').textContent=(n+1)+' / '+count
 clearInterval(loop)
 if(count>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)loop=setInterval(()=>show(1),5000)
 }
 ending.querySelectorAll('nav button').forEach((b,j)=>b.onclick=()=>show(j?1:-1))
 slide.ontouchstart=e=>x=e.touches[0].clientX
 slide.ontouchend=e=>{let d=x-e.changedTouches[0].clientX;if(Math.abs(d)>40)show(Math.sign(d))}
 document.querySelector('#letter').textContent=message
 show(0)
}
}

