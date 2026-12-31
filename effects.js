const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=window.matchMedia('(pointer: fine) and (hover: hover)').matches;
export function setupArtwork(){
 const box=document.querySelector('#artwork'), img=document.querySelector('#portrait'), canvas=document.querySelector('#veil');
 const ctx=canvas.getContext('2d');
 const source=document.createElement('canvas');
 const sc=source.getContext('2d',{willReadFrequently:true});
 const w=240,h=Math.round(w*332/479);
 canvas.width=source.width=w;canvas.height=source.height=h;
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 let pixels=null,frame=0,x=w/2,y=h/2,radius=0,target=0;
 function draw(){
  frame=0;
  radius+=(target-radius)*.16;
  if(Math.abs(target-radius)<.3)radius=target;
  ctx.clearRect(0,0,w,h);
  if(pixels&&radius>.3){
   const out=ctx.createImageData(w,h), a=out.data, p=pixels.data;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4;
    const dist=Math.hypot(i-x,j-y);
    const strength=Math.max(0,Math.min(1,(radius-dist)/22));
    if(strength>(bayer[(j%4)*4+i%4]+.5)/16){
     a[k]=p[k];a[k+1]=p[k+1];a[k+2]=p[k+2];a[k+3]=p[k+3];
    }
   }
   ctx.putImageData(out,0,0);
  }
  if(radius!==target)frame=requestAnimationFrame(draw);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 img.addEventListener('load',()=>{
  sc.clearRect(0,0,w,h);sc.drawImage(img,0,0,w,h);pixels=sc.getImageData(0,0,w,h);schedule();
 });
 if(fine&&!reduced){
  box.addEventListener('pointermove',e=>{
   const r=box.getBoundingClientRect();
   x=(e.clientX-r.left)/r.width*w;y=(e.clientY-r.top)/r.height*h;
   target=100;schedule();
  });
  box.addEventListener('pointerleave',()=>{target=0;schedule()});
 }
 return {setSource(src){if(src&&img.getAttribute('src')!==src){pixels=null;ctx.clearRect(0,0,w,h);img.src=src}}};
}
export function setupSplash(){
 const canvas=document.querySelector('#splash');
 if(!fine||reduced){canvas.hidden=true;return}
 const ctx=canvas.getContext('2d');
 let width=0,height=0,particles=[],frame=0,last=0,prev=null;
 function resize(){
  width=window.innerWidth;height=window.innerHeight;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function spawn(x,y,count,burst=false){
  for(let i=0;i<count;i++){
   const angle=Math.random()*Math.PI*2, speed=burst?1.1+Math.random()*2:.2+Math.random()*.8;
   particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,size:2+Math.random()*(burst?25:20),color:Math.random()<.5?'145,167,160':'135,155,114'});
  }
  if(particles.length>65)particles.splice(0,particles.length-65);
  if(!frame)frame=requestAnimationFrame(tick);
 }
 function tick(now){
  const dt=Math.min(2,(now-(last||now))/16.7)||1;last=now;
  ctx.clearRect(0,0,width,height);
  particles=particles.filter(p=>p.life>0);
  for(const p of particles){
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.life-=.042*dt;
   ctx.fillStyle='rgba('+p.color+','+Math.max(0,p.life)*.18+')';
   const size=p.size*Math.max(.1,p.life);
   ctx.fillRect(p.x-size/2,p.y-size/2,size,size);
  }
  if(particles.length)frame=requestAnimationFrame(tick);
  else{frame=0;last=0;ctx.clearRect(0,0,width,height)}
 }
 function protectedTarget(t){return t instanceof Element && !!t.closest('.card,.artwork,#name,.site-header,dialog,a,button,input')}
 function clear(){particles=[];prev=null;ctx.clearRect(0,0,width,height)}
 resize();window.addEventListener('resize',resize);
 window.addEventListener('pointerover',e=>{if(protectedTarget(e.target))clear()},{passive:true});
 window.addEventListener('blur',clear);
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  if(protectedTarget(e.target)){clear();return}
  if(!prev||Math.hypot(e.clientX-prev.x,e.clientY-prev.y)>9){
   spawn(e.clientX,e.clientY,8);prev={x:e.clientX,y:e.clientY};
  }
 },{passive:true});
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!protectedTarget(e.target))spawn(e.clientX,e.clientY,10,true)},{passive:true});
}
