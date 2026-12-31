// The reef, sunbeams, and wildlife are drawn at a low resolution for the pixel-art look.
const sea = (() => {
 const canvas=document.getElementById('ocean'), c=canvas.getContext('2d',{alpha:false})
 const reef=document.createElement('canvas'), r=reef.getContext('2d')
 let w,h,seed,frame,depth=0,scroll=0,speed=0,run=true
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const rect=(ctx,x,y,a,b,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
 const dot=(x,y,a,b,col)=>rect(c,x,y,a,b,col)
 const rock=(x,y,a,b,col)=>rect(r,x,y,a,b,col)
 const mix=(a,b,f)=>'rgb('+a.map((n,i)=>Math.round(n+(b[i]-n)*f)).join(',')+')'
 function plant(x,y,size,kind){
   const colors=[['#0c8294','#25c89f','#72e2ab'],['#c44779','#ff776a','#ffb97d'],['#5346a1','#a96ad7','#fda1ea']][kind]
   if(kind===0){
     for(let j=-2;j<3;j++){
       const len=size*(.56+rand()*.6)
       for(let i=0;i<len;i++){
         let u=x+j*(2+i*.17)+2*Math.sin(i*.3+j)
         rock(u,y-i,3,1,colors[0]);rock(u,y-i,1,1,colors[1])
         if(i%5===1)rock(u+(i%2?2:-2),y-i-1,3,2,colors[1])
       }
     }
   }else{
     function twig(x,y,n,dir,k){
       for(let i=0;i<n;i++){
         if(i%3===0)x+=dir
         rock(x-1,y-i,3,1,colors[0]);rock(x-1,y-i,2,1,colors[1])
         if(k&&i===Math.floor(n*.45)){
           for(let d of [-1,1]){
             rock(x+Math.min(d*5,0),y-i,6,2,colors[1])
             twig(x+d*5,y-i,n*(.45+rand()*.28),d,k-1)
           }
         }
       }
       rock(x-1,y-n,3,2,colors[2])
     }
     twig(x,y,size,0,2)
   }
 }
 function resize(){
   h=Math.round(Math.max(270,Math.min(420,innerHeight/2.6)))
   w=Math.round(h*innerWidth/innerHeight)
   canvas.width=reef.width=w;canvas.height=h;reef.height=h*9
   seed=135
   for(let side of [1,-1]){
     r.save()
     if(side<0){r.translate(w,0);r.scale(-1,1)}
     for(let layer=0;layer<3;layer++){
       const col=['#086099','#083766','#041d42'][layer], rim=['#0c79a3','#105881','#0a3961'][layer]
       let v=0,prev=0
       for(let y=0;y<reef.height;y+=3){
         let t=y/h
         v=v*.79+(rand()-.5)*7
         let swell= Math.sin(t*7+side*.6+layer)*.037+Math.sin(t*20+layer)*.022
         const edge=t<.95?(t-.77)*.64:.01+.1*Math.cos((t-.95)*6+Math.sin((t-.95)*3))
         let len=Math.min(w*.32,(.17-.057*layer+swell+edge)*w+v)
         if(t<.94&&w<300)len-=14
         if(len>prev+3&&len>2&&layer&&rand()<.8)plant(len-5,y,9+rand()*18,rand()<.55?0:side===1?1:2)
         rock(0,y,Math.max(0,len),4,col)
         if(len>prev)rock(Math.max(0,prev),y,Math.max(0,len-Math.max(prev,0)),2,rim)
         if(rand()<.45&&len>12)rock(len-13,y,rand()*9,2,rim)
         prev=len
       }
     }
     r.restore()
   }
   // Closest outcrops frame the bottom of the entry screen.
   for(let s of [1,-1]){
     r.save()
     if(s<0){r.translate(w,0);r.scale(-1,1)}
     let reach=w*.44
     for(let x=0;x<reach;x+=5){
       let y=h*(.84+.18*x/reach)+Math.sin(x*.11)*3+rand()*3
       if(rand()<.3)plant(x,y+3,12+rand()*20,rand()<.55?0:s>0?1:2)
       rock(x,y,6,h*.27,'#041b39');rock(x,y,6,2,'#0c4860')
     }
     r.restore()
   }
   if(still)paint(0)
 }
 function fish(x,y,d,color,z){
   for(let [a,b,l,k] of [[-3,-1,6,3],[2,0,2,1],[-5,0,2,1],[-6,-1,1,3],[-2,-2,3,1]]){
     dot(x+z*(d>0?a:-a-l),y+b*z,z*l,z*k,color)
   }
 }
 function jelly(x,y,t){
   for(let j=-2;j<=2;j++)
     for(let k=0;k<10+2*Math.cos(j*2);k++)dot(x+j*3+Math.sin(k*.5+t)*1.4,y+k,1,1,'#f4b6ff99')
   dot(x-8,y-3,17,4,'#aa79ef');dot(x-7,y-6,15,4,'#d697f7')
   dot(x-5,y-8,11,4,'#efbcff');dot(x-3,y-9,7,2,'#ffe5ff')
   for(let i=-7;i<=7;i+=4)dot(x+i,y,2,2,'#ffe5ff')
 }
 function paint(ms){
   let t=still?0:ms/1000, f=Math.min(1,depth/1500),g=Math.min(1,depth/3800)
   let bg=c.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,mix([45,226,223],[9,40,87],f))
   bg.addColorStop(.38,mix([9,149,195],[7,18,57],f))
   bg.addColorStop(1,mix([5,53,117],[4,6,32],Math.sqrt(g)))
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   seed=751
   c.globalAlpha=(1-f)*.77
   for(let i=0;i<19;i++){
     let x=w*rand()*1.25+Math.sin(t*.5+i)*6,a=rand()*w*.12
     let beam=c.createLinearGradient(0,0,0,h*.87)
     beam.addColorStop(0,'#c9fff927');beam.addColorStop(1,'#adffff00')
     c.fillStyle=beam;c.beginPath();c.moveTo(x,0);c.lineTo(x+a,0);c.lineTo(x+a-h*.29,h);c.lineTo(x-h*.42,h);c.fill()
   }
   if(scroll<.15){
     for(let x=0;x<w;x+=2){
       let y=5+Math.sin(x*.19+t)*1.3+Math.cos(x*.05-t)*2-scroll*h
       dot(x,0,2,Math.max(0,y+3),'#68f3e6');dot(x,0,2,Math.max(0,y),'#c6fff4')
     }
     for(let i=0;i<100;i++)dot(rand()*w+4*Math.sin(t+i),rand()**3*19+1-scroll*h,rand()*16,1,'#d9fff59a')
   }
   c.globalAlpha=1-.65*g
   let off=Math.round(h*scroll)
   c.drawImage(reef,0,off,w,h,0,0,w,h)
   c.globalAlpha=1
   if(g>0)dot(0,0,w,h,'rgba(0,2,30,'+g*.48+')')
   seed=313
   for(let j=0;j<4;j++){
     let d=j%2?1:-1
     let x=((j%2?.83:.17)*w+Math.sin(t*.16+j*3)*w*.1)
     let y=(h*(.37+j*.19-scroll*.66)+h*5)%h
     for(let i=0;i<6;i++){
       fish(x+rand()*40-20,y+rand()*24-12+Math.sin(t+i),d,depth>650?'#48d9e09a':'#07375e90',.65+rand()*.75)
     }
   }
   if(depth>130){
     for(let j=0;j<3;j++)jelly(w*[.13,.85,.74][j]+4*Math.sin(t+j),(h*(j*.32+.65-scroll*.8)+h*10+5*Math.sin(t+j))%h,t)
   }
   seed=28
   for(let i=0;i<145;i++){
     let x=rand()*w+Math.sin(t*.55+i)*3,y=((rand()-scroll*(.6+rand()))*h-t*(1+rand()*6))%h
     if(y<0)y+=h
     if(i%9===0){
       let a=2+Math.floor(rand()*3)
       dot(x,y,a,1,'#e3ffff9a');dot(x-1,y+1,1,a,'#e3ffff99');dot(x+a,y+1,1,a,'#b1ffff70');dot(x,y+a+1,a,1,'#b1ffff70')
     }else dot(x,y,1,1+speed*5,i%2?'#e7ffff9c':'#7de6ff77')
   }
 }
 let last=-100
 function loop(ms){
   if(!run)return
   if(ms-last>=32){paint(ms);last=ms}
   frame=requestAnimationFrame(loop)
 }
 function dive(m,first=false){
   let from=depth,s0=scroll,travel=first?.22:m===depth?0:.25+(m-depth)/700
   const duration=still||!travel?0:first?1200:1350+Math.min(700,m-depth)
   document.body.classList.toggle('diving',!!duration)
   return new Promise(done=>{
     let start=performance.now()
     function update(now){
       let u=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
       let e=.5-.5*Math.cos(u*Math.PI)
       depth=from+e*(m-from);scroll=s0+e*travel;speed=Math.sin(Math.PI*u)
       document.querySelector('#meters').textContent=Math.round(depth).toLocaleString('en-US')
       document.querySelector('#score').textContent=Math.round(depth/10)
       document.querySelector('#zone').textContent=depth>=4000?'Abyss':depth>=1000?'Midnight':depth>=200?'Twilight':depth||first?'Sunlight':'Surface'
       document.querySelector('#mark').style.top=(depth/40)+'%'
       if(u<1)requestAnimationFrame(update)
       else{document.body.classList.remove('diving');if(still)paint(0);done()}
     }
     update(start)
   })
 }
 resize();window.addEventListener('resize',resize)
 if(!still)loop(0)
 return {dive,stop(){run=false;cancelAnimationFrame(frame)}}
})()
