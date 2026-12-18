'use strict';
const $ = s => document.querySelector(s);
const screenEl = $('#screen');
const names = ['@jennifer','@friend'];
const modes = ['Co-Booth','Word Grid'];
const styles = ['Film Flicker','Beat Pop','Editorial Drift'];
const colors = ['#ffb8d2','#b1eee9','#e6f89a','#f4f1ea'];
const samples = ['0.jpg','1.jpg','2.jpg','3.jpg'];
const avatars = [0,3];
const cache = new Map();
const key = 'jq-cocreate-1';
const fresh = (solo=false) => ({
  view:0, mode:0, mood:0, motion:1, phase:'create', channel:'', reaction:['',''],
  photos:solo ? [0,2,1,3] : [0,null,1,null], words:['AFTER HOURS',solo?'CITY LIGHTS':''],
  slot:0, story:false, returned:false, posted:false
});
let social=fresh(), single=fresh(true), solo=false;
try {social=JSON.parse(localStorage.getItem(key)) || social} catch {}
let s=social;
let toastTimer;
function notify(message){
  $('output').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('output').textContent='',1800);
}
function save(){
  if(solo)return;
  try{localStorage.setItem(key,JSON.stringify(s))}
  catch{notify('Storage full. This session only.')}
}
function image(src){
  if(!cache.has(src)){
    const img=new Image();
    img.src=src;
    cache.set(src,img);
  }
  return cache.get(src);
}
function source(i){return typeof s.photos[i]==='number'?samples[s.photos[i]]:s.photos[i]}
function icon(k,size=17){
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
    icons[k].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
}
function btn(action,content,cls='',label='',pressed){
  return '<button data-act="'+action+'" class="'+cls+'"'+(label?' aria-label="'+label+'" title="'+label+'"':'')+
    (pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+content+'</button>';
}
const tool=(a,k,l)=>btn(a,icon(k,20),'icon',l);
const avatar=i=>'<img class="avatar" alt="" src="'+samples[avatars[i]]+'">';
const resetButton=()=>tool('ask','RotateCcw','Start over');
const bar=(title,left,right)=>'<div class="bar">'+left+'<strong>'+title+'</strong>'+right+'</div>';
const name=()=>modes[s.mode];
const complete=()=>s.phase==='done';
const positions=()=>s.mode?[[36,160,518,775],[570,160,518,775]]:[[36,160,518,475],[570,160,518,475],[36,651,518,475],[570,651,518,475]];
const owned=i=>solo||i%2===s.view;
const ownSlots=()=>positions().map((_,i)=>i).filter(owned);
const ready=()=>ownSlots().every(i=>source(i)&&(!s.mode||s.words[i].trim()));
const esc=t=>t.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const pct=v=>v+'%';
function place([x,y,w,h]){
  return 'left:'+pct(x/11.24)+';top:'+pct(y/12.77)+';width:'+pct(w/11.24)+';height:'+pct(h/12.77);
}

// One artwork coordinate system for the editor, chat thumbnails and PNG.
const W=1124,H=1277;
function cover(c,img,x,y,w,h){
  if(!img.naturalWidth)return;
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const sw=w/scale,sh=h/scale;
  c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h);
}
function type(c,text,x,y,size,weight=700,align='left',family='Arial',limit=1100){
  c.font=weight+' '+size+'px '+family+', sans-serif';
  c.textAlign=align;c.fillText(text,x,y,limit);
}
function inkStar(c,x,y,r){
  c.beginPath();
  for(let i=0;i<10;i++){
    const angle=Math.PI*i/5-1.35, len=i%2?r*.45:r;
    c.lineTo(x+len*Math.cos(angle),y+len*Math.sin(angle));
  }
  c.closePath();c.fill();
}
function draw(canvas,partial=false,vertical=false){
  const c=canvas.getContext('2d');
  canvas.width=vertical?1080:W;canvas.height=vertical?1920:H;
  if(vertical)c.scale(1080/W,1080/W);
  const paper=s.mode?colors[s.mood]:colors[0],ink='#171317';
  c.fillStyle=paper;c.fillRect(0,0,W,vertical?1999:H);
  c.fillStyle=ink;
  if(vertical){
    type(c,'TikTok',46,105,46,900);
    type(c,solo?'SOLO EDIT':'CO-CREATE',1078,105,35,700,'right','monospace');
    inkStar(c,562,232,56);
    c.translate(0,335);
  }
  type(c,s.mode?'WORD GRID':solo?'PHOTO BOOTH':'CO-BOOTH',32,124,128,900,'left','Arial Black',736);
  inkStar(c,843,81,62);
  type(c,'VOL.  01',1086,79,34,700,'right','monospace');
  type(c,'NYC  /  26',1086,118,31,700,'right','monospace');
  positions().forEach(([x,y,w,h],i)=>{
    const src=partial&&i%2?null:source(i);
    c.save();
    c.beginPath();c.roundRect(x,y,w,h,8);c.clip();
    if(src){
      if(s.mode)c.filter='grayscale(92%) contrast(1.08)';
      cover(c,image(src),x,y,w,h);
      c.filter='none';
      if(s.mode){c.fillStyle=paper+'44';c.fillRect(x,y,w,h)}
      c.fillStyle='#0009';c.beginPath();c.arc(x+48,y+48,32,0,Math.PI*2);c.fill();
      c.fillStyle='white';type(c,'0'+(i+1),x+48,y+59,29,700,'center','monospace');
    }else{
      c.fillStyle='#ffffff4d';c.fillRect(x,y,w,h);
      c.fillStyle=ink;type(c,'0'+(i+1),x+25,y+52,30,700,'left','monospace');
      const cx=x+w/2,cy=y+h/2-24;
      c.beginPath();c.arc(cx,cy,55,0,Math.PI*2);c.fill();
      c.fillStyle=paper;type(c,'+',cx,cy+25,80,400,'center');
      c.fillStyle=ink;
      type(c,partial||!owned(i)?'Waiting for @friend...':'Add photo',cx,cy+123,38,700,'center','Arial',w-40);
    }
    c.restore();
    if(s.mode){
      const words=(partial&&i===1)||(!solo&&i===1&&s.phase==='create')||!s.words[i].trim()?[]:s.words[i].trim().toUpperCase().split(/\s+/);
      for(let row=0;row<2;row++){
        const top=950+row*95;
        c.fillStyle=words.length?ink:'#ffffff77';c.fillRect(x,top,w,88);
        c.fillStyle=words.length?paper:ink;
        type(c,words[row]||(!words.length?'+  WORD':'✦'),x+w/2,top+70,74,900,'center','Arial Black',w-26);
      }
    }
  });
  c.fillStyle=ink;
  type(c,solo?'@jennifer':'@jennifer  +  @friend',38,1215,45,700);
  for(let i=0;i<62;i++)c.fillRect(766+i*5.2,1167,1+(i*i+3*i)%4,67);
  if(vertical){
    type(c,solo?'MY EDIT':'BETTER TOGETHER',562,1456,58,900,'center','Arial Black');
    type(c,name().toUpperCase()+'   /   01',562,1530,33,700,'center','monospace');
  }
}
function art(edit=false,partial=false,vertical=false){
  let slots='';
  if(edit)positions().forEach((rect,i)=>{
    const wait=!owned(i)&&!source(i),locked=!owned(i)&&!wait;
    slots+='<button style="'+place(rect)+'" class="hit '+(wait?'wait':'')+'" data-act="slot:'+i+'" data-selected="'+(i===s.slot)+'" aria-label="Slot '+(i+1)+(locked?' locked':wait?' waiting':'')+'" '+(!owned(i)?'disabled':'')+'>'+
      (locked?'<span class="badge">'+icon('LockKeyhole',13)+'</span>':'')+'</button>';
  });
  return '<div class="'+(vertical?'poster m'+s.motion:'art')+'"><canvas aria-label="'+name()+' preview" data-half="'+partial+'" data-tall="'+vertical+'"></canvas>'+slots+'</div>';
}
function paint(){
  document.querySelectorAll('canvas').forEach(el=>draw(el,el.dataset.half==='true',el.dataset.tall==='true'));
}
function samplesRow(){
  return '<div class="photos">'+samples.map((src,i)=>{
    const pos=ownSlots().find(k=>s.photos[k]===i);
    return btn('photo:'+i,'<img src="'+src+'" alt="">'+(pos!=null?'<span class="mark">'+(pos+1)+'</span>':''),s.photos[s.slot]===i?'chosen':'','Use sample '+(i+1));
  }).join('')+btn('upload',icon('ImagePlus',23),'','Upload photo')+'</div>';
}
function motion(){
  return '<div class="row motions">'+styles.map((v,i)=>btn('motion:'+i,v,'','',s.motion===i)).join('')+'</div>';
}
function wordField(i){
  return '<input class="field" data-words="'+i+'" value="'+esc(s.words[i])+'" placeholder="One or two words" maxlength="24" aria-label="Words for column '+(i+1)+'">';
}
function editor(){
  const friend=s.view===1;
  const left=friend?tool('back','ArrowLeft','Back to invitation'):resetButton();
  const right=friend?'<small>'+name()+'</small>':'<small>'+(solo?'Solo':'1 / 2')+'</small>';
  const tabs='<div class="tabs">'+modes.map((t,i)=>btn('mode:'+i,t,'','',s.mode===i)).join('')+'</div>';
  const moods='<div class="moods">'+colors.map((color,i)=>'<button aria-label="Mood '+['Rose','Ice','Lime','Ivory'][i]+'" title="'+['Rose','Ice','Lime','Ivory'][i]+'" data-act="color:'+i+'" style="background:'+color+'">'+(i===s.mood?icon('Check',15):'')+'</button>').join('')+'</div>';
  return bar(friend?'Fill your half':solo?'Photo studio':'Co-Create',left,right)+(friend?'':tabs)+
    '<div class="stage">'+art(true)+'</div>'+
    (s.mode?'<div class="row">'+wordField(s.view)+(solo?wordField(1):'')+(!friend?moods:'')+'</div>':'')+
    '<div class="tools">Photo '+(s.slot+1)+'<span>'+(friend?'Jennifer’s half is locked':solo?'Solo edit':'Your half')+'</span></div>'+samplesRow()+
    (friend?motion():'')+
    (solo?btn('export',icon('Download')+'Export PNG','primary'):friend?btn('finish','Reveal together '+icon('Sparkles'),'primary'):
    '<div class="row">'+btn('dm',icon('Send')+'Send Half to DM','primary')+btn('drop',icon('CirclePlus')+'Drop on Story')+'</div>');
}
function profile(i){
  return '<div class="profile">'+avatar(i)+'<div>'+names[i]+'<small>Friends</small></div></div>';
}
const remix=()=>btn('remix',icon('Repeat2',15)+'Remix with a friend');
function credits(){
  return '<div class="credits"><span>@jennifer + @friend · '+name()+'</span>'+remix()+'</div>';
}
function reveal(){
  return bar('Together',resetButton(),'<small>2 / 2</small>')+
    '<div class="stage">'+art(false,false,true)+'</div>'+credits()+motion()+
    '<div class="actions">'+btn('return',icon('Send')+(s.returned?'View DM':'Send Back to DM'),'primary')+
    btn('post',icon('CirclePlus')+(s.posted?'View Story':'Post to Story'))+btn('export',icon('Download'),'','Export PNG')+'</div>';
}
function invite(){
  return s.view?btn('fill','Fill your half (2 slots left)','primary'):btn('switch:1','View as @friend '+icon('ArrowRight'),'wide');
}
function chat(){
  const finished=complete()&&s.returned;
  const mine=finished?s.view:!s.view;
  const reactions=['❤️','🔥','😂','✨'];
  return '<div class="bar">'+profile(1-s.view)+resetButton()+'</div>'+
    '<div class="thread"><div class="time">Today · Just now</div>'+
    '<div class="bubble '+(!s.view?'mine':'')+'">'+(finished?'Let’s make a '+name()+' together!': 'I started a '+name()+'. Your turn!')+'</div>'+
    '<div class="message '+(mine?'mine ':'')+(finished?'':'pulse')+'">'+art(false,!finished,finished)+
    (finished?btn('open','View collaboration '+icon('ChevronRight'),'wide'):invite())+'</div>'+
    (finished?'<div class="row reactions">'+reactions.map(r=>btn('react:'+r,r,'','React '+r,s.reaction[s.view]===r)).join('')+'</div>'+
      '<span class="sub">'+s.reaction.map((r,i)=>r?names[i]+' '+r:'').filter(Boolean).join(' · ')+'</span>':
    '<span class="sub">'+(s.view?'Sent by @jennifer':'Delivered to @friend')+'</span>')+'</div>'+
    (finished?credits():btn('remix',icon('Repeat2')+'New collaboration','wide'));
}
function story(){
  const done=complete()&&s.posted;
  return '<div class="story"><div class="bar">'+profile(done?1:0)+(done?tool('open','X','Return to reveal'):resetButton())+'</div>'+
    '<div class="stage">'+art(false,!done,true)+'</div>'+
    (done?credits():'<div class="credits"><b>Add Yours · '+name()+'</b>'+invite()+'</div>')+'</div>';
}
function sidebar(){
  $('#intro').textContent=solo?'Single-player IG tool. One creator makes and exports the entire design.':'Async photo booth & poster remix in TikTok DMs and Stories.';
  const steps=solo?[['Pick a template','Start with a booth or editorial grid.'],['Make the whole edit','One person fills every slot.'],['Export a still','The interaction ends at download.']]:
    [['Create your half','Pick a template and send it to a friend.'],['Finish together','Your friend fills the open slots and adds motion.'],['Keep it going','React in DMs or remix from a Story.']];
  const stage=solo?0:complete()?2:s.phase==='create'?0:1;
  $('#steps').innerHTML=steps.map(([t,d],i)=>'<div class="step '+(stage===i?'active':'')+'"><b>'+(i+1)+'</b><div><strong>'+t+'</strong><p>'+d+'</p></div></div>').join('');
  $('#compare').firstElementChild.setAttribute('aria-pressed',solo);
  $('#compare').lastElementChild.setAttribute('aria-pressed',!solo);
  $('#views').innerHTML=solo?btn('after','Return to Co-Create '+icon('ArrowRight')):names.map((n,i)=>btn('switch:'+i,avatar(i)+(i?'User B · Friend':'User A · Sender'),'','',s.view===i)).join('');
}
function render(animate=false){
  save();sidebar();
  let html;
  if(s.phase==='create'&&s.view===1){
    html=bar('Inbox',resetButton(),icon('MessageCircle'))+'<div class="thread"><div class="bubble">No invitation yet.</div>'+btn('switch:0','Create as @jennifer','primary')+'</div>';
  }else if(s.phase==='create'||s.phase==='fill'&&s.view===1)html=editor();
  else if(s.story)html=story();
  else if(complete()&&!s.inbox&&(s.view||s.posted||s.returned))html=reveal();
  else html=chat();
  screenEl.innerHTML=html;
  if(animate)screenEl.animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:220});
  const canvases=[...document.querySelectorAll('canvas')];
  const imgs=[...new Set(s.photos.filter(x=>x!=null).map(v=>image(typeof v==='number'?samples[v]:v)))];
  if(imgs.every(i=>i.naturalWidth))paint();
  else Promise.all(imgs.map(i=>i.decode())).then(()=>{if(canvases[0]?.isConnected)paint()}).catch(()=>notify('Image unavailable'));
}
function selectPhoto(photo){
  s.photos[s.slot]=photo;
  const slots=ownSlots();
  s.slot=slots.find(i=>!source(i))??slots[(slots.indexOf(s.slot)+1)%slots.length];
  render();
}
function startOver(){
  if(solo)s=single=fresh(true);
  else s=social=fresh();
  cache.clear();render(true);
}
async function exportPNG(){
  if(solo&&!ready())return notify('Complete your words first');
  const canvas=document.createElement('canvas');
  try{
    await Promise.all(positions().map((_,i)=>image(source(i)).decode()));
    draw(canvas,false,!solo);
    canvas.toBlob(blob=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);link.download='TikTok-'+name().replace(' ','-')+'.png';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
    });
  }catch{notify('Could not export. Try again.')}
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-act]');
  if(!button)return;
  const [action,value]=button.dataset.act.split(':'),n=Number(value);
  switch(action){
    case 'before':case 'after':solo=action==='before';s=solo?single:social;break;
    case 'switch':
      if(n===s.view)return;
      s.view=n;
      if(complete()) {s.inbox=s.returned;s.story=!s.returned&&(s.posted||(!n&&s.channel==='story'))}
      break;
    case 'ask':return $('dialog').showModal();
    case 'cancel':return $('dialog').close();
    case 'reset':$('dialog').close();return startOver();
    case 'mode':s.mode=n;s.slot=0;return render();
    case 'slot':if(owned(n))s.slot=n;return render();
    case 'photo':return selectPhoto(n);
    case 'upload':return $('input[type=file]').click();
    case 'color':s.mood=n;return render();
    case 'motion':s.motion=n;return render();
    case 'dm':case 'drop':
      if(!ready())return notify('Add your photo and words');
      s.channel=action==='dm'?'dm':'story';s.story=s.channel==='story';
      s.phase='sent';s.view=1;s.slot=1;break;
    case 'fill':s.phase='fill';break;
    case 'back':s.phase='sent';break;
    case 'finish':
      if(!ready())return notify('Fill both slots first');
      s.phase='done';s.story=false;s.inbox=false;break;
    case 'return':s.returned=true;s.inbox=true;s.story=false;break;
    case 'post':s.posted=true;s.story=true;s.inbox=false;break;
    case 'open':s.story=false;s.inbox=false;break;
    case 'react':s.reaction[s.view]=s.reaction[s.view]===value?'':value;return render();
    case 'remix':{
      const keep=s.view&&complete()?1:0;
      const next=fresh();
      next.mode=s.mode;next.mood=s.mood;
      next.photos=[s.photos[keep],null,s.photos[keep+2]??1,null];
      next.words[0]=s.words[keep];
      s=social=next;
      break;
    }
    case 'export':return exportPNG();
  }
  render(true);
});
document.addEventListener('input',event=>{
  const index=event.target.dataset.words;
  if(index==null)return;
  s.words[index]=event.target.value.trimStart().split(/\s+/).slice(0,2).join(' ');
  if(!event.isComposing)event.target.value=s.words[index];
  save();paint();
});
$('input[type=file]').onchange=async event=>{
  const file=event.target.files[0];
  if(!file)return;
  event.target.value='';
  const target=s,slot=s.slot;
  try{
    const bitmap=await createImageBitmap(file);
    const scale=Math.min(1,1150/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    if(target===s&&slot===s.slot&&owned(slot)&&['create','fill'].includes(s.phase))selectPhoto(canvas.toDataURL('image/jpeg',.83));
  }catch{notify('Please choose a supported photo')}
};
render();

