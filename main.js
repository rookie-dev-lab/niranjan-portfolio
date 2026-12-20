{
  const studio = document.getElementById('labs');
  if(studio?.classList.contains('studio')) {
  const grid = studio.querySelector('.st-grid');
  const count = studio.querySelector('.st-count span');
  function fitStudio(){
    studio.style.setProperty('--scale', studio.clientWidth / 1200);
    const center = grid.scrollLeft + grid.clientWidth / 2;
    let index = Math.floor(center / (grid.firstElementChild.offsetWidth + 12));
    if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2) index = 5;
    count.textContent = (index + 1) + ' / 6';
  }
  fitStudio();
  new ResizeObserver(fitStudio).observe(studio);
  grid.addEventListener('scroll',fitStudio,{passive:true});
  function cycle(panel,controls,views,current,delay){
    const buttons = [...studio.querySelectorAll(controls)];
    const slides = [...studio.querySelectorAll(views)];
    const card = studio.querySelector(panel);
    let manual = false, visible = false;
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{threshold:.45}).observe(card);
    function show(index){
      current = (index + slides.length) % slides.length;
      slides.forEach((el,i)=>{el.hidden=i!==current;buttons[i].setAttribute('aria-pressed',i===current)});
    }
    buttons.forEach((el,i)=>{
      el.dataset.label=el.textContent.trim().slice(2);
      el.onclick=()=>{manual=true;show(i)};
    });
    card.querySelectorAll('.st-nav button:first-child,.st-nav button:last-child').forEach((el,i)=>{
      el.onclick=()=>{manual=true;show(current+(i?1:-1))};
    });
    setInterval(()=>{
      if(visible && !manual && !document.hidden && !card.matches(':hover,:focus-within') && !matchMedia('(prefers-reduced-motion: reduce)').matches) show(current+1);
    },delay);
  }
  cycle('.st-products','.st-nav button:not(:first-child):not(:last-child)','.st-preview > div',1,4500);
  cycle('.st-site','.st-steps button','.st-window > :not(:first-child)',3,4000);
  const kit=studio.querySelector('.st-kit');
  const colors=kit.querySelectorAll('button');
  colors.forEach(button=>button.onclick=()=>{
    colors.forEach(b=>b.setAttribute('aria-pressed',b===button));
    kit.style.setProperty('--accent',button.style.getPropertyValue('--swatch'));
    kit.querySelector('code').textContent='accent = '+button.getAttribute('aria-label');
  });
  const slider=studio.querySelector('.st-face input');
  slider.oninput=()=>slider.parentElement.style.setProperty('--cut',slider.value+'%');
}
}

// Shared controls
const pick = selector => document.querySelector(selector);
function choices(selector, onSelect) {
  const buttons = [...document.querySelectorAll(selector)];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    onSelect(index, button);
  }));
}

const menu = pick('#menu');
const toggle = pick('.toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = () => setMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
function currentPage() {
  for (const link of menu.querySelectorAll('a')) {
    if (link.hash === (location.hash || '#home')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', currentPage);
currentPage();

// Home
const projectDialog = pick('#work dialog');
const workPanels = document.querySelectorAll('.work-panel');
workPanels.forEach(panel => {
  panel.querySelector('.work-tab').onclick = () => {
    if(panel.dataset.open === 'true') return;
    workPanels.forEach(item => {
      const active = item === panel;
      item.dataset.open = active;
      item.querySelector('.work-tab').setAttribute('aria-expanded',active);
      item.querySelector('.work-content').inert = !active;
    });

  };
  panel.querySelector('.work-info button').onclick = () => {
    pick('#project-caption').textContent = panel.querySelector('h3').textContent;
    projectDialog.showModal();
  };
});
projectDialog.querySelector('button').onclick = () => projectDialog.close();

const captions = [
  pick('figcaption').textContent,
  'Think. I group the noise until the real problems show: 14 asks, 3 problems.',
  'Design. AI gives the first draft. I make it good: spacing, contrast and words.',
  'Handoff. Final screens go to dev with redlines, notes and me still in the loop.'
];
choices('.steps button', index => {
  const image = pick('figure img');
  pick('.board').hidden = index !== 0;
  image.hidden = index === 0;
  if (index) {
    image.src = 'assets/step-' + index + '.png';
    image.alt = ['','Sticky notes grouped into three problems','Revised analytics dashboard','Dashboard with developer annotations'][index];
  }
  pick('figcaption').textContent = captions[index];
});

choices('.variants button', (index, button) => {
  const image = pick('.demo img');
  image.src = ['assets/portrait.png','assets/img/avatar-specs.webp','assets/img/avatar-ai.webp'][index];
  image.alt = button.textContent + ' avatar';
});

pick('.address button').onclick = async event => {
  const address = event.currentTarget;
  const status = pick('.message [role=status]');
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = 'EMAIL COPIED';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'EMAIL SELECTED — USE COPY';
  }
};

// Home banner. Both render layers share one portrait transform.
{
 const apps = [
  ['Figma','figma.svg'], ['Claude','claude.svg'], ['Blender','blender.png'],
  ['Codex','codex.webp'], ['VS Code','vscode.ico'], ['Figma Make','make.svg'],
  ['After Effects','ae.svg'], ['GitHub','github.svg']
 ];
 const root=document.querySelector('.orbit'), stage=root.querySelector('.orbit-stage');
 const find=s=>stage.querySelector(s), people=stage.querySelectorAll('.orbit-person');
 const [plain,specs,final]=stage.querySelectorAll('.orbit-person img');
 const blue=find('.orbit-blue'), ink=find('.orbit-ink'), product=find('.orbit-product');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const headerName=document.querySelector('.ui-header .identity-name');
 const letters=[];
 for(const word of stage.querySelectorAll('.orbit-names span')){
   const name=word.textContent;word.textContent='';
   for(const char of name){const letter=document.createElement('i');letter.textContent=char;word.append(letter);letters.push(letter)}
 }
 let nameY;
 const nameRow=find('.orbit-names');
 const reverseName=nameRow.cloneNode(true);
 reverseName.classList.add('name-reverse');
 nameRow.after(reverseName);
 const productMask=product.cloneNode(true);
 productMask.classList.add('product-mask');
 product.after(productMask);
 const reverseLetters=reverseName.querySelectorAll('i');
 // Use the baked render's alpha so the lettering follows the head during rotation.
 const silhouette=document.createElement('canvas');
 silhouette.width=silhouette.height=448;
 const silhouetteContext=silhouette.getContext('2d');
 function updateNameMask(source){
   silhouetteContext.clearRect(0,0,448,448);
   silhouetteContext.drawImage(source,0,0,448,448);
   productMask.style.maskImage=reverseName.style.maskImage='url('+silhouette.toDataURL()+')';
 }
 const cards=apps.map(([name,file])=>{
   const el=document.createElement('div'),logo=new Image();
   logo.alt='';logo.src='assets/apps/'+file;el.className='orbit-card';
   const cube=document.createElement('div');
   cube.className='tool-cube';
   for(const face of ['front','right','top','left','bottom','back']){
     const panel=document.createElement('span');panel.className=face;
     if(face==='front')panel.append(logo);
     cube.append(panel);
   }
   const caption=document.createElement('small');caption.textContent=name;
   const selection=document.createElement('div');
   selection.className='tool-selection';
   selection.innerHTML='<i></i><i></i><i></i><i></i><span></span>';
   const front=cube.querySelector('.front');
   front.append(caption,selection);
   el.append(cube);find('.orbit-ring').append(el);
   return {el};
 });
 let rendered=-1,loaded=false,model=null,phase=0,lastTime=0,hover=false;
 const ring=find('.orbit-ring');
 for(const {el} of cards){
   const measure=()=>{
     const rect=el.querySelector('.front').getBoundingClientRect();
     el.querySelector('.tool-selection span').textContent=Math.round(rect.width)+' × '+Math.round(rect.height);
   };
   el.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;measure()}};
   el.querySelector('.tool-cube').ontransitionend=()=>{if(el.matches(':hover'))measure()};
   el.onpointerleave=()=>{hover=false;wake()};
 }
 async function portraits(){
   const THREE=await import('three');
   const {GLTFLoader}=await import('loader');
   const [canvas,copy]=stage.querySelectorAll('canvas');
   const gltf=await new GLTFLoader().loadAsync('./assets/Orbit12.glb');
   const scene=gltf.scene,camera=gltf.cameras[0],pivot=scene.getObjectByName('Orbit');
   // Keep the banner crop despite the wider studio camera.
   camera.position.y=1.986;
   camera.zoom=camera.top/2.495;
   camera.updateProjectionMatrix();
   const mixer=new THREE.AnimationMixer(scene);
   const wink=mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations,'Wink'));
   wink.setLoop(THREE.LoopOnce,1);
   wink.clampWhenFinished=true;
   const headphones=scene.getObjectByName('Headphones');
   const vibe=mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations,'Vibe'));
   let blink=0,winking=false,armed=true,vibing=false,fadeEnd=0,previousTime=0,maskPose="",hasCopy=false;
   let blinkAt=performance.now()+3300;
   const glasses=scene.getObjectByName('Spectacles');
   const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.toneMapping=THREE.NoToneMapping;
   const ctx=copy.getContext('2d'),channels=[];
   scene.traverse(o=>{
     if(o.isMesh&&o.material.transparent)o.material.depthWrite=false;
     if(o.morphTargetDictionary)channels.push(o);
   });
   let expression=-1,dirty=true,manualYaw=0,lastTurn=-1;
   const focus=new THREE.Vector3(0,camera.position.y,0);
   function size(){
     const pixels=Math.min(1700,Math.round(Math.max(geometry[0],geometry[2])*devicePixelRatio));
     if(copy.width!==pixels){
       copy.width=copy.height=pixels;
       renderer.setSize(pixels,pixels,false);dirty=true;hasCopy=false;maskPose="";
     }
   }
   function render(t){
     const turn=ease(.18,.4,p)*(1-ease(.64,.84,p));
     const now=performance.now();
     const wantsVibe=!reduce.matches&&p>=.32&&p<.67;
     if(wantsVibe!==vibing){
       vibing=wantsVibe;
       if(vibing){
         wink.stop();winking=false;fadeEnd=0;
         previousTime=now;vibe.reset().fadeIn(.25).play();
       }else{
         vibe.fadeOut(.25);fadeEnd=now+250;
       }
       dirty=true;
     }
     if(fadeEnd&&(now>=fadeEnd||reduce.matches||winking)){
       vibe.stop();fadeEnd=0;dirty=true;
     }
     // Keep the blue layer current even after a jump straight into the reveal.
     if(p<.67)hasCopy=false;
     if(p>=.67&&!hasCopy)dirty=true;
     headphones.visible=vibing;
     if(t===expression&&turn===lastTurn&&!dirty)return;
     const dt=previousTime?Math.min(.1,(now-previousTime)/1000):0;
     previousTime=now;
     lastTurn=turn;
     // Turn toward the headline around the portrait centre, preserving drag input.
     pivot.rotation.y=manualYaw-.39*turn;
     pivot.position.copy(focus).applyQuaternion(pivot.quaternion).negate().add(focus);
     expression=t;dirty=false;
     glasses.visible=true;
     const values={JawOpen:0,'Smile.L':.46+.09*t,'Smile.R':.33+.09*t,
       'Raise.L':.17+.1*t,'Raise.R':.02+.26*t,'Blink.L':blink,'Blink.R':blink,LookLeft:turn*.78};
     // A mixer can skip writing an unchanged track. Never overwrite its pose between frames.
     if(!(vibing||fadeEnd||winking))for(const m of channels)for(const [key,value] of Object.entries(values)){
       const index=m.morphTargetDictionary[key];
       if(index!==undefined)m.morphTargetInfluences[index]=value;
     }
     if(vibing||fadeEnd||winking){
       mixer.update(dt);
       for(const mesh of channels){
         const gaze=mesh.morphTargetDictionary.LookLeft;
         if(gaze!==undefined)mesh.morphTargetInfluences[gaze]=turn*.78;
       }
       if(winking&&wink.time>=wink.getClip().duration){
         wink.stop();winking=false;blinkAt=now+3200;
       }
     }
     renderer.render(scene,camera);
     if(p>=.67){
       ctx.clearRect(0,0,copy.width,copy.height);
       ctx.drawImage(canvas,0,0);
       hasCopy=true;
     }
     // Cache the silhouette for each resting pose. Facial movement stays inside it.
     if(p<.7&&!winking){
       const pose=Math.round(pivot.rotation.y*24)+"/"+vibing;
       if(maskPose!==pose){updateNameMask(canvas);maskPose=pose}
     }
   }
   let startX,angle;
   function rotate(y){manualYaw=y;dirty=true;render(expression)}
   canvas.onpointerdown=e=>{startX=e.clientX;angle=manualYaw;canvas.setPointerCapture(e.pointerId)};
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))
     rotate(angle+2*Math.PI*(e.clientX-startX)/canvas.getBoundingClientRect().width)};
   canvas.onkeydown=e=>{
     if(e.key==='Home')rotate(0);
     else if(e.key==='ArrowLeft'||e.key==='ArrowRight')rotate(manualYaw+(e.key==='ArrowLeft'?-.15:.15));
     else return;
     e.preventDefault();
   };
   canvas.ondblclick=()=>rotate(0);
   canvas.addEventListener('webglcontextrestored',()=>{dirty=true;render(expression)});
   size();onScroll(0,p);render(ease(.235,.345,p));
   function tick(now){
     const elapsed=(now-blinkAt)/1000;
     const playing=vibing||fadeEnd||winking;
     if(playing||elapsed>.21)blinkAt=now+2800+Math.random()*2400;
     const nextBlink=playing||reduce.matches?0:ease(0,.075,elapsed)*(1-ease(.085,.21,elapsed));
     if(playing||nextBlink!==blink){
       blink=nextBlink;dirty=true;
     }
     render(ease(.235,.345,p));
   }
   function onScroll(previous,next){
     if(next<.81){
       armed=true;
       if(winking){wink.stop();winking=false;dirty=true}
     }
     if(armed&&!reduce.matches&&previous<.86&&next>=.86){
       armed=false;blink=0;winking=true;dirty=true;
       previousTime=performance.now();wink.reset().play();
     }
   }
   model={size,render,onScroll,tick};
   wake();
   plain.hidden=specs.hidden=final.hidden=true;
   canvas.hidden=copy.hidden=false;
   root.classList.add('has-model');
 }
 async function fallback(){
   specs.src='assets/character-2.webp';await specs.decode();
   final.src=specs.src;await final.decode();loaded=true;rendered=-1;draw();
 }
 const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
 function ease(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 let w,h,mobile,count,start,span,p=0,frame=0,visible=true,geometry;
 const place=(x,y,k=1)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+')';
 function resize(){
   w=stage.clientWidth;h=stage.clientHeight;mobile=w<768;count=mobile?5:cards.length;
   start=root.getBoundingClientRect().top+scrollY;span=Math.max(1,root.offsetHeight-h);
   cards.forEach((c,i)=>{c.el.hidden=i>=count;});
   const small=mobile?Math.min(w*.96,h*.5):Math.min(w*.49,h*.58);
   const baseSize=Math.min(w*(w<=h?.80:.665),h*.94,(h-115)/.89);
   const first=mobile?Math.min(w*1.19,h*.545):baseSize*1.12;
   // Crop extra shoulder height when the hair would reach the fixed header.
   const crop=mobile?0:Math.max(0,120-h+first*.89);
   const last=Math.min(w*(mobile?1.57:.94),h*.97);
   geometry=[first,small,last,crop];model?.size();

   nameRow.style.fontSize=reverseName.style.fontSize=Math.min((w-(mobile?40:Math.max(100,w*.14)))/7.9,first*.198)+'px';
   const lineWidth=Array.from(nameRow.querySelectorAll('span')).reduce((total,word)=>total+word.scrollWidth,0)+parseFloat(getComputedStyle(nameRow).columnGap);
   const available=w-(mobile?40:Math.max(100,w*.14));
   nameRow.style.fontSize=reverseName.style.fontSize=Math.min(parseFloat(nameRow.style.fontSize)*available/lineWidth,first*.198)+'px';
   nameY=h-nameRow.offsetHeight/2-Math.max(20,h*.035);
   nameRow.style.top=reverseName.style.top=nameY+'px';
   const introX=nameRow.firstElementChild.offsetLeft+parseFloat(nameRow.style.fontSize)*.035;
   for(const row of [nameRow,reverseName])row.lastElementChild.style.left=introX+'px';
   const curve=product.querySelector('em>svg');
   product.dataset.strokeWidth=curve.clientWidth;
   product.dataset.strokeHeight=curve.clientHeight;
   ink.style.maskSize=last+'px '+last+'px';
   ink.style.maskPosition=(w-last)/2+'px '+(h-last*.942)+'px';
   rendered=-1;root.classList.add('ready');progress();advance(1000);draw();wake();
 }
 let targetProgress=0;
 function progress(){
   targetProgress=reduce.matches?0:clamp((scrollY-start)/span);
 }
 function advance(dt){
   const gap=targetProgress-p;
   const next=reduce.matches||Math.abs(gap)<.00015||Math.abs(gap)>.35
     ?targetProgress:p+gap*(1-Math.exp(-dt/48));
   const nameOpacity=reduce.matches
     ? Number(find('.orbit-names').getBoundingClientRect().bottom<=0)
     : ease(.235+(letters.length-1)*.006,.345,next);
   headerName.style.opacity=nameOpacity;
   headerName.style.visibility=nameOpacity?'visible':'hidden';
   model?.onScroll(p,next);
   p=next;
 }
 function draw(){
   if(!geometry)return;
   const [first,small,last,crop]=geometry;
   const travel=ease(.18,.4,p), grow=ease(.68,.86,p);
   const s=mix(mix(first,small,travel),last,grow);
   const x=mix(mix(w/2,w-small*.34-w*(mobile?.035:.025),travel),w/2,grow);
   const top=h-s*.942-mix(-crop,0,travel)+s*.035*travel*(1-grow),eyes=top+s*.42;
   if(rendered!==p){
   rendered=p;
   const position=place(x-s/2,top,s/800);
   for(const person of people)person.style.transform=position;
   if(!model){
   const reveal=loaded?ease(.235,.345,p):0;
   specs.hidden=!reveal;plain.hidden=reveal===1;
   specs.style.clipPath='inset(0 0 '+(100-100*reveal)+'% 0)';
   plain.style.clipPath='inset('+100*reveal+'% 0 0 0)';
   }
   if(p<.32){
     reverseName.style.maskSize=s+'px '+s+'px';
     reverseName.style.maskPosition='calc(50% + '+(x-w/2)+'px) calc(50% + '+(top+s/2-nameY)+'px)';
   }
   letters.forEach((l,i)=>l.style.transform=reverseLetters[i].style.transform='translateY('+(-112*ease(.147+i*.006,.235+i*.006,p))+'%)');
   for(const row of [nameRow,reverseName])row.lastElementChild.style.opacity=1-ease(.13,.19,p);
   const appear=ease(.32,.414,p),exit=ease(.60,.70,p);
   const shift=56*(1-appear)-54*exit;
   for(const layer of [product,productMask]){
     layer.style.opacity=appear*(1-exit);
     layer.style.transform=place(0,shift);
   }
   productMask.style.maskSize=s+'px '+s+'px';
   productMask.style.maskPosition=(x-s/2)+'px '+(top-shift)+'px';
   // Follow the quadratic curve with the pen tip in both colour layers.
   const stroke=ease(.365,.485,p), u=1-stroke;
   const penX=(8*u*u+484*u*stroke+486*stroke*stroke)/500;
   const penY=(39*u*u-8*u*stroke+24*stroke*stroke)/50;
   for(const layer of [product,productMask]){
     layer.querySelector('em>svg').style.clipPath='inset(0 '+(stroke===1?0:100-100*penX)+'% 0 0)';
     layer.querySelector('.curve-tools').style.opacity=ease(.48,.51,p);
     const cursor=layer.querySelector('.creative-pointer');
     cursor.style.opacity=ease(.35,.38,p);
     cursor.style.transform=place(penX*product.dataset.strokeWidth,penY*product.dataset.strokeHeight)+' rotate(4deg)';
   }
   const radius=ease(.676,.86,p)*Math.hypot(w,h);
   blue.style.clipPath='circle('+radius+'px at '+x+'px '+eyes+'px)';

   }
   const active=p<.23&&!reduce.matches;
   ring.hidden=!active;
   if(!active){hover=false;return}
   const radius=Math.min(w*(mobile?.373:.36),first*.86);
   const rise=mobile?Math.min(23,h*.026):Math.min(first*.105,h*.073);
   const center=mobile?Math.max(.425*h,top+s*.075)+Math.min(10,h*.012):Math.max(112+Math.min(52,h*.058)+rise*1.03,top+s*.105)+Math.min(28,h*.03);
   for(let i=0;i<count;i++){
     const a=phase+i*2*Math.PI/count,depth=Math.sin(a),side=Math.cos(a);
     const el=cards[i].el;
     el.style.transform=place(x+radius*side,center+rise*(depth-.22*side),.88+.145*depth);
     el.style.zIndex=depth>=0?5:1;
     el.style.opacity=1-ease(.155,.23,p);
     el.style.pointerEvents=p>.155?'none':'auto';
   }
 }
 function wake(){
   if(frame)return;
   frame=requestAnimationFrame(time=>{
     frame=0;
     const dt=Math.max(0,Math.min(50,time-lastTime));
     if(!hover)phase+=dt*.000224;
     lastTime=time;
     if(p!==targetProgress)advance(dt);
     const visibleNow=!document.hidden&&scrollY<start+span+h;
     if(visibleNow)model?.tick(time);
     if(rendered!==p||p<.23&&!hover)draw();
     if(p!==targetProgress||(visibleNow&&!reduce.matches&&(model||(!hover&&p<.23))))wake();
   });
 }
 document.addEventListener('visibilitychange',wake);
 addEventListener('scroll',()=>{progress();wake()},{passive:true});
 addEventListener('resize',resize);
 reduce.addEventListener('change',resize);
 document.fonts.ready.then(resize);
 if(new URLSearchParams(location.search).get('review')==='creative2'){
   window.addEventListener('load',()=>requestAnimationFrame(()=>scrollTo(0,start+span*.54)),{once:true});
 }
 resize();wake();portraits().catch(error=>{console.warn('Portrait fallback',error);fallback()});
}
