const localFiles=location.protocol==='file:'
const siteRoot=new URL('.',document.currentScript.src)
const currentRoute='/'+location.pathname.slice(siteRoot.pathname.length).replace(/index.html$/,'')
function pageLink(route){
 if(!localFiles)return new URL(route.slice(1),siteRoot).href
 const [path,fragment]=route.split('#')
 return new URL(path.slice(1).replace(/\/?$/,'/').replace(/^\//,'')+'index.html',siteRoot).href+(fragment?'#'+fragment:'')
}
if(localFiles)document.querySelectorAll('a[href^="/"]').forEach(a=>a.href=pageLink(a.getAttribute('href')))
const q=s=>document.querySelector(s), dialog=q('dialog'),input=q('dialog input'),list=q('#results')
const saved=()=>JSON.parse(localStorage.lumea||'[]')
function show(mode){
 input.hidden=mode!='Recherche'
 q('#title').textContent=mode
 input.value=''
 function render(){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 list.innerHTML=Object.entries(pages).filter(([url,name])=>mode=='Mes favoris'?saved().includes(url):mode=='Menu'?nav.includes(url):norm(name).includes(norm(input.value))).map(([u,n])=>'<a href="'+pageLink(u)+'">'+n+'</a>').join('')||(mode=='Mes favoris'?'Ajoutez un masque depuis sa fiche pour le retrouver ici.':'Aucun résultat.')
 }
 input.oninput=render;render();dialog.showModal();if(!input.hidden)input.focus()
}
function favorite(btn){
 let a=saved(),u=currentRoute
 a=a.includes(u)?a.filter(x=>x!=u):[...a,u];localStorage.lumea=JSON.stringify(a);updateCount();label(btn)
}
function label(btn){btn.textContent=saved().includes(currentRoute)?'Retirer des favoris':'Ajouter aux favoris'}
if(q('#fav'))label(q('#fav'))
function filter(v){document.querySelectorAll('[data-tech]').forEach(el=>el.hidden=!el.dataset.tech.includes(v))}
document.querySelectorAll('[data-url]').forEach(button=>{
 const url=button.dataset.url
 const refresh=()=>button.setAttribute('aria-pressed',saved().includes(url))
 button.onclick=()=>{
  const values=saved()
  localStorage.lumea=JSON.stringify(values.includes(url)?values.filter(x=>x!==url):[...values,url])
  updateCount()
  document.querySelectorAll('[data-url]').forEach(other=>{
   if(other.dataset.url===url)other.setAttribute('aria-pressed',!values.includes(url))
  })
 }
 refresh()
 window.addEventListener('pageshow',refresh)
})

// Les cartes restent accessibles sans JavaScript dans leur grille initiale.
if ('IntersectionObserver' in window && document.querySelector('.home .range, .home #lab')) {
 const zoomObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   entry.target.classList.toggle('in-view',entry.intersectionRatio>=0.6)
  }
 },{threshold:0.6})
 document.querySelectorAll('.home .range .packshot, .home #lab').forEach(image=>zoomObserver.observe(image))
}

document.querySelectorAll('.home main .catalog,.home main .lights,.home main .examples').forEach(track=>{
 const section=track.closest('section')
 const title=section.getAttribute('aria-label') || section.querySelector('h2').textContent
 const rail=document.createElement('div')
 rail.className='rail'+(track.classList.contains('lights')?' light':'')
 track.before(rail)
 rail.append(track)
 track.classList.add('track')
 track.tabIndex=0
 track.setAttribute('role','region')
 track.setAttribute('aria-label',title)
 const products=section.classList.contains("range")
 let slides=[...track.children]
 if(products){
  const filters=document.createElement('div')
  filters.className='brand-filters'
  filters.setAttribute('role','group')
  filters.setAttribute('aria-label','Filtrer par marque')
  const models=slides
  for(const label of ['Tous','Luméa Lab','Omnilux']){
   const button=document.createElement('button')
   button.textContent=label
   button.setAttribute('aria-pressed',label==='Tous')
   button.onclick=()=>{
    for(const option of filters.children)option.setAttribute('aria-pressed',option===button)
    slides=models.filter(model=>{
     const brand=model.querySelector('.panel')?'Luméa Lab':'Omnilux'
     model.hidden=label!=='Tous' && label!==brand
     return !model.hidden
    })
    track.scrollLeft=0
    update()
   }
   filters.append(button)
  }
  rail.before(filters)
 }
 const arrows=[-1,1].map(dir=>{
  const btn=document.createElement('button')
  btn.className='step '+(dir<0?'prev':'next')
  btn.setAttribute('aria-label',title+' · '+(dir<0?'Précédent':'Suivant'))
  btn.onclick=()=>move(dir)
  rail.append(btn)
  return btn
 })
 const meter=document.createElement('div')
 meter.className='meter'
 const bar=document.createElement('i')
 meter.append(bar)
 rail.append(meter)
 function positions(){
  const limit=track.scrollWidth-track.clientWidth
  const start=slides[0].offsetLeft
  return [...new Set(slides.map(el=>Math.min(limit,el.offsetLeft-start)))]
 }
 function nearest(points){
  return points.reduce((a,b)=>Math.abs(b-track.scrollLeft)<Math.abs(a-track.scrollLeft)?b:a)
 }
 function update(){
  const limit=track.scrollWidth-track.clientWidth
  rail.classList.toggle('static',limit<=1)
  arrows[0].disabled=track.scrollLeft<1
  arrows[1].disabled=track.scrollLeft>=limit-1
  bar.style.width=100*track.clientWidth/track.scrollWidth+'%'
  bar.style.transform='translateX('+100*track.scrollLeft/track.clientWidth+'%)'

 }
 function move(dir){
  const points=positions()
  const i=points.indexOf(nearest(points))
  const target=Math.max(0,Math.min(points.length-1,i+dir))
  track.scrollTo({left:points[target],behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  update()
 }
 track.addEventListener('keydown',e=>{
  if(e.target.type==='range')return
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   move(e.key==='ArrowRight'?1:-1)
  }
 })
 track.addEventListener('scroll',update,{passive:true})
 new ResizeObserver(update).observe(track)
 update()
})

const header=q('header'),menuPanel=q('#mega'),menuButton=q('header .mobile')
const categories=header.querySelectorAll('[data-group]')
let activeGroup='0',hoverTimer
function setMenu(id){
 clearTimeout(hoverTimer)
 const visible=id!==null
 if(visible)activeGroup=id
 menuPanel.hidden=!visible
 menuButton.setAttribute('aria-expanded',String(visible))
 menuButton.setAttribute('aria-label',visible?'Fermer le menu':'Menu')
 categories.forEach(el=>el.setAttribute('aria-expanded',String(el.dataset.group===id)))
 menuPanel.querySelectorAll('.group').forEach(el=>el.hidden=el.id!=='group-'+id)
}
menuButton.removeAttribute('onclick')
menuButton.setAttribute('aria-controls','mega')
setMenu(null)
categories.forEach(el=>{
 el.onclick=()=>setMenu(el.dataset.group)
 el.onpointerenter=e=>{
  if(e.pointerType!=='mouse')return
  clearTimeout(hoverTimer)
  hoverTimer=setTimeout(()=>setMenu(el.dataset.group),130)
 }
 el.onpointerleave=()=>clearTimeout(hoverTimer)
})
header.querySelectorAll('nav a').forEach(el=>el.onpointerenter=()=>setMenu(null))
header.onpointerleave=e=>{
 if(e.pointerType==='mouse'&&!menuPanel.contains(document.activeElement))setMenu(null)
}
document.addEventListener('click',e=>{
 if(!header.contains(e.target)||e.target.closest('a,.tools button:not(.mobile)'))setMenu(null)
})
document.addEventListener('focusin',e=>{if(!header.contains(e.target))setMenu(null)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!menuPanel.hidden){setMenu(null);menuButton.focus()}
})

const shareURL=localFiles?'https://lumea-lab-led.verbalbee256.chatgpt.site'+currentRoute:location.href
const encodedURL=encodeURIComponent(shareURL)
q('#mailLink').href='mailto:?subject='+encodeURIComponent(document.title)+'&body='+encodedURL
q('#facebookLink').href='https://www.facebook.com/sharer/sharer.php?u='+encodedURL
q('#xLink').href='https://twitter.com/intent/tweet?url='+encodedURL
q('#copyLink').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(shareURL)
  q('#copyStatus').textContent='Lien copié'
  setTimeout(()=>q('#copyStatus').textContent='',2500)
 }catch{window.prompt('Copier ce lien',shareURL)}
}

if(q('#avant-apres')){
 const track=q('.examples')
 for(const arrow of track.parentElement.querySelectorAll('.step')){
  let timer
  arrow.addEventListener('pointerenter',event=>{
   if(event.pointerType!=='mouse' || event.buttons || !matchMedia('(max-width:700px)').matches)return
   timer=setTimeout(()=>arrow.click(),300)
  })
  for(const name of ['pointerleave','pointerdown','pointercancel','click']){
   arrow.addEventListener(name,()=>clearTimeout(timer))
  }
 }
 track.addEventListener('input',e=>{
  if(e.target.type==='range')e.target.parentElement.style.setProperty('--split',e.target.value+'%')
 })

}

const departments=menuPanel.querySelectorAll('.departments button')
departments.forEach(button=>{
 function select(){
  departments.forEach(item=>{
   const active=item===button
   item.setAttribute('aria-pressed',String(active))
   document.getElementById(item.getAttribute('aria-controls')).hidden=!active
  })
 }
 button.onclick=select
 button.onpointerenter=e=>{if(e.pointerType==='mouse')select()}
})

const scienceControls=document.querySelector('#lab .science-controls')
if(scienceControls){
 const banner=scienceControls.closest('section')
 const photo=banner.querySelector('.science-image')
 const [diodes,mask,next]=scienceControls.children
 function showMask(active){
  banner.classList.toggle('show-mask',active)
  photo.setAttribute('aria-label',active?'Masque blanc éclairé en rouge':'Diodes rouges à l’intérieur du masque LED')
  diodes.setAttribute('aria-pressed',!active)
  mask.setAttribute('aria-pressed',active)
 }
 diodes.onclick=()=>showMask(false)
 mask.onclick=()=>showMask(true)
 next.onclick=()=>showMask(!banner.classList.contains('show-mask'))
 scienceControls.hidden=false
}

const ritualBanner=document.querySelector('.home #rituel')
if(ritualBanner){
 const mobile=matchMedia('(max-width:700px)')
 const steps=[...ritualBanner.querySelectorAll('h3')]
 const controls=document.createElement('div')
 controls.className='ritual-controls'
 const next=document.createElement('button')
 let current=0
 function renderStep(index){
  current=(index+steps.length)%steps.length
  ritualBanner.dataset.step=current
  steps.forEach((heading,i)=>{
   heading.hidden=heading.nextElementSibling.hidden=mobile.matches && i!==current
   controls.children[i].setAttribute('aria-pressed',i===current)
  })
 }
 steps.forEach((heading,i)=>{
  const button=document.createElement('button')
  button.setAttribute('aria-label',heading.textContent)
  button.onclick=()=>renderStep(i)
  controls.append(button)
 })
 next.setAttribute('aria-label','Étape suivante')
 next.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 6 7-6 7"/></svg>'
 next.onclick=()=>renderStep(current+1)
 controls.append(next)
 ritualBanner.append(controls)
 ritualBanner.firstElementChild.setAttribute('aria-live','polite')
 mobile.addEventListener('change',()=>renderStep(current))
 renderStep(0)
 let start
 ritualBanner.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
 ritualBanner.addEventListener('touchend',e=>{
  if(!mobile.matches || !start)return
  const dx=start.clientX-e.changedTouches[0].clientX
  if(Math.abs(dx)>Math.max(45,Math.abs(start.clientY-e.changedTouches[0].clientY)))renderStep(current+Math.sign(dx))
 })
}

// Menu tactile construit à partir des liens de la navigation principale.
const mobileLayout=matchMedia('(max-width:700px)')
const drawer=document.createElement('dialog')
drawer.id='mobile-menu'
drawer.setAttribute('aria-label','Menu principal')
drawer.innerHTML=`
 <button class="dismiss" aria-label="Fermer le menu" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button>
 <label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
 <input type="search" aria-label="Rechercher sur le site" placeholder="Que cherches-tu aujourd’hui ?"></label>
 <div class="mobile-links"></div><div class="matches" aria-live="polite" hidden></div>`
document.body.append(drawer)
const mobileLinks=drawer.querySelector('.mobile-links')
function menuFold(parent,title){
 const fold=document.createElement('details')
 const summary=document.createElement('summary')
 summary.textContent=title
 fold.append(summary)
 parent.append(fold)
 return fold
}
for(const group of menuPanel.querySelectorAll('.group')){
 const fold=menuFold(mobileLinks,menuPanel.querySelector('[aria-controls="'+group.id+'"]').textContent)
 fold.name='mobile-section'
 fold.open=group.classList.contains('shop')
 const box=document.createElement('div')
 fold.append(box)
 const pictures=group.querySelector('.menu-pics').cloneNode(true)
 pictures.querySelector('strong').remove()
 box.append(pictures)
 const shop=group.classList.contains('shop')
 const topics=group.querySelectorAll(shop?'.topics section':'.topics > div')
 for(const topic of topics){
  const sub=menuFold(box,topic.querySelector('strong').textContent)
  for(const link of topic.querySelectorAll(shop?':scope > div:first-of-type a':'a'))sub.append(link.cloneNode(true))
 }
 if(shop)box.append(group.querySelector('.departments a').cloneNode(true))
}
for(const link of menuPanel.querySelectorAll('.shortcuts a'))mobileLinks.append(link.cloneNode(true))
const mobileSearch=drawer.querySelector('input')
const matches=drawer.querySelector('.matches')
mobileSearch.oninput=()=>{
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const term=normalize(mobileSearch.value.trim())
 mobileLinks.hidden=!!term
 matches.hidden=!term
 matches.replaceChildren()
 if(!term)return
 for(const [url,name] of Object.entries(pages)){
  if(!normalize(name).includes(term))continue
  const link=document.createElement('a')
  link.href=pageLink(url)
  link.textContent=name
  matches.append(link)
 }
 if(!matches.childElementCount)matches.textContent='Aucun résultat.'
}
drawer.querySelector('.dismiss').onclick=()=>drawer.close()
drawer.addEventListener('click',e=>{if(e.target.closest('a'))drawer.close()})
drawer.onclose=()=>menuButton.setAttribute('aria-expanded','false')
function syncMobileMenu(){
 if(drawer.open)drawer.close()
 setMenu(null)
 menuButton.setAttribute('aria-controls',mobileLayout.matches?drawer.id:menuPanel.id)
}
mobileLayout.onchange=syncMobileMenu
syncMobileMenu()
menuButton.onclick=()=>{
 if(!mobileLayout.matches)return setMenu(menuPanel.hidden?activeGroup:null)
 mobileSearch.value=''
 mobileSearch.oninput()
 drawer.showModal()
 drawer.scrollTop=0
 menuButton.setAttribute('aria-expanded','true')
}

// Raccourcis de la barre de navigation.
const bag=header.querySelector('[aria-label="Mes favoris"]')
const spaceButton=document.createElement('button')
spaceButton.className='personal-space'
spaceButton.setAttribute('aria-label','Mon espace')
spaceButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6.5" r="4.3"/><path d="M3.5 22a8.6 8.6 0 0 1 17 0"/></svg>'
bag.before(spaceButton)
bag.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.5h17V22h-17zM8 6.5a4 4 0 0 1 8 0"/></svg><span class="saved-count"></span>'
function updateCount(){
 const count=saved().length
 bag.lastElementChild.textContent=count||''
 bag.title='Mes favoris ('+count+')'
}
updateCount()
window.addEventListener('pageshow',updateCount)
window.addEventListener('storage',updateCount)
spaceButton.onclick=()=>{
 input.hidden=true
 q('#title').textContent='Mon espace'
 list.replaceChildren()
 const favorites=document.createElement('button')
 favorites.textContent='Mes favoris ('+saved().length+')'
 favorites.onclick=()=>show('Mes favoris')
 list.append(favorites)
 for(const [url,label] of [['/guides/comparatifs/','Comparer les modèles'],['/contact/','Nous contacter']]){
  const link=document.createElement('a')
  link.href=pageLink(url)
  link.textContent=label
  list.append(link)
 }
 dialog.showModal()
}
