{
  const studio = document.getElementById('more-than-screens');
  if(studio?.classList.contains('studio')) {
  const grid = studio.querySelector('.st-grid');
  const count = studio.querySelector('.st-count span');
  function fitStudio(){
    studio.style.setProperty('--scale', studio.clientWidth / 1200);
    // Phone and tablet: the cards are drawn 548px high and scaled to the space on the screen.
    studio.style.setProperty('--st-z', Math.max(.6, Math.min(1.75, (grid.clientHeight - 16) / 548)));
    studio.style.setProperty('--st-w', studio.clientWidth + 'px');
    const center = grid.scrollLeft + grid.clientWidth / 2;
    let index = Math.floor(center / (grid.firstElementChild.getBoundingClientRect().width + 12));
    if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2) index = grid.children.length - 1;
    count.textContent = (index + 1) + ' / ' + grid.children.length;
  }
  fitStudio();
  const studioSize = new ResizeObserver(fitStudio);
  studioSize.observe(studio);
  studioSize.observe(grid);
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
  cycle('.st-research','.st-picks button','.st-methods > div',0,4500);
  const kit=studio.querySelector('.st-kit');
  const colors=kit.querySelectorAll('button');
  // One colour for all six cards. The website layers are picture files and the 3D mesh is a
  // canvas, so those two get a recoloured copy.
  const indigo='#3b4bf2';
  let paintColor=indigo;
  const lighter=(color,part)=>'#'+color.match(/\w\w/g).map(v=>Math.round(255+(parseInt(v,16)-255)*part).toString(16).padStart(2,'0')).join('');
  const layerImages=[...studio.querySelectorAll('.layers img')].map(img=>({img,src:img.getAttribute('src')}));
  const meshCanvas=studio.querySelector('.st-face>div canvas');
  let meshOriginal;
  function paintMesh(){
    if(!meshOriginal)return;
    const {width,height}=meshOriginal,pen=meshCanvas.getContext('2d');
    pen.globalAlpha=1;
    pen.globalCompositeOperation='copy';
    pen.drawImage(meshOriginal,0,0);
    if(paintColor!==indigo){
      pen.globalCompositeOperation='color';
      pen.fillStyle=paintColor;
      pen.fillRect(0,0,width,height);
      pen.globalCompositeOperation='destination-in';
      pen.drawImage(meshOriginal,0,0);
    }
    pen.globalCompositeOperation='source-over';
  }
  meshCanvas.addEventListener('drawn',()=>{
    meshOriginal=document.createElement('canvas');
    meshOriginal.width=meshCanvas.width;meshOriginal.height=meshCanvas.height;
    meshOriginal.getContext('2d').drawImage(meshCanvas,0,0);
    paintMesh();
  });
  async function paintLayer(layer){
    const color=paintColor;
    let src=layer.src;
    if(color!==indigo){
      layer.text??=fetch(layer.src).then(file=>file.text());
      const svg=(await layer.text).replace(/#(3B4BF2|7580E3|9EA7FF|C4CAFF|E0E3FF)/g,(_,old)=>
        lighter(color,{'3B4BF2':1,'7580E3':.7,'9EA7FF':.48,'C4CAFF':.3,'E0E3FF':.16}[old]));
      src='data:image/svg+xml,'+encodeURIComponent(svg);
    }
    const ready=new Image();
    ready.src=src;
    await ready.decode();
    if(color===paintColor)layer.img.src=src;
  }
  function paint(color){
    paintColor=color;
    const tones=color===indigo?[]:[color,lighter(color,.16),lighter(color,.3),lighter(color,.48)];
    ['--a','--a1','--a2','--a3'].forEach((name,i)=>tones[i]?grid.style.setProperty(name,tones[i]):grid.style.removeProperty(name));
    const wait=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1;
    setTimeout(()=>layerImages.forEach(layer=>paintLayer(layer).catch(()=>{})),wait*200);
    setTimeout(paintMesh,wait*300);
  }
  colors.forEach(button=>button.onclick=()=>{
    colors.forEach(b=>b.setAttribute('aria-pressed',b===button));
    paint(button.style.getPropertyValue('--swatch'));
    kit.querySelector('output').textContent=button.style.getPropertyValue('--swatch').toUpperCase();
    kit.querySelector('code').textContent='accent = '+button.getAttribute('aria-label');
  });
  const radius=kit.querySelector('input[type=range]');
  radius.oninput=()=>{
    grid.style.setProperty('--radius',radius.value+'px');
    kit.querySelector('label output').textContent=radius.value+' px';
  };
  const layers=studio.querySelector('.layers');
  layers.onclick=()=>layers.setAttribute('aria-pressed',layers.getAttribute('aria-pressed')!=='true');
  layers.onpointerleave=()=>layers.setAttribute('aria-pressed','false');
  const flight=studio.querySelector('.flight');
  const motion=flight.parentElement;
  const route=motion.querySelector('path[stroke-dasharray]');
  flight.oninput=()=>{
    motion.classList.add('manual');
    const t=flight.value/100;
    const point=route.getPointAtLength(route.getTotalLength()*t);
    motion.style.setProperty('--plane','translate('+point.x+'px,'+point.y+'px) rotate('+(56-56*t)+'deg)');
    motion.style.setProperty('--head','translateX('+(300*t-300)+'px)');
  };
  const slider=studio.querySelector('.st-face input');
  slider.oninput=()=>slider.parentElement.style.setProperty('--cut',slider.value+'%');
}
}

// Shared controls
const pick = selector => document.querySelector(selector);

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

// Work page: a project opens its preview.
const allDialog = pick('.all-dialog');
if (allDialog) {
  document.querySelectorAll('.all-card button').forEach(button => {
    button.onclick = () => {
      pick('#all-caption').textContent = button.querySelector('span').textContent;
      allDialog.showModal();
    };
  });
  allDialog.querySelector('button').onclick = () => allDialog.close();
}

if (pick('.orbit')) {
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

// Home banner. Both render layers share one portrait transform.
{
 const apps = [
  ['Figma','figma.svg'], ['Photoshop','photoshop.svg'], ['After Effects','ae.svg'],
  ['Blender','blender.png'], ['VS Code','vscode.ico'], ['Claude','claude.svg'],
  ['ChatGPT','chatgpt.svg']
 ];
 const root=document.querySelector('.orbit'), stage=root.querySelector('.orbit-stage');
 const find=s=>stage.querySelector(s), people=stage.querySelectorAll('.orbit-person');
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
   logo.alt='';logo.src='images/tools/'+file;el.className='orbit-card';
   const cube=document.createElement('div');
   cube.className='tool-cube';
   for(const face of ['front','right','top','left','bottom','back']){
     const panel=document.createElement('span');panel.className=face;
     if(face==='front')panel.append(logo);
     cube.append(panel);
   }
   el.append(cube);find('.orbit-ring').append(el);
   return {el,cube,pointer:null,leanX:0,leanY:0};
 });
 let rendered=-1,model=null,phase=0,lastTime=0;
 let entranceStart=null, renderedEntrance=0;
 const entranceDuration=1200;
 let cubeStart=null;
 const cubeDuration=480;
 const entranceScrollLimit=32;
 const ring=find('.orbit-ring');
 const cubeHover=matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)');
 for(const card of cards){
   const {el}=card;
   el.onpointerenter=el.onpointermove=e=>{
     if(e.pointerType==='mouse' && cubeHover.matches && el.style.pointerEvents==='auto'){
       card.pointer={x:e.clientX,y:e.clientY};
     }
   };
   el.onpointerleave=el.onpointercancel=()=>{card.pointer=null};
 }
 async function portraits(){
   const THREE=await import('three');
   const {GLTFLoader}=await import('loader');
   const [canvas,copy]=stage.querySelectorAll('canvas');
   const gltf=await new GLTFLoader().loadAsync('./assets/models/Orbit12.glb');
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
   let expression=-1,dirty=true,lastTurn=-1;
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
     // Turn toward the headline around the portrait centre.
     pivot.rotation.y=-.39*turn;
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
   canvas.addEventListener('webglcontextrestored',()=>{dirty=true;render(expression)});
   // Capture both fixed views once, before any banner animation starts.
   const comparison=matchMedia('(min-width:1000px)');
   function captureComparison(){
     if(!comparison.matches)return;
     comparison.removeEventListener('change',captureComparison);
     const [photo,mesh]=document.querySelectorAll('.st-face canvas');
     const bust=scene.clone();
     bust.getObjectByName('Headphones').visible=false;
     bust.getObjectByName('Spectacles').visible=true;
     const anchor=bust.getObjectByName('Orbit');
     anchor.position.set(0,0,0);
     anchor.rotation.y=0;
     const view=camera.clone();
     const preview=new THREE.WebGLRenderer({alpha:true,antialias:true});
     preview.outputColorSpace=THREE.SRGBColorSpace;
     preview.toneMapping=THREE.NoToneMapping;
     preview.setSize(600,600,false);
     function snapshot(target){
       preview.render(bust,view);
       target.width=target.height=600;
       target.getContext('2d').drawImage(preview.domElement,0,0);
     }
     snapshot(photo);
     const wire=new THREE.MeshBasicMaterial({color:0x5964db,wireframe:true});
     bust.traverse(object=>{if(object.isMesh)object.material=wire});
     snapshot(mesh);
     // At thumbnail size the dense facial triangles merge. Add a coarser
     // surface grid, clipped to the same silhouette, to keep contours visible.
     const surface=new THREE.ShaderMaterial({
       vertexShader:`varying vec3 pos;
         void main(){
           vec4 world=modelMatrix*vec4(position,1.);
           pos=world.xyz;
           gl_Position=projectionMatrix*viewMatrix*world;
         }`,
       fragmentShader:`varying vec3 pos;
         void main(){
           vec2 uv=(pos.xy+pos.z*vec2(.18,.23))*4.;
           vec2 d=abs(fract(uv-.5)-.5)/max(fwidth(uv),vec2(.001));
           float edge=1.-smoothstep(.6,1.8,min(d.x,d.y));
           gl_FragColor=vec4(mix(vec3(.91,.92,1.),vec3(.16,.22,.85),edge),1.);
         }`
     });
     bust.traverse(o=>{if(o.isMesh)o.material=surface});
     preview.render(bust,view);
     const overlay=mesh.getContext('2d');
     overlay.globalAlpha=.85;
     overlay.drawImage(preview.domElement,0,0);
     surface.dispose();
     wire.dispose();
     preview.dispose();
     mesh.dispatchEvent(new Event('drawn'));
   }
   comparison.addEventListener('change',captureComparison);
   try{captureComparison()}catch(error){console.warn("Comparison unavailable",error)}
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
   const readyTime=performance.now();
   // Use the page top, since the banner can sit below it on some layouts.
   if(!reduce.matches && (!location.hash || location.hash==='#home') && scrollY<=entranceScrollLimit){
     entranceStart=readyTime;
   }
   draw(readyTime);
   canvas.hidden=copy.hidden=false;
   root.classList.add('has-model');
   wake();
 }
 const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
 function ease(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 // A phone browser hides its bar while scrolling, so the visible screen gets taller.
 // Sizes use the smallest screen (h). `drop` moves everything that stands on the bottom
 // edge down to the visible bottom, and `full` is the tallest screen.
 const screenSize=document.createElement('i');
 screenSize.className='orbit-screen';
 stage.append(screenSize);
 const detail=find('.orbit-detail');
 let full,room=0,easedRoom=0,drop=0;
 function followScreen(dt){
   const step=reduce.matches?1:1-Math.exp(-dt/90);
   easedRoom+=(room-easedRoom)*step;
   if(Math.abs(room-easedRoom)<.5)easedRoom=room;
   const next=clamp((easedRoom+Math.max(0,scrollY-start-span))/Math.max(1,full-h))*(full-h);
   if(next===drop)return;
   drop=next;rendered=-1;
   stage.style.setProperty('--drop',drop+'px');
   dispatchEvent(new Event('intromove'));
 }
 // The widest portrait that shows both shoulders and keeps the hair off the text.
 function phonePortrait(){
   const range=document.createRange();
   range.selectNodeContents(detail);
   const box=stage.getBoundingClientRect();
   const lines=[...range.getClientRects()].map(r=>({x:Math.max(0,r.left-box.left-w/2,w/2-r.right+box.left),y:r.bottom-box.top}));
   // In the render the shoulders are 71% wide. The hair is an oval from 8% down, 45% wide.
   let size=Math.min(w*1.41,h*.97);
   const covers=({x,y})=>(x/(size*.225+8))**2+((Math.min(y,h-size*.662)-(h-size*.662))/(size*.2+8))**2<1;
   while(size>w&&lines.some(covers))size-=2;
   return size;
 }
 let w,h,mobile,count,start,span,p=0,frame=0,visible=true,geometry;
 const place=(x,y,k=1)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+')';
 function resize(){
   w=stage.clientWidth;h=screenSize.clientHeight;full=stage.clientHeight;room=screenSize.clientWidth-h;mobile=w<768;count=mobile?5:cards.length;
   start=root.getBoundingClientRect().top+scrollY;span=Math.max(1,root.offsetHeight-full);
   cards.forEach((c,i)=>{c.el.hidden=i>=count;});
   const small=mobile?Math.min(w*.96,h*.5):Math.min(w*.49,h*.58);
   const baseSize=Math.min(w*(w<=h?.80:.665),h*.94,(h-115)/.89);
   let last=mobile?phonePortrait():Math.min(w*.94,h*.97);
   let first=mobile?Math.min(w*1.41,h*.97):baseSize*1.12;
   // Crop extra shoulder height when the hair would reach the fixed header.
   let crop=mobile?0:Math.max(0,120-h+first*.89);
   // Upright tablets match the phone: the shoulders reach both edges.
   const upright=mobile||(w<1000&&h>w);
   root.classList.toggle('is-upright',upright);
   if(upright&&!mobile){
     // In the render the hair starts at 5.6%. Each shoulder reaches 35.5% from the centre
     // at the 94.2% line and 34.2% at the 87% line. A short screen cuts lower shoulders off.
     const room=clamp((h-w*1.2-46)/(w*.0625+49));
     first=w*mix(1.475,1.425,room);
     if(room===1)first=Math.max(first,Math.min(w*1.57,(h-130)/.886));
     crop=first*.072*(1-room);
     last=Math.min(first,(h-60)/.886);
   }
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
   ink.style.maskPosition=(w-last)/2+'px calc('+(h-last*.942)+'px + var(--drop,0px))';
   rendered=-1;root.classList.add('ready');progress();advance(1000);followScreen(0);draw();wake();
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
 function draw(now=performance.now()){
   if(!geometry)return;
   const [first,small,last,crop]=geometry;
   const travel=ease(.18,.4,p), grow=ease(.68,.86,p);
   const s=mix(mix(first,small,travel),last,grow);
   const x=mix(mix(w/2,w-small*.34-w*(mobile?.035:.025),travel),w/2,grow);
   const bottom=h+drop, top=bottom-s*.942-mix(-crop,0,travel)+s*.035*travel*(1-grow),eyes=top+s*.42;
   // Move the portrait and its text mask together during the opening reveal.
   let entranceOffset=0;
   if(entranceStart!==null){
     if(reduce.matches || scrollY>entranceScrollLimit || now>=entranceStart+entranceDuration){
       // Start on the actual landing frame, even if model loading was slow.
       if(!reduce.matches && scrollY<=entranceScrollLimit) cubeStart=now;
       entranceStart=null;
     }else{
       const remaining=1-ease(0,entranceDuration,now-entranceStart);
       entranceOffset=Math.max(0,bottom-top)*remaining;
     }
   }
   if(rendered!==p || renderedEntrance!==entranceOffset){
   rendered=p;
   renderedEntrance=entranceOffset;
   const portraitTop=top+entranceOffset;
   const position=place(x-s/2,portraitTop,s/800);
   for(const person of people)person.style.transform=position;
   if(p<.32){
     reverseName.style.maskSize=s+'px '+s+'px';
     reverseName.style.maskPosition='calc(50% + '+(x-w/2)+'px) calc(50% + '+(portraitTop+s/2-nameY-drop)+'px)';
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
   if(reduce.matches || scrollY>entranceScrollLimit || (cubeStart!==null && now>=cubeStart+cubeDuration)) cubeStart=null;
   const reveal=cubeStart===null?1:ease(0,cubeDuration,now-cubeStart);
   const active=!!model && entranceStart===null && p<.23 && !reduce.matches;
   ring.hidden=!active;
   if(!active){
     for(const card of cards) card.pointer=null;
     return;
   }
   const radius=Math.min(w*(mobile?.373:.36),first*.86);
   const rise=mobile?Math.min(23,h*.026):Math.min(first*.105,h*.073);
   const center=mobile?Math.max(105+rise,top+s*.075)+Math.min(10,h*.012):Math.max(112+Math.min(52,h*.058)+rise*1.03,top+s*.105)+Math.min(28,h*.03);
   for(let i=0;i<count;i++){
     const a=phase+i*2*Math.PI/count,depth=Math.sin(a),side=Math.cos(a);
     const card=cards[i],{el,cube}=card;
     const cx=x+radius*side,cy=center+rise*(depth-.22*side)+(mobile?26:42)*(1-reveal);
     el.style.transform=place(cx,cy,.88+.145*depth);
     el.style.zIndex=depth>=0?5:1;
     el.style.opacity=reveal*(1-ease(.155,.23,p));
     const interactive=reveal===1 && depth>=0 && cubeHover.matches && p<=.155;
     if(!interactive) card.pointer=null;
     el.style.pointerEvents=interactive?'auto':'none';
     // Keep the orbit running. Pointer lean only affects the cube inside it.
     const dx=card.pointer?card.pointer.x-cx:0,dy=card.pointer?card.pointer.y-cy:0;
     card.leanX+=(Math.max(-2,Math.min(2,-dy*.06))-card.leanX)*.16;
     card.leanY+=(Math.max(-3,Math.min(3,dx*.08))-card.leanY)*.16;
     const turn=phase*(1.25+i*.12)*(i%2?-1:1)+i*2.1;
     const yaw=(-20*side)+5*Math.sin(turn)+card.leanY;
     const pitch=-16+3*Math.cos(turn*.79+i)+card.leanX;
     const roll=2*Math.sin(turn*.62+i);
     cube.style.transform='rotateZ('+roll.toFixed(2)+'deg) rotateX('+pitch.toFixed(2)+'deg) rotateY('+yaw.toFixed(2)+'deg)';
   }
 }
 function wake(){
   if(frame)return;
   frame=requestAnimationFrame(time=>{
     frame=0;
     const dt=Math.max(0,Math.min(50,time-lastTime));
     phase+=dt*.000224;
     lastTime=time;
     if(p!==targetProgress)advance(dt);
     const visibleNow=!document.hidden&&scrollY<start+span+full;
     if(visibleNow)model?.tick(time);
     followScreen(dt);
     if(rendered!==p||p<.23)draw(time);
     if(p!==targetProgress||easedRoom!==room||(visibleNow&&!reduce.matches&&(model||p<.23)))wake();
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
 resize();wake();portraits().catch(error=>console.warn('Orbit12 unavailable',error));
}

// How I work, desktop. The scroll position picks one of five moments:
// 0 asks land, 1 asks get crossed off, 2 asks are sorted, 3 wireframe to finished screen, 4 annotations.
// Move cards to a new layout without a jump.
function moveCards(cards,change,still){
 const read=card=>({x:card.offsetLeft,y:card.offsetTop,w:card.offsetWidth,r:getComputedStyle(card).rotate});
 const before=cards.map(read);
 change();
 if(still)return;
 cards.forEach((card,i)=>{
   const from=before[i],to=read(card);
   if(!from.w||!to.w)return;
   card.getAnimations().forEach(animation=>animation.id==='move'&&animation.cancel());
   card.animate([
     {translate:(from.x-to.x)+'px '+(from.y-to.y)+'px',scale:from.w/to.w,rotate:from.r},
     {translate:'0px 0px',scale:1,rotate:to.r}
   ],{duration:600,easing:'cubic-bezier(.3,.8,.3,1)',id:'move'});
 });
}
{
 const section=document.querySelector('.method');
 const pin=section.querySelector('.method-pin');
 const steps=[...section.querySelectorAll('.method-nav button')];
 const copy=section.querySelector('.method-copy');
 const cards=[...section.querySelectorAll('.ask')];
 const screen=section.querySelector('.trip-ui');
 const grey=screen.cloneNode(true);
 grey.classList.add('grey');
 grey.setAttribute('aria-hidden','true');
 screen.before(grey);
 const captions=[
   'Research starts with listening. I collect what users and teams ask for.',
   'Does it help people see what’s booked? If not, I cross it off.',
   'One list for every booking. First a wireframe, then the finished screen.',
   'Developers get every size, state and rule written down. No guessing.'
 ];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Upright tablets use the card version, like phones.
 const desktop=matchMedia('(min-width:1000px),(min-width:768px) and (orientation:landscape)');
 const starts=[0,.17,.27,.43,.78];
 const stops=[.08,.36,.75,.92];
 // With less motion, Design stays half wireframe, half finished.
 const stop=i=>reduced.matches&&i===2?.62:stops[i];
 let phase=-1,frame=0,fade;
 function show(progress){
   section.style.setProperty('--sweep',Math.max(-40,Math.min(840,(progress-.52)/.2*880-40))+'px');
   const next=starts.findLastIndex(start=>progress>=start);
   if(next===phase)return;
   const step=[0,1,1,2,3][next],changed=section.dataset.step!==String(step);
   const sorts=phase>=0&&(phase<2)!==(next<2)&&Math.max(phase,next)<3;
   const apply=()=>{section.dataset.step=step;section.dataset.phase=next};
   if(sorts)moveCards(cards,apply,reduced.matches);
   else apply();
   steps.forEach((button,i)=>button.setAttribute('aria-pressed',i===step));
   section.querySelector('.method-asks').setAttribute('aria-hidden',step>1);
   section.querySelector('.method-problem').setAttribute('aria-hidden',next!==2);
   section.querySelector('.trip-demo').setAttribute('aria-hidden',step<2);
   section.querySelector('.trip-specs').setAttribute('aria-hidden',step<3);
   if(changed){
     fade?.cancel();
     if(phase<0||reduced.matches)copy.textContent=captions[step];
     else{
       fade=copy.animate([{opacity:1},{opacity:0}],{duration:115,fill:'forwards'});
       fade.onfinish=()=>{
         copy.textContent=captions[step];
         fade.cancel();
         fade=copy.animate([{opacity:0},{opacity:1}],{duration:180});
       };
     }
   }
   phase=next;
 }
 function select(progress){
   if(reduced.matches){show(progress);return}
   scrollTo({top:scrollY+section.getBoundingClientRect().top+progress*(section.offsetHeight-pin.offsetHeight),behavior:'smooth'});
 }
 steps.forEach((button,i)=>button.onclick=()=>select(stop(i)));
 function sync(){
   frame=0;
   if(!desktop.matches||reduced.matches)return;
   const rect=section.getBoundingClientRect();
   section.classList.toggle('is-pinned',rect.top<100&&rect.bottom>=pin.offsetHeight);
   if(rect.top>pin.offsetHeight*.42){
     section.removeAttribute('data-step');
     section.removeAttribute('data-phase');
     phase=-1;
     return;
   }
   show(Math.max(0,Math.min(1,-rect.top/(rect.height-pin.offsetHeight))));
 }
 function layout(){
   section.classList.remove("is-pinned");
   if(!desktop.matches)return;
   // The 1440px process scene has 120px gutters on each side.
   const column = document.getElementById('work').getBoundingClientRect().width;
   section.style.setProperty('--fit', innerWidth>=1000
     ? Math.min(column/1200,pin.clientHeight/900)
     : Math.min(pin.clientWidth/1440,pin.clientHeight/900,1));
   if(reduced.matches)show(stop(Number(section.dataset.step)||0));
   else sync();
 }
 addEventListener('scroll',()=>{
   if(!frame&&desktop.matches&&!reduced.matches)frame=requestAnimationFrame(sync);
 },{passive:true});
 addEventListener('resize',layout);
 reduced.addEventListener('change',layout);
 document.fonts.ready.then(layout);
 layout();
}

// How I work, phone. One card with four steps: tap the arrows or swipe.
{
 const card=document.querySelector('.how');
 const scene=card.querySelector('.how-scene');
 const text=card.querySelector('.how-text');
 const [back,next]=card.querySelectorAll('.how-nav button');
 const cards=[...card.querySelectorAll('.ask')];
 const drag=card.querySelector('.how-drag');
 const app=card.querySelector('.tp');
 const grey=app.cloneNode(true);
 grey.classList.add('grey');
 grey.setAttribute('aria-hidden','true');
 app.after(grey);
 const steps=[
   ['Listen','Research starts with listening. I collect what users and teams ask for.'],
   ['Think','Does it help people see what’s booked? If not, I cross it off.'],
   ['Design','One list for every booking. First a wireframe, then the finished screen.'],
   ['Handoff','Developers get every size, state and rule written down. No guessing.']
 ];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let step=0,timer,sweep=0;
 function cut(value){drag.value=value;scene.style.setProperty('--cut',value/100)}
 function runSweep(){
   cancelAnimationFrame(sweep);
   if(reduced.matches){cut(50);return}
   // Same direction as desktop: the finished screen comes in from the left.
   cut(0);
   let start;
   const tick=now=>{
     start??=now+350;
     const p=Math.max(0,Math.min(1,(now-start)/1000));
     cut(50*(1-(1-p)**3));
     if(p<1)sweep=requestAnimationFrame(tick);
   };
   sweep=requestAnimationFrame(tick);
 }
 function sorted(yes){
   if(card.classList.contains('is-sorted')===yes)return;
   moveCards(cards,()=>card.classList.toggle('is-sorted',yes),reduced.matches||step>1);
 }
 function go(to){
   if(to<0||to>3||to===step)return;
   clearTimeout(timer);
   step=to;
   card.dataset.step=to;
   text.children[0].textContent=steps[to][0];
   text.children[1].textContent=steps[to][1];
   back.setAttribute('aria-disabled',to===0);
   next.setAttribute('aria-disabled',to===3);
   card.querySelector('.how-asks').setAttribute('aria-hidden',to>1);
   card.querySelector('.how-problem').setAttribute('aria-hidden',to!==1);
   card.querySelector('.how-app').setAttribute('aria-hidden',to<2);
   card.querySelector('.how-notes').setAttribute('aria-hidden',to!==3);
   drag.disabled=to!==2;
   if(to===0)sorted(false);
   else if(to===1&&!card.classList.contains('is-sorted')&&!reduced.matches)timer=setTimeout(()=>sorted(true),750);
   else sorted(true);
   if(to===2)runSweep();
   else cancelAnimationFrame(sweep);
   if(to===3)scene.style.setProperty('--cut',1);
 }
 back.onclick=()=>go(step-1);
 next.onclick=()=>go(step+1);
 drag.addEventListener('input',()=>{cancelAnimationFrame(sweep);cut(drag.value)});
 let touch;
 card.addEventListener('touchstart',event=>{
   touch=event.touches.length===1&&event.target!==drag?event.touches[0]:null;
 },{passive:true});
 card.addEventListener('touchend',event=>{
   if(!touch)return;
   const end=event.changedTouches[0],x=end.clientX-touch.clientX,y=end.clientY-touch.clientY;
   touch=null;
   if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.5)go(step+(x<0?1:-1));
 },{passive:true});
 card.querySelectorAll('.how-problem,.how-app,.how-notes').forEach(part=>part.setAttribute('aria-hidden','true'));
 drag.disabled=true;
 cut(50);
 // The scene keeps its 350 × 486 drawing and shrinks when the screen is short.
 const fitScene=new ResizeObserver(()=>{
   const tall=getComputedStyle(scene).flexGrow==='1'?scene.clientHeight/486:Infinity;
   const fit=Math.min(card.clientWidth/350,tall);
   card.style.setProperty('--fit',fit);
   card.style.setProperty('--lift',tall===Infinity?'0px':Math.max(0,scene.clientHeight-486*fit)/2+'px');
 });
 fitScene.observe(card);
 fitScene.observe(scene);
 new IntersectionObserver((entries,observer)=>{
   if(!entries.some(entry=>entry.isIntersecting))return;
   card.classList.add('is-in');
   observer.disconnect();
 },{threshold:.35}).observe(card);
}

const badge=document.querySelector('.lanyard');
badge.addEventListener('click',()=>{
  const showDetails=badge.getAttribute('aria-expanded')!=='true';
  badge.setAttribute('aria-expanded',String(showDetails));
  badge.querySelector('.badge-back').setAttribute('aria-hidden',String(!showDetails));
  badge.querySelector('.badge-front').setAttribute('aria-hidden',String(showDetails));
  badge.querySelector('.flip-hint').textContent=showDetails?'flip back':'flip me';
  badge.setAttribute('aria-describedby',showDetails?'badge-details':'');
});

}

// Home section navigation
const homeBanner = document.querySelector('main > .orbit');
if (homeBanner) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const sections = [
    [homeBanner, homeBanner.getAttribute('aria-label')],
    [pick('.intro h2'), 'Designing products at Coco Grid'],
    [pick('#work-title'), 'Selected work'],
    [pick('#method-title'), 'How I work'],
    [pick('#studio-title'), 'More than screens'],
    [pick('#profile-title'), 'About me'],
    [pick('#contact h2'), 'Let’s work together']
  ];
  const bar = document.createElement('nav');
  bar.className = 'section-bar';
  bar.setAttribute('aria-label','Home sections');
  const ticks = [];
  const buttons = sections.map(([title,name],i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',name);
    const label = document.createElement('span');
    label.textContent = name;
    label.style.top = (28+i*40)+"px";
    button.append(label);
    bar.append(button);
    for (let j=0; j<(i===sections.length-1 ? 1 : 4); j++) {
      const tick = document.createElement('i');
      tick.style.top = (28 + ticks.length*10)+'px';
      tick.setAttribute('aria-hidden','true');
      ticks.push(tick);
      button.append(tick);
    }
    button.onclick = () => {
      if (phone.matches) quiet(1200);
      window.scrollTo({top:starts[i],behavior:reduced.matches?'instant':'smooth'});
    };
    return button;
  });
  bar.style.height = (56 + (ticks.length-1)*10)+'px';
  document.querySelector('main').before(bar);
  // The menu points at the same sections. It marks the current one and scrolls there smoothly.
  const links = [...document.querySelectorAll('header a[href^="#"]')].map(link => {
    const target = pick(link.hash);
    return [link,sections.findIndex(([title])=>target.contains(title) || target.id==='how-i-work' && title.id==='method-title')];
  });
  links.forEach(([link])=>link.addEventListener('click',()=>{
    // Below 1000px a section starts right at its title, so the header stays away on arrival.
    if (innerWidth<1000) quiet(1200);
    if (reduced.matches) return;
    const root = document.documentElement;
    root.style.scrollBehavior='smooth';
    setTimeout(()=>root.style.scrollBehavior='',100);
  }));
  let starts=[], active=-1, scrollPosition=0, touch=null;
  const maxTickWidth=20;

  function drawTicks(position) {
    const highlighted = reduced.matches && !touch?.moved ? active*4 : Math.round(position);
    ticks.forEach((tick,i)=>{
      const base = i%4===0 ? 14 : 6;
      const strength = Math.exp(-(((i-position)/2.2)**2));
      const width = reduced.matches
        ? (i===highlighted ? maxTickWidth : base)
        : base+(maxTickWidth-base)*strength;
      tick.style.width = width+'px';
      tick.classList.toggle('scroll-tick',i===highlighted);
    });
  }
  function track() {
    if (!starts.length) return;
    const y = scrollY;
    const previous = Math.max(0,starts.findLastIndex(top=>y>=top-1));
    const next = Math.min(previous+1,starts.length-1);
    const distance = starts[next]-starts[previous];
    const progress = distance>0 ? Math.max(0,Math.min(1,(y-starts[previous])/distance)) : 0;
    scrollPosition = (previous+progress)*4;
    const current = Math.round(scrollPosition/4);
    if(current!==active){
      active=current;
      buttons.forEach((button,i)=>{
        if(i===active) button.setAttribute('aria-current','location');
        else button.removeAttribute('aria-current');
      });
      links.forEach(([link,i])=>{
        if (!link.closest('nav')) return;
        if (i===active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }
    bar.style.setProperty('--at',scrollPosition/(ticks.length-1));
    if (!touch?.moved) drawTicks(scrollPosition);
  }
  bar.addEventListener('pointermove', event=>{
    if (event.pointerType!=='mouse' || reduced.matches) return;
    const position = (event.clientY-bar.getBoundingClientRect().top-28)/10;
    drawTicks(Math.max(0,Math.min(ticks.length-1,position)));
  });
  bar.addEventListener('pointerleave',()=>drawTicks(scrollPosition));
  bar.addEventListener('pointercancel',()=>drawTicks(scrollPosition));
  // On phones the bar rests as one line at the edge. Mouse, keyboard or touch bring the full bar.
  const line = document.createElement('b');
  line.className = 'section-line';
  bar.append(line);
  const phone = matchMedia('(max-width:767px)');
  let closing=0;
  function open(yes) {
    clearTimeout(closing);
    bar.classList.toggle('is-open',yes);
  }
  // Section names show beside the bar where there is room for them.
  function near(y) {
    const i = y===null ? -1 : Math.max(0,Math.min(buttons.length-1,Math.round((y-bar.getBoundingClientRect().top-28)/40)));
    buttons.forEach((button,n)=>button.classList.toggle('is-near',n===i));
  }
  const mouse = action => event => {if(event.pointerType==='mouse')action(event)};
  bar.addEventListener('pointerenter',mouse(()=>open(true)));
  bar.addEventListener('pointermove',mouse(event=>near(event.clientY)));
  bar.addEventListener('pointerleave',mouse(()=>{near(null);open(false)}));
  bar.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible'))open(true)});
  bar.addEventListener('focusout',()=>open(false));
  // While a finger slides, the menus stay away so nothing covers the page.
  const headers = document.querySelectorAll('.glass-header,.ui-header');
  let quietEnd=0;
  function quiet(wait) {
    clearTimeout(quietEnd);
    document.documentElement.classList.add('is-sliding');
    if (wait) quietEnd=setTimeout(()=>{
      headers.forEach(header=>header.classList.toggle('is-hidden',scrollY>100));
      document.documentElement.classList.remove('is-sliding');
    },wait);
  }
  // The page follows the finger like a normal scroll. It eases towards the finger by time,
  // not by frame, so small finger steps and slow frames don't shake it.
  let gliding=0, goal=0, spot=0, last=0;
  function glide(now) {
    const step = reduced.matches ? 1 : 1-Math.exp(-Math.min(50,now-last)/80);
    last=now;
    spot+=(goal-spot)*step;
    const done = Math.abs(goal-spot)<.5;
    if (done) spot=goal;
    window.scrollTo({top:spot,behavior:'instant'});
    gliding = done ? 0 : requestAnimationFrame(glide);
  }
  function slideTo(y) {
    const place = Math.max(0,Math.min(starts.length-1,(y-bar.getBoundingClientRect().top-28)/40));
    const from = Math.min(Math.floor(place),starts.length-2);
    goal = starts[from]+(starts[from+1]-starts[from])*(place-from);
    drawTicks(place*4);
    if (!gliding) {spot=scrollY;last=performance.now();gliding=requestAnimationFrame(glide)}
  }
  // A normal scroll or a tap somewhere else always wins.
  for (const type of ['touchstart','wheel']) {
    addEventListener(type,event=>{
      if (gliding && !bar.contains(event.target)) {cancelAnimationFrame(gliding);gliding=0}
    },{passive:true});
  }
  bar.addEventListener('touchstart',event=>{
    if (event.touches.length>1) return;
    const {clientY:y}=event.touches[0];
    touch={y,ready:!phone.matches || bar.classList.contains('is-open'),moved:false};
    open(true);
    near(y);
  },{passive:true});
  bar.addEventListener('touchmove',event=>{
    if (!touch) return;
    if (event.cancelable) event.preventDefault();
    const {clientY:y}=event.touches[0];
    if (Math.abs(y-touch.y)>6) touch.moved=true;
    if (touch.moved) {quiet();near(y);slideTo(y)}
  },{passive:false});
  function letGo(event) {
    if (!touch) return;
    // A first tap on the line only opens the bar. A tap on the open bar jumps.
    if (event.cancelable && (touch.moved || !touch.ready)) event.preventDefault();
    const wait = touch.moved || touch.ready ? 700 : 2500;
    if (touch.moved) quiet(400);
    touch=null;
    drawTicks(scrollPosition);
    clearTimeout(closing);
    closing=setTimeout(()=>{near(null);open(false)},wait);
  }
  bar.addEventListener('touchend',letGo);
  bar.addEventListener('touchcancel',letGo);
  bar.addEventListener('contextmenu',event=>{if(touch)event.preventDefault()});
  function measure() {
    const bottom=document.documentElement.scrollHeight-innerHeight;
    starts=sections.map(([title])=>{
      // How I work has its own section on phones.
      const own=title.closest('section,footer');
      const fold=own.offsetHeight ? own : pick('.process');
      return Math.min(bottom,scrollY+fold.getBoundingClientRect().top);
    });
    track();
  }
  reduced.addEventListener('change',track);
  window.addEventListener('scroll',track,{passive:true});
  window.addEventListener('resize',measure);
  new ResizeObserver(measure).observe(document.body);
  document.fonts.ready.then(measure);
  measure();
}

// The contact footer loads its physics engine when it approaches the viewport.
const playground = document.querySelector('.end-playground');
if (playground) {
  const loadFooter = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const script = document.createElement('script');
    script.src = new URL('./vendor/matter.min.js', import.meta.url).href;
    script.addEventListener('load', () => {
      document.fonts.load('700 140px "Bricolage Grotesque"').then(() => startFooter(playground, window.Matter));
    }, {once:true});
    document.head.append(script);
  }, {rootMargin:'240px'});
  loadFooter.observe(playground);
}

function startFooter(box, {Engine, Bodies, Body, Composite, Sleeping, Constraint, Vertices}) {
  const layer = box.querySelector('.end-letters');
  const measurements = box.querySelector('.end-measurements');
  const toggle = box.querySelector('.end-switch');
  const heading = box.querySelector('.end-instructions strong');
  const instructions = box.querySelector('.end-instructions p');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Phones and upright tablets: Niranjan / Reddy on two lines. Wider screens fit the full name.
  const stacked = matchMedia('(max-width:719px),(max-width:999px) and (orientation:portrait)');
  const engine = Engine.create({enableSleeping:true});
  engine.gravity.y = 1.5;
  const inset = 24;
  const frameTime = 1000 / 60;
  const fontProbe = document.createElement('canvas').getContext('2d');
  let letters = [], rows = [], width = 0, height = 0;
  let tidy = false, dropped = false, visible = false, drag = null;
  let flight = null, frame = 0, previous = 0, elapsed = 0, physicsTime = 0;
  const clamp = (value, min, max) => Math.max(min,Math.min(max,value));
  const font = size => '700 '+size+'px "Bricolage Grotesque"';
  const element = (className, parent) => {
    const node = document.createElement('div');
    node.className = className;
    parent.append(node);
    return node;
  };
  const pixels = (node, values) => {
    for (const [property,value] of Object.entries(values)) node.style[property] = value+'px';
  };

  function handles(node) {
    for (const left of ['0%','100%']) for (const top of ['0%','100%']) {
      const handle = element('end-handle',node);
      Object.assign(handle.style,{left,top});
    }
  }

  function glyphMetrics(character, size) {
    fontProbe.font = font(size);
    const metrics = fontProbe.measureText(character);
    return {
      left:metrics.actualBoundingBoxLeft,
      ascent:metrics.actualBoundingBoxAscent,
      width:metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight,
      height:metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
    };
  }

  function createGlyph(character, size, x, y) {
    const metrics = glyphMetrics(character,size);
    const canvas = document.createElement('canvas');
    const resolution = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.ceil(metrics.width*resolution);
    canvas.height = Math.ceil(metrics.height*resolution);
    const context = canvas.getContext('2d',{willReadFrequently:true});
    context.scale(resolution,resolution);
    context.font = font(size);
    context.fillStyle = '#18181d';
    context.fillText(character,metrics.left,metrics.ascent);
    const ink = context.getImageData(0,0,canvas.width,canvas.height).data;
    // One convex outline per glyph keeps contacts stable as a curved edge rolls.
    const points=[];
    for(let row=0;row<canvas.height;row++){
      let first=-1,last=-1;
      for(let col=0;col<canvas.width;col++){
        if(ink[(row*canvas.width+col)*4+3]<100) continue;
        if(first<0) first=col;
        last=col;
      }
      if(first<0) continue;
      for(const px of [first,last+1]) for(const py of [row,row+1]){
        points.push({x:px/resolution-metrics.width/2,y:py/resolution-metrics.height/2});
      }
    }
    const hull=Vertices.hull(points);
    const centre=Vertices.centre(hull);
    const body=Bodies.fromVertices(x+centre.x,y+centre.y,[hull],{
      restitution:.25,friction:.5,frictionAir:.012,density:.0012,sleepThreshold:45
    });
    Body.setCentre(body,{x,y});
    Composite.add(engine.world,body);
    const node = element('end-letter',layer);
    pixels(node,{width:metrics.width,height:metrics.height});
    node.append(canvas);
    handles(element('end-letter-outline',node));
    const letter = {body,node,...metrics,target:null};
    node.addEventListener('pointerdown',event=>grab(event,letter));
    return letter;
  }

  function render() {
    for (const {body,node,width,height} of letters) {
      node.style.transform = 'translate3d('+(body.position.x-width/2)+'px,'+
        (body.position.y-height/2)+'px,0) rotate('+body.angle+'rad)';
    }
  }

  // Guard against fast throws crossing a wall. Normal contacts use Matter alone.
  function inside({body}) {
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const {x,y} of body.vertices){
      left=Math.min(left,x);
      right=Math.max(right,x);
      top=Math.min(top,y);
      bottom=Math.max(bottom,y);
    }
    const dx=Math.max(0,inset-left)+Math.min(0,width-inset-right);
    const dy=Math.max(0,inset-top)+Math.min(0,height-inset-bottom);
    if(dx || dy) Body.translate(body,{x:dx,y:dy});
  }

  // On two lines the name and its frame stay between the two lines of instructions and the bottom edge.
  const framePad=()=>stacked.matches?10:16;
  function nameSpace() {
    if(!stacked.matches) return {top:0,height};
    const note=box.querySelector('.end-instructions');
    const line=parseFloat(getComputedStyle(instructions).lineHeight)||20;
    const top=note.offsetTop+line*2+8+framePad();
    return {top,height:Math.max(40,height-top-framePad()-12)};
  }

  function makeRows() {
    const textRows=stacked.matches?['Niranjan','Reddy']:['Niranjan Reddy'];
    const gap=stacked.matches?8:16;
    const wordGap=48;
    const entries=textRows.map(text=>Array.from(text.replace(' ','')).map((character,i)=>({
      character,gap:i===0?0:(!stacked.matches && i===8?wordGap:gap)
    })));
    const atFullSize=entries.map(row=>row.map(item=>glyphMetrics(item.character,140)));
    const lineInk=atFullSize.map(row=>Math.max(...row.map(item=>item.ascent))+Math.max(...row.map(item=>item.height-item.ascent)));
    const tallest=stacked.matches?(nameSpace().height-14)*140/lineInk.reduce((sum,item)=>sum+item,0):Math.max(140,width*.118);
    const maxFont=Math.min(tallest,...entries.map((row,i)=>{
      const gaps=row.reduce((sum,item)=>sum+item.gap,0);
      const ink=atFullSize[i].reduce((sum,item)=>sum+item.width,0);
      return Math.max(1,width-2*inset-gaps)*140/ink;
    }));
    return entries.map(row=>{
      const glyphs=row.map(item=>({...item,...glyphMetrics(item.character,maxFont),size:maxFont}));
      return {
        glyphs,
        width:glyphs.reduce((sum,item)=>sum+item.width+item.gap,0),
        ascent:Math.max(...glyphs.map(item=>item.ascent)),
        descent:Math.max(...glyphs.map(item=>item.height-item.ascent))
      };
    });
  }

  function layout() {
    const oldWidth=width, oldHeight=height;
    width=box.clientWidth;
    height=box.clientHeight;
    if(!width || !height || (oldWidth===width && oldHeight===height && letters.length)) return;
    const previousLetters=letters.map(({body})=>({
      x:body.position.x/oldWidth,y:body.position.y/oldHeight,angle:body.angle
    }));
    release(null,false);
    flight=null;
    Composite.clear(engine.world,false);
    layer.replaceChildren();
    letters=[];
    const plans=makeRows(),rowGap=stacked.matches?14:20;
    const nameHeight=plans.reduce((sum,row)=>sum+row.ascent+row.descent,0)+rowGap*(plans.length-1);
    const space=nameSpace();
    let rowY=space.top+(space.height-nameHeight)/2;
    rows=plans.map(plan=>{
      let left=(width-plan.width)/2;
      const group=plan.glyphs.map(glyph=>{
        left+=glyph.gap;
        const x=left+glyph.width/2;
        const y=rowY+plan.ascent-glyph.ascent+glyph.height/2;
        const letter=createGlyph(glyph.character,glyph.size,x,y);
        letter.target={x,y};
        left+=glyph.width;
        const old=previousLetters[letters.length];
        letters.push(letter);
        if(!tidy && old && dropped && !reduced.matches){
          Body.setPosition(letter.body,{x:old.x*width,y:old.y*height});
          Body.setAngle(letter.body,old.angle);
          inside(letter);
        }
        return letter;
      });
      rowY+=plan.ascent+plan.descent+rowGap;
      return group;
    });
    const wall={isStatic:true,friction:.5};
    const edge=inset+1-50;
    Composite.add(engine.world,[
      Bodies.rectangle(width/2,height-edge,width+200,100,wall),
      Bodies.rectangle(width/2,edge,width+200,100,wall),
      Bodies.rectangle(edge,height/2,100,height+200,wall),
      Bodies.rectangle(width-edge,height/2,100,height+200,wall)
    ]);
    if(tidy) showMeasurements();
    else if(reduced.matches) makePile(false);
    else if(!dropped) prepareDrop();
    render();
    wake();
  }

  function prepareDrop() {
    letters.forEach((letter,i)=>{
      const {body,target,height:letterHeight}=letter;
      Body.setPosition(body,{x:target.x+(i%2?6:-6),y:inset+letterHeight/2+12+(i%4)*12});
      Body.setAngle(body,(i%3-1)*.17);
      Body.setVelocity(body,{x:(i*5%7-3)*.85,y:0});
      Body.setAngularVelocity(body,(i*11%7-3)*.026);
      inside(letter);
    });
  }

  function makePile(moving) {
    measurements.classList.remove('is-visible');
    letters.forEach((letter,i)=>{
      const {body,target,height:letterHeight}=letter;
      const angle=(i%2?1:-1)*(.13+Math.random()*.65);
      if(moving){
        Sleeping.set(body,false);
        Body.setVelocity(body,{x:(Math.random()-.5)*5,y:-6-Math.random()*4});
        Body.setAngularVelocity(body,(Math.random()-.5)*.12);
      }else{
        Body.setPosition(body,{x:target.x,y:height-inset-letterHeight/2-(i%3)*7});
        Body.setAngle(body,angle);
        Body.setVelocity(body,{x:0,y:0});
        Body.setAngularVelocity(body,0);
        inside(letter);
      }
    });
  }

  function tag(value,x,y) {
    const node=element('end-tag',measurements);
    node.textContent=Math.round(value);
    pixels(node,{left:x,top:y});
  }
  function mark(className,left,top,width,height) {
    const node=element(className,measurements);
    pixels(node,{left,top,width,height});
    return node;
  }

  function showMeasurements() {
    measurements.replaceChildren();
    const left=Math.min(...letters.map(l=>l.target.x-l.width/2))-framePad();
    const right=Math.max(...letters.map(l=>l.target.x+l.width/2))+framePad();
    const top=Math.min(...letters.map(l=>l.target.y-l.height/2))-framePad();
    const bottom=Math.max(...letters.map(l=>l.target.y+l.height/2))+framePad();
    handles(mark('end-measure-box',left,top,right-left,bottom-top));
    rows.forEach(row=>{
      const rowTop=stacked.matches?Math.min(...row.map(l=>l.target.y-l.height/2))-4:top;
      const rowBottom=stacked.matches?Math.max(...row.map(l=>l.target.y+l.height/2))+4:bottom;
      row.slice(1).forEach((letter,i)=>{
        const start=row[i].target.x+row[i].width/2;
        const gap=letter.target.x-letter.width/2-start;
        mark('end-gap',start,rowTop,gap,rowBottom-rowTop);
        if(!stacked.matches) tag(gap,start+gap/2,bottom+20);
      });
    });
    if(!stacked.matches){
      mark('end-guide',0,height/2,left,1);
      mark('end-guide',right,height/2,width-right,1);
      mark('end-guide',width/2,0,1,top);
      mark('end-guide',width/2,bottom,1,height-bottom);
      tag(left,left/2,height/2);
      tag(width-right,(right+width)/2,height/2);
      tag(top,width/2,top/2);
      tag(height-bottom,width/2,(bottom+height)/2);
    }
    measurements.classList.add('is-visible');
  }

  function land(letter) {
    Body.setPosition(letter.body,letter.target);
    Body.setAngle(letter.body,0);
    Body.setVelocity(letter.body,{x:0,y:0});
    Body.setAngularVelocity(letter.body,0);
  }

  function flyToLayout(group, stagger) {
    measurements.classList.remove('is-visible');
    if(reduced.matches){
      group.forEach(land);
      flight=null;
      showMeasurements();
      render();
    }else{
      elapsed=0;
      flight=group.map(({body,target},i)=>({
        body,target,start:{...body.position},angle:Math.atan2(Math.sin(body.angle),Math.cos(body.angle)),delay:stagger*i
      }));
      wake();
    }
  }

  function overshoot(progress) {
    // Invert x for cubic-bezier(.34, 1.4, .64, 1) and evaluate y.
    let low=0, high=1;
    for(let i=0;i<12;i++){
      const t=(low+high)/2, inverse=1-t;
      const x=3*inverse*inverse*t*.34+3*inverse*t*t*.64+t**3;
      if(x<progress) low=t; else high=t;
    }
    const t=(low+high)/2, inverse=1-t;
    return 3*inverse*inverse*t*1.4+3*inverse*t*t+t**3;
  }

  toggle.onclick=()=>{
    release(null,false);
    tidy=!tidy;
    dropped=true;
    toggle.setAttribute('aria-checked',String(tidy));
    heading.textContent=tidy?'Then I tidy it up.':'Every project starts like this.';
    instructions.textContent=tidy?'Switch it off to break it again.':'Grab a letter and throw it. Then switch on Auto layout.';
    if(tidy) flyToLayout(letters,28);
    else {
      flight=null;
      makePile(!reduced.matches);
      render();
      wake();
    }
  };

  function grab(event,letter) {
    if(reduced.matches || drag || flight || event.button!==0) return;
    event.preventDefault();
    const rect=box.getBoundingClientRect();
    const x=event.clientX-rect.left-box.clientLeft;
    const y=event.clientY-rect.top-box.clientTop;
    drag={letter,id:event.pointerId,x,y,offsetX:letter.body.position.x-x,offsetY:letter.body.position.y-y,
      last:event.timeStamp,vx:0,vy:0};
    dropped=true;
    Sleeping.set(letter.body,false);
    if(!tidy){
      drag.spring=Constraint.create({
        pointA:{x,y},bodyB:letter.body,pointB:{x:-drag.offsetX,y:-drag.offsetY},
        length:0,stiffness:.12,damping:.12
      });
      Composite.add(engine.world,drag.spring);
    }
    letter.node.classList.add('is-held');
    letter.node.setPointerCapture(event.pointerId);
    measurements.classList.remove('is-visible');
    wake();
  }

  function move(event) {
    if(!drag || event.pointerId!==drag.id) return;
    const rect=box.getBoundingClientRect();
    const x=event.clientX-rect.left-box.clientLeft, y=event.clientY-rect.top-box.clientTop;
    if(drag.spring) drag.spring.pointA={x:clamp(x,inset,width-inset),y:clamp(y,inset,height-inset)};
    const dt=Math.max(8,event.timeStamp-drag.last);
    drag.vx=(x-drag.x)*frameTime/dt;
    drag.vy=(y-drag.y)*frameTime/dt;
    Object.assign(drag,{x,y,last:event.timeStamp});
  }

  function release(event,animate=true,throwLetter=false) {
    if(!drag || (event && event.pointerId!==drag.id)) return;
    const {letter,id,vx,vy,last}=drag;
    if(drag.spring) Composite.remove(engine.world,drag.spring);
    drag=null;
    letter.node.classList.remove('is-held');
    if(letter.node.hasPointerCapture(id)) letter.node.releasePointerCapture(id);
    if(!animate) return;
    if(tidy) flyToLayout([letter],0);
    else {
      const speed=throwLetter && event.timeStamp-last<100?Math.hypot(vx,vy):0;
      const scale=speed?Math.min(1,26/speed):0;
      Sleeping.set(letter.body,false);
      Body.setVelocity(letter.body,{x:vx*scale,y:vy*scale});
      Body.setAngularVelocity(letter.body,clamp(vx*scale*.009,-.22,.22));
      wake();
    }
  }

  layer.addEventListener('pointermove',move);
  window.addEventListener('pointerup',event=>release(event,true,true));
  window.addEventListener('pointercancel',event=>release(event));
  layer.addEventListener('lostpointercapture',event=>release(event));
  window.addEventListener('blur',()=>release());
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) pause();
    else wake();
  });

  function pause() {
    release(null,false);
    if(tidy && !flight) {
      letters.forEach(land);
      showMeasurements();
      render();
    }
    cancelAnimationFrame(frame);
    frame=0;
    previous=0;
    physicsTime=0;
  }

  function wake() {
    if(!frame && visible && !document.hidden && !reduced.matches) frame=requestAnimationFrame(update);
  }

  function update(now) {
    frame=0;
    if(!visible || document.hidden || reduced.matches) return;
    const dt=previous?Math.min(34,now-previous):frameTime;
    previous=now;
    if(flight){
      elapsed+=dt;
      let done=true;
      for(const {body,start,target,angle,delay} of flight){
        const progress=clamp((elapsed-delay)/520,0,1);
        const t=progress===0||progress===1?progress:overshoot(progress);
        Body.setPosition(body,{x:start.x+(target.x-start.x)*t,y:start.y+(target.y-start.y)*t});
        Body.setAngle(body,angle*(1-t));
        if(progress<1) done=false;
      }
      letters.forEach(letter=>inside(letter));
      if(done){
        flight=null;
        letters.forEach(land);
        showMeasurements();
      }
    }else{
      if(drag && tidy){
        const {letter,x,y,offsetX,offsetY}=drag;
        Body.setPosition(letter.body,{x:x+offsetX,y:y+offsetY});
        inside(letter);
      }
      if(!tidy){
        const step=frameTime/2;
        physicsTime+=dt;
        while(physicsTime>=step){
          for(const {body} of letters){
            const speed=Math.hypot(body.velocity.x,body.velocity.y);
            if(speed>26) Body.setVelocity(body,{x:body.velocity.x*26/speed,y:body.velocity.y*26/speed});
          }
          Engine.update(engine,step);
          letters.forEach(inside);
          physicsTime-=step;
        }
      }
    }
    render();
    if(flight || drag || (!tidy && letters.some(({body})=>!body.isSleeping))) wake();
    else {previous=0;physicsTime=0}
  }

  new ResizeObserver(layout).observe(box);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){
      dropped=true;
      wake();
    }else pause();
  }).observe(box);
  reduced.addEventListener('change',()=>{
    pause();
    flight=null;
    if(tidy){
      letters.forEach(land);
      showMeasurements();
    }else if(reduced.matches) makePile(false);
    else letters.forEach(({body})=>Sleeping.set(body,false));
    render();
    wake();
  });
  layout();
  box.classList.add('is-ready');
  toggle.disabled=false;
}
