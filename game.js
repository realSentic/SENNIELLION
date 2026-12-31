const questions=["Name a basketball player","Name a sauce or condiment brand","Name a TV show where the main character's name is in the title","Name something transparent (no liquids or gases)","Name something that is priceless"]
const tiers=["Plankton","Too Clever","Schooler","Rare","Deep Cut","One in a Krillion"], points=[10,15,30,60,85,100]
const isLove=raw=>['thara','haven','lathara','lathara haven penoliar'].includes(raw.trim().toLowerCase().replace(/\s+/g,' '))
if(typeof module!=='undefined') module.exports={questions,tiers,isLove}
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
 panel.removeAttribute('data-rank');panel.style.removeProperty('--aura');panel.hidden=false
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
   if(i===4)return isLove(raw)?complete(raw):retry("Hint: It's someone Sennie loves")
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
 if(tier>=0)celebrate(tier)
}

const delay=ms=>new Promise(r=>setTimeout(r,ms))
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
function particles(host,rank,final=false){
 const stage=document.createElement('div')
 stage.className='sparkles'
 stage.setAttribute('aria-hidden','true')
 host.append(stage)
 if(still)return
 const count=final?88:[10,13,18,25,36,56][rank]
 for(let j=0;j<count;j++){
   const item=document.createElement('span')
   item.textContent=['○','✧','◇','✦','✵','✦'][rank]
   const a=2*Math.PI*j/count,dist=(.34+Math.random()*.64)*(final?65:28)
   const unit=final?'vmax':'vmin'
   item.style.cssText='font-size:'+(11+Math.random()*(12+2*rank))+'px;left:'+(final?50:10+Math.random()*80)+'%;top:'+(final?50:55)+'%'
   stage.append(item)
   let x=Math.cos(a)*dist,y=Math.sin(a)*dist
   if(rank===0)y=-Math.random()*30-10
   if(rank===1){x=15*Math.sin(a);y=-25}
   if(rank===2){x=18*Math.sign(x);y=-Math.random()*16}
   const travel='translate('+x+unit+','+y+unit+')'
   item.animate([
    {opacity:0,transform:'scale(.1)'},
    {opacity:1,offset:.23},
    {opacity:0,transform:travel+' rotate('+(rank*67)+'deg) scale(1.3)'}
   ],{duration:final?2500+Math.random()*1700:1050+rank*210,delay:Math.random()*(final?1350:450),iterations:final?2:1,fill:'both',easing:'ease-out'})
 }
 if(!final)setTimeout(()=>stage.remove(),3200)
}
function celebrate(rank){
 panel.dataset.rank=rank
 panel.style.setProperty('--aura',['#8df1ff','#aaffb0','#56dfff','#bd9bff','#ff8ad9','#ffe46a'][rank])
 particles(panel,rank)
 if(rank===5){
   const sun=document.createElement('div')
   sun.className='radiance'
   panel.prepend(sun)
 }
}
async function reveal(correct){
 document.querySelector('#game').inert=true
 sea.stop()
 if(!correct){
   ending.textContent='do you seriously not know?'
   ending.classList.add('show')
   await delay(3200)
 }
 ending.classList.add('show','gold')
 ending.innerHTML='<div class="heaven"><div class="rays"></div><div class="aureole"></div><div class="wings"></div><div class="crown" aria-label="ONE IN A KRILLION."></div></div>'
 const scene=ending.querySelector('.heaven')
 const wings=scene.querySelector('.wings')
 const wing='<svg viewBox="0 0 200 160" aria-hidden="true"><path fill="#fffbe6" stroke="#fbd775" stroke-width="2" d="M198 140C148 47 86 95 5 4 Q4 48 56 78 Q34 73 22 64 Q32 102 85 108 L51 104 Q70 136 124 133 L95 138 Q130 160 198 140Z"/><path fill="#ffe6a3" d="M182 132 Q160 98 91 86 Q152 93 182 132 M173 135 Q150 115 100 112 Q148 121 173 135 M159 140 Q139 134 127 135Z"/></svg>'
 wings.innerHTML=wing+wing
 particles(scene,5,true)
 let n=0
 for(const line of ['ONE IN A','KRILLION.']){
   const row=document.createElement('div')
   row.setAttribute('aria-hidden','true')
   for(const letter of line){
     const glyph=document.createElement('span')
     glyph.textContent=letter===' '?'\u00a0':letter
     glyph.style.animationDelay=(.85+n++*.092)+'s'
     row.append(glyph)
   }
   scene.querySelector('.crown').append(row)
 }
 await delay(still?2500:5300)
 scene.classList.add('dissolve')
 await delay(still?0:850)
 ending.classList.add('stationery')
 ending.innerHTML='<article tabindex="-1"><div class="seal" aria-hidden="true">♥</div><div id="letter"></div></article><button class="again" onclick="location.reload()">Play again</button>'
 const paper=ending.querySelector('#letter')
 for(const paragraph of message.split(/\n\n/)){
   const p=document.createElement('p')
   p.textContent=paragraph
   paper.append(p)
 }
 ending.scrollTop=0
 ending.querySelector('article').focus({preventScroll:true})
}
}

