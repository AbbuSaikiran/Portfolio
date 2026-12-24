'use strict';
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement, hero=$('.hero'), scene=$('.scene'), canvas=$('#knot');
const ctx=canvas.getContext('2d');
const animation=$('#motion'), menu=$('#menu'), nav=$('nav'), dialog=$('#demo');
const prefers=matchMedia('(prefers-reduced-motion: reduce)');
let running,clock=0, prev=0, lastDraw=-100, inHero=true, inKnot=false, request=0;
let mx=0,my=0,tx=0,ty=0,yaw=0,pitch=0;
const roles=['AI Developer','Python Developer','Data Analyst','Web Developer'];
function showRole(time) {
 const role=$('#role'), text=roles[Math.floor(time/4600)%roles.length];
 if(role.textContent!==text){
  role.textContent=text;
  if(running) role.animate([{transform:'translateY(7px)',opacity:.55},{transform:'translateY(0)',opacity:1}],{duration:320,easing:'ease-out'});
 }
}
function draw(){
 const ratio=Math.min(2,devicePixelRatio||1);
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const wi=Math.round(w*ratio),hi=Math.round(h*ratio);
 if(!w||!h||!ctx)return;
 if(canvas.width!==wi||canvas.height!==hi){canvas.width=wi;canvas.height=hi}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 drawOrbit(ctx,w,h,clock/1000,pitch,yaw);
}
function run(ts){
 request=0;
 if(!running||document.hidden||dialog.open||(!inHero&&!inKnot))return;
 clock+=prev?Math.min(60,ts-prev):0;prev=ts;
 if(inHero){
  showRole(clock);
  if(Math.abs(tx-mx)+Math.abs(ty-my)>.001){
   mx+=(tx-mx)*.08;my+=(ty-my)*.08;
   scene.style.setProperty('--x',mx);scene.style.setProperty('--y',my);
  }
 }
 if(inKnot&&ts-lastDraw>32){draw();lastDraw=ts}
 start();
}
function start(){if(!request&&running)request=requestAnimationFrame(run)}
function setMotion(on){
 running=on;root.classList.toggle('still',!on);root.classList.toggle('animate',on);
 animation.title=(on?'Pause':'Play')+' animations';animation.setAttribute('aria-label',animation.title);
 animation.querySelector('path').setAttribute('d',on?'M8.5 6v12m7-12v12':'M7 5l11 7-11 7z');
 if(!on){showRole(0);clock=0;prev=0;scene.removeAttribute('style');yaw=pitch=mx=my=0;draw()}
 else start();
}
setMotion(!prefers.matches);
animation.addEventListener('click',()=>setMotion(!running));
prefers.addEventListener('change',()=>setMotion(!prefers.matches));
document.addEventListener('visibilitychange',start);
const visibility=new IntersectionObserver(rows=>{for(const r of rows){if(r.target===hero)inHero=r.isIntersecting;else inKnot=r.isIntersecting}start()});
visibility.observe(hero);visibility.observe(canvas);
new ResizeObserver(draw).observe(canvas);
hero.addEventListener('pointermove',e=>{if(!running||e.pointerType==='touch')return;
 const r=hero.getBoundingClientRect();tx=(e.clientX/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2;
});
hero.addEventListener('pointerleave',()=>{tx=ty=0});
canvas.addEventListener('pointermove',e=>{if(!running||e.pointerType==='touch')return;yaw=e.offsetX/canvas.clientWidth-.5;pitch=e.offsetY/canvas.clientHeight-.5});
canvas.addEventListener('pointerleave',()=>{yaw=pitch=0});
for(let i=0;i<43;i++){
 const p=document.createElement('i'), r=i%9===0?4:1+Math.random()*1.8;
 p.style.cssText='left:'+Math.random()*100+'%;top:'+(3+Math.random()*90)+'%;width:'+r+'px;height:'+r+'px;animation-delay:-'+Math.random()*8+'s;opacity:'+(Math.random()*.6+.32);
 $('.dust').appendChild(p);
}
for(const card of all('.project')){
 const cover=card.querySelector('.cover');
 card.addEventListener('pointermove',e=>{
  if(!running||e.pointerType==='touch')return;
  const box=card.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
  cover.style.cssText='--pitch:'+(0.5-y)*12+'deg;--turn:'+(x-.5)*14+'deg;--lx:'+x*100+'%;--ly:'+y*155+'%';
 });
 card.addEventListener('pointerleave',()=>cover.removeAttribute('style'));
}
function menuState(open){
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.addEventListener('click',()=>{const open=!nav.classList.contains('open');menuState(open);if(open)nav.querySelector('a').focus()});
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuState(false);menu.focus()}});
const links=all('nav a');
function markSection(){
 const best=links.filter(link=>$(link.hash).getBoundingClientRect().top<=innerHeight*.38).pop()||links[0];
 if(!best.hasAttribute('aria-current')){
  links.forEach(a=>a.removeAttribute('aria-current'));best.setAttribute('aria-current','page');
 }
}
addEventListener('scroll',markSection,{passive:true});addEventListener('resize',markSection);markSection();
const timeFormat=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true});
function updateTime(){$('#clock').textContent=timeFormat.format(new Date()).toUpperCase()+' IST'}
updateTime();setInterval(updateTime,15000);
const email=$('#mailLink').textContent.trim();
let toastTimer;
function notify(text){
 const toast=$('#toast');toast.textContent=text;toast.classList.add('on');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toast.classList.remove('on'),2800);
}
async function copyMail(button){
 let success=false;
 try{await navigator.clipboard.writeText(email);success=true}
 catch{
  const field=document.createElement('textarea');field.value=email;field.style='position:fixed;top:0;opacity:0';
  document.body.append(field);field.select();
  try{success=document.execCommand('copy')}catch{}
  field.remove();button.focus({preventScroll:true});
 }
 if(!success){window.prompt('Copy my email address',email);return}
 button.querySelector('use').setAttribute('href','#check');button.querySelector('span').textContent='Copied!';
 notify('Email copied to clipboard');clearTimeout(button.restore);
 button.restore=setTimeout(()=>{button.querySelector('use').setAttribute('href','#copy');button.querySelector('span').textContent='Copy email'},2400);
}
all('.copy').forEach(b=>b.addEventListener('click',()=>copyMail(b)));
all('details').forEach(detail=>detail.addEventListener('toggle',()=>{if(detail.open)all('details').filter(d=>d!==detail).forEach(d=>d.open=false)}));
/* Standalone demonstrations. All data and actions below are illustrative. */
const demos={
 sybrai:{
  title:'SYBRAI',tag:'AI security · In development',
  description:'I’m building SYBRAI to help teams review security events. This prototype shows how an alert can explain what happened and suggest a next step. All events here are simulated.',
  question:'Choose a sample alert',options:['Account access','Device health','Sign-in'],
  results:[
   ['High priority · Repeated access failures','An account had 12 unsuccessful sign-ins in five minutes. Check whether the account owner recognizes this activity and review active sessions.','Source · Identity log'],
   ['Medium priority · Updates overdue','A laptop last reported a successful update 21 days ago. Confirm the device is online and schedule the missing updates.','Source · Device inventory'],
   ['Review · New browser','A team member signed in from a new browser and completed two-step verification. Check with them before marking this event as expected.','Source · Sign-in history']
  ]
 },
 voice:{
  title:'Voice assistant',tag:'Python · Personal project',
  description:'My desktop assistant uses Python to interpret common requests. This browser simulation previews the action for each command. It never accesses your microphone or controls your device.',
  question:'Try a sample command',options:['Open calculator','Find a video','Draft message'],
  results:[
   ['“Open the calculator”','The assistant recognizes a request to launch a desktop app and selects Calculator.','Action preview · Open Calculator'],
   ['“Find a Python tutorial on YouTube”','The assistant separates the search term from the name of the video platform.','Search preview · Python tutorial'],
   ['“Tell Priya I’ll arrive at five”','The assistant prepares “I’ll arrive at five” for Priya and asks for confirmation before sending.','Draft preview · Awaiting confirmation']
  ]
 },
 sales:{
  title:'Sales dashboard',tag:'Data visualization · Sample report',
  description:'This interactive example shows how I turn sales records into a report. Choose a region to compare revenue and spot the strongest month. The figures are fictional.',
  question:'Monthly revenue in thousands of rupees',options:['All regions','North','South'],
  series:[[37,53,45,68,59,78],[49,36,56,65,82,73]]
 }
};
const ids=Object.keys(demos);
function resultFor(demo,i){
 const result=$('#result');
 if(demo.results){
  const [title,detail,extra]=demo.results[i];result.innerHTML='<strong>'+title+'</strong><p>'+detail+'</p><small>'+extra+'</small>';return;
 }
 const [n,s]=demo.series, data=i?demo.series[i-1]:n.map((v,j)=>v+s[j]);
 const sum=data.reduce((a,b)=>a+b,0)*1000,months=['Jan','Feb','Mar','Apr','May','Jun'];
 const peak=months[data.indexOf(Math.max(...data))];
 result.innerHTML='<strong>₹'+sum.toLocaleString('en-IN')+' total</strong><p>Best month · '+peak+'</p><div class="bars">'+data.map((v,k)=>'<div class="bar-unit"><span>'+v+'</span><i style="--h:'+(v/160*6.2)+'rem"></i>'+months[k]+'</div>').join('')+'</div>';
}
function loadDemo(id){
 const d=demos[id];dialog.dataset.theme=id;
 $('#demo-name').textContent=d.title;$('#demo-cat').textContent=d.tag;$('#summary').textContent=d.description;
 $('#example').innerHTML='<h3>'+d.question+'</h3><div class="tabs" role="group" aria-label="'+d.question+'"></div><div aria-live="polite" id="result"></div>';
 d.options.forEach((option,i)=>{
  const btn=document.createElement('button');btn.textContent=option;btn.setAttribute('aria-pressed',String(i===0));
  btn.addEventListener('click',()=>{all('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));resultFor(d,i)});
  $('.tabs').appendChild(btn);
 });
 resultFor(d,0);dialog.scrollTop=0;
}
all('[data-id]').forEach(b=>b.addEventListener('click',()=>{loadDemo(b.dataset.id);dialog.showModal()}));
$('#next').addEventListener('click',()=>{loadDemo(ids[(ids.indexOf(dialog.dataset.theme)+1)%ids.length]);$('#close').focus()});
$('#close').addEventListener('click',()=>dialog.close());
$('#discuss').addEventListener('click',()=>{dialog.close();location.hash='contact';$('#contact').scrollIntoView();$('#mailLink').focus({preventScroll:true})});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',start);
