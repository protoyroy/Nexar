(()=>{
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], body=document.body;
 const progress=$('#progressBar'), header=$('.site-header'), topBtn=$('#backTop'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const scrollState=()=>{header?.classList.toggle('scrolled',scrollY>25);const h=document.documentElement.scrollHeight-innerHeight; if(progress)progress.style.width=`${h?Math.min(100,scrollY/h*100):0}%`;topBtn?.classList.toggle('show',scrollY>500)};addEventListener('scroll',scrollState,{passive:true});scrollState();
 topBtn?.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
 const menuBtn=$('.menu-toggle');menuBtn?.addEventListener('click',()=>{const open=!body.classList.contains('menu-open');body.classList.toggle('menu-open',open);menuBtn.setAttribute('aria-expanded',String(open))});
 $$('.nav-drop>button').forEach(btn=>btn.addEventListener('click',e=>{if(innerWidth<981){e.preventDefault();const p=btn.parentElement;p.classList.toggle('open');btn.setAttribute('aria-expanded',String(p.classList.contains('open')))}}));
 $$('.primary-nav a').forEach(a=>a.addEventListener('click',()=>body.classList.remove('menu-open')));
 const themeBtn=$('#themeToggle');const saved=localStorage.getItem('nexar-theme')||'light';body.dataset.theme=saved;const syncTheme=()=>{if(themeBtn)themeBtn.textContent=body.dataset.theme==='dark'?'☀':'☾'};syncTheme();themeBtn?.addEventListener('click',()=>{body.dataset.theme=body.dataset.theme==='dark'?'light':'dark';localStorage.setItem('nexar-theme',body.dataset.theme);syncTheme()});
 if('IntersectionObserver'in window){const ro=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{threshold:.12});$$('.reveal').forEach(el=>ro.observe(el));
 const co=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,target=+el.dataset.counter||0,duration=1450,start=performance.now(),suffix=el.dataset.suffix||'';const tick=n=>{const p=Math.min(1,(n-start)/duration),v=Math.round(target*(1-Math.pow(1-p,3)));el.textContent=((target>=1900&&target<=2100)?String(v):v.toLocaleString('en-AU'))+suffix;if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick);co.unobserve(el)}),{threshold:.55});$$('[data-counter]').forEach(el=>co.observe(el));}else{$$('.reveal').forEach(el=>el.classList.add('in'))}
 // 3D hover cards
 if(matchMedia('(pointer:fine)').matches&&!reduce.matches){$$('[data-tilt]').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(900px) rotateX(${-y*6}deg) rotateY(${x*7}deg) translateY(-5px)`});card.addEventListener('pointerleave',()=>card.style.transform='')})}
 // Parallax backgrounds
 if(!reduce.matches){addEventListener('scroll',()=>{$$('.hero-bg:not(.services-static-bg)').forEach(bg=>{bg.style.backgroundPosition=`center calc(50% + ${scrollY*.035}px)`})},{passive:true})}
 // partner carousel: auto motion + manual arrows/drag/touch/trackpad
 const partnerViewport=$('#partnerViewport'),partnerTrack=$('#partnerTrack');
 let partnerAutoFrame=0,partnerPausedUntil=0,dragging=false,dragStartX=0,dragStartScroll=0;
 const partnerHalf=()=>partnerTrack?partnerTrack.scrollWidth/2:0;
 const normalizePartner=()=>{if(!partnerViewport)return;const half=partnerHalf();if(!half)return;if(partnerViewport.scrollLeft>=half)partnerViewport.scrollLeft-=half;else if(partnerViewport.scrollLeft<0)partnerViewport.scrollLeft+=half};
 const pausePartner=(ms=1400)=>{partnerPausedUntil=performance.now()+ms};
 const partnerTick=now=>{if(partnerViewport&&!reduce.matches&&!dragging&&now>partnerPausedUntil){partnerViewport.scrollLeft+=0.62;normalizePartner()}partnerAutoFrame=requestAnimationFrame(partnerTick)};
 if(partnerViewport){
   partnerViewport.scrollLeft=1;
   partnerAutoFrame=requestAnimationFrame(partnerTick);
   $('#partnerPrev')?.addEventListener('click',()=>{pausePartner(1800);partnerViewport.scrollBy({left:-260,behavior:'smooth'})});
   $('#partnerNext')?.addEventListener('click',()=>{pausePartner(1800);partnerViewport.scrollBy({left:260,behavior:'smooth'})});
   partnerViewport.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>0||e.shiftKey){pausePartner(1800);normalizePartner()}},{passive:true});
   partnerViewport.addEventListener('pointerdown',e=>{dragging=true;dragStartX=e.clientX;dragStartScroll=partnerViewport.scrollLeft;partnerViewport.classList.add('is-dragging');partnerViewport.setPointerCapture?.(e.pointerId);pausePartner(2200)});
   partnerViewport.addEventListener('pointermove',e=>{if(!dragging)return;partnerViewport.scrollLeft=dragStartScroll-(e.clientX-dragStartX);normalizePartner()});
   const endPartnerDrag=e=>{if(!dragging)return;dragging=false;partnerViewport.classList.remove('is-dragging');try{partnerViewport.releasePointerCapture?.(e.pointerId)}catch(_){}pausePartner(1000);normalizePartner()};
   partnerViewport.addEventListener('pointerup',endPartnerDrag);partnerViewport.addEventListener('pointercancel',endPartnerDrag);partnerViewport.addEventListener('pointerleave',e=>{if(dragging)endPartnerDrag(e)});
   partnerViewport.addEventListener('scroll',()=>normalizePartner(),{passive:true});
   partnerViewport.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();pausePartner(1500);partnerViewport.scrollBy({left:-220,behavior:'smooth'})}if(e.key==='ArrowRight'){e.preventDefault();pausePartner(1500);partnerViewport.scrollBy({left:220,behavior:'smooth'})}});
 }
 // testimonials: 5-card desktop carousel, automatic + manual
 const testimonialViewport=$('#testimonialViewport'),testimonialTrack=$('#testimonialTrack'),testimonialProgress=$('#testimonialProgress'),testimonialPageLabel=$('#testimonialPageLabel');
 let testimonialTimer=0,testimonialDrag=false,testimonialDragX=0,testimonialDragScroll=0,testimonialResumeTimer=0;
 const testimonialCards=()=>$$('[data-testimonial]',testimonialTrack||document);
 const visibleTestimonialCount=()=>{if(!testimonialViewport)return 1;const cards=testimonialCards();if(!cards.length)return 1;const w=cards[0].getBoundingClientRect().width||1;return Math.max(1,Math.round(testimonialViewport.clientWidth/(w+14)))};
 const testimonialPageCount=()=>Math.max(1,Math.ceil(testimonialCards().length/visibleTestimonialCount()));
 const testimonialStep=()=>{const cards=testimonialCards(),count=visibleTestimonialCount();if(!testimonialViewport||!cards.length)return 1;const w=cards[0].getBoundingClientRect().width||testimonialViewport.clientWidth;return Math.max(1,(w+14)*count)};
 const testimonialPage=()=>{if(!testimonialViewport)return 0;const step=testimonialStep();return Math.min(testimonialPageCount()-1,Math.round(testimonialViewport.scrollLeft/step))};
 const syncTestimonialUI=()=>{const pages=testimonialPageCount(),page=testimonialPage();if(testimonialPageLabel)testimonialPageLabel.textContent=`${page+1} / ${pages}`;if(testimonialProgress){testimonialProgress.style.width=`${100/pages}%`;testimonialProgress.style.transform=`translateX(${page*100}%)`}};
 const pauseTestimonialAuto=(ms=3500)=>{clearInterval(testimonialTimer);clearTimeout(testimonialResumeTimer);testimonialResumeTimer=setTimeout(startTestimonialAuto,ms)};
 const goTestimonialPage=dir=>{if(!testimonialViewport)return;const pages=testimonialPageCount(),current=testimonialPage(),target=(current+dir+pages)%pages;testimonialViewport.scrollTo({left:target*testimonialStep(),behavior:'smooth'});setTimeout(syncTestimonialUI,450)};
 const startTestimonialAuto=()=>{clearInterval(testimonialTimer);if(reduce.matches||testimonialPageCount()<2)return;testimonialTimer=setInterval(()=>goTestimonialPage(1),6500)};
 if(testimonialViewport){
   testimonialViewport.scrollLeft=0;syncTestimonialUI();startTestimonialAuto();
   $('#testPrev')?.addEventListener('click',()=>{pauseTestimonialAuto();goTestimonialPage(-1)});
   $('#testNext')?.addEventListener('click',()=>{pauseTestimonialAuto();goTestimonialPage(1)});
   testimonialViewport.addEventListener('pointerdown',e=>{testimonialDrag=true;testimonialDragX=e.clientX;testimonialDragScroll=testimonialViewport.scrollLeft;testimonialViewport.classList.add('is-dragging');testimonialViewport.setPointerCapture?.(e.pointerId);pauseTestimonialAuto(2800)});
   testimonialViewport.addEventListener('pointermove',e=>{if(!testimonialDrag)return;testimonialViewport.scrollLeft=testimonialDragScroll-(e.clientX-testimonialDragX)});
   const endTestimonialDrag=e=>{if(!testimonialDrag)return;testimonialDrag=false;testimonialViewport.classList.remove('is-dragging');try{testimonialViewport.releasePointerCapture?.(e.pointerId)}catch(_){}const step=testimonialStep(),target=Math.round(testimonialViewport.scrollLeft/step)*step;testimonialViewport.scrollTo({left:target,behavior:'smooth'});setTimeout(syncTestimonialUI,420);pauseTestimonialAuto(2600)};
   testimonialViewport.addEventListener('pointerup',endTestimonialDrag);testimonialViewport.addEventListener('pointercancel',endTestimonialDrag);
   testimonialViewport.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>2||e.shiftKey)pauseTestimonialAuto(2800)},{passive:true});
   testimonialViewport.addEventListener('scroll',()=>requestAnimationFrame(syncTestimonialUI),{passive:true});
   addEventListener('resize',()=>{const page=testimonialPage();testimonialViewport.scrollLeft=page*testimonialStep();syncTestimonialUI()},{passive:true});
 }
 const modal=$('#testimonialModal');$('#openTestimonial')?.addEventListener('click',()=>modal?.classList.add('open'));$$('[data-close-modal]').forEach(b=>b.addEventListener('click',()=>modal?.classList.remove('open')));modal?.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open')});
 const typeSelect=$('#testimonialTypeSelect'),typeOtherField=$('#testimonialTypeOtherField');const syncTypeField=()=>{const other=typeSelect?.value==='Other';if(typeOtherField)typeOtherField.hidden=!other};typeSelect?.addEventListener('change',syncTypeField);syncTypeField();
 $('#testimonialForm')?.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget),name=(fd.get('name')||'').toString().trim(),msg=(fd.get('message')||'').toString().trim(),rating=Math.max(1,Math.min(5,+fd.get('rating')||5));const rawType=(fd.get('type')||'Client').toString().trim();const otherType=(fd.get('typeOther')||'').toString().trim();const type=rawType==='Other'?otherType:rawType;if(name.length<2||msg.length<15||!type){$('#testimonialStatus').textContent='Please add your name, choose who you are, and write a little more detail.';return}const article=document.createElement('article');article.className='testimonial-card';article.dataset.testimonial='';article.innerHTML=`<div class="stars">${'★'.repeat(rating)}${'☆'.repeat(5-rating)}</div><blockquote></blockquote><div class="testimonial-author"><span class="avatar"></span><div><b></b><small></small></div></div>`;article.querySelector('blockquote').textContent=`“${msg}”`;article.querySelector('.avatar').textContent=name.split(/\s+/).map(v=>v[0]).join('').slice(0,2).toUpperCase();article.querySelector('b').textContent=name;article.querySelector('small').textContent=type;testimonialTrack?.append(article);syncTestimonialUI();pauseTestimonialAuto(2500);const pages=testimonialPageCount();testimonialViewport?.scrollTo({left:(pages-1)*testimonialStep(),behavior:'smooth'});$('#testimonialStatus').textContent='Thanks — your testimonial has been added to this preview.';e.currentTarget.reset();syncTypeField();setTimeout(()=>modal?.classList.remove('open'),900)});
 // profile drawer
 const drawer=$('#profileDrawer'), profiles={
  luke:{name:'Luke Montgomery',role:'Chief Executive Officer',img:'assets/team/luke.jpg',summary:'Leads Nexar Group’s executive direction, national growth and continued focus on professional security and safety services.',focus:['Executive leadership','National strategy','Business growth','Service standards']},
  dilpal:{name:'Dilpal Singh',role:'Chief Financial Officer',img:'assets/team/dilpal.jpg',summary:'An accomplished Chief Financial Officer with experience in financial strategy and operational excellence. His focus spans financial planning and analysis, risk management, mergers and acquisitions, sustainable growth, integrity and transparency.',focus:['Financial strategy','Operational excellence','Risk management','Growth planning']},
  ricky:{name:'Ricky Wibowo',role:'National Manager, Growth & Execution',img:'assets/team/ricky.jpg',summary:'Supports national growth and execution, connecting business priorities with consistent delivery across Nexar Group’s expanding operations.',focus:['Growth','Execution','Client delivery','National coordination']},
  michael:{name:'Michael Iwanczenko',role:'National Manager, Operations & Performance',img:'assets/team/michael.jpg',summary:'Leads operational performance across national services with a focus on consistency, service quality and strong frontline execution.',focus:['Operations','Performance','Service delivery','Team execution']},
  neil:{name:'Neil Cash',role:'Operations Manager, QLD & NSW',summary:'Supports operations across Queensland and New South Wales, helping teams and clients maintain reliable day-to-day service delivery.',focus:['Regional operations','Client support','Service quality','Team coordination']}
 };
 const openProfile=id=>{const p=profiles[id];if(!p||!drawer)return;const img=$('#profileImage');if(img&&p.img){img.src=p.img;img.alt=p.name}$('#profileRole').textContent=p.role;$('#profileName').textContent=p.name;$('#profileSummary').textContent=p.summary;$('#profileFacts').innerHTML=p.focus.map(x=>`<div class="profile-fact"><span>Focus</span><b>${x}</b></div>`).join('');drawer.classList.add('open')};$$('[data-profile]').forEach(c=>c.addEventListener('click',()=>openProfile(c.dataset.profile)));$('#closeProfile')?.addEventListener('click',()=>drawer?.classList.remove('open'));
 // services tabs
 const tabs=$$('[data-service-tab]'), panels=$$('[data-service-panel]');
 const activateServiceTab=key=>{if(!key||!tabs.length||!panels.length)return;const norm=String(key).toLowerCase();const match=tabs.find(t=>t.dataset.serviceTab===norm)||tabs[0];tabs.forEach(x=>x.classList.toggle('active',x===match));panels.forEach(p=>p.classList.toggle('active',p.dataset.servicePanel===match.dataset.serviceTab));};
 const syncServiceFromHash=()=>{if(!tabs.length||!panels.length)return;const hash=location.hash.replace('#','').toLowerCase();activateServiceTab(hash||tabs[0]?.dataset.serviceTab);};
 tabs.forEach(t=>t.addEventListener('click',()=>{const key=t.dataset.serviceTab;activateServiceTab(key);if(location.pathname.endsWith('services.html')||location.pathname==='/services.html'){history.replaceState(null,'',`services.html#${key}`);}else{history.replaceState(null,'',`#${key}`);}}));
 if(tabs.length&&panels.length){syncServiceFromHash();addEventListener('hashchange',syncServiceFromHash);}
 // careers region spotlight: stays on one Careers page
 const regionModal=$('#regionModal'),regionPanel=$('.region-modal-panel',regionModal||document),regionMedia=$('#regionMedia'),regionCityLabel=$('#regionCityLabel'),regionPhotoLabel=$('#regionPhotoLabel'),regionEyebrow=$('#regionEyebrow'),regionTitle=$('#regionTitle'),regionIntro=$('#regionIntro'),regionMeta=$('#regionMeta'),regionBestFit=$('#regionBestFit'),regionApplyInfo=$('#regionApplyInfo'),regionWhy=$('#regionWhy'),regionRoles=$('#regionRoles'),regionGallery=$('#regionGallery'),regionApply=$('#regionApply'),regionContact=$('#regionContact');
 const careerRegions={
  sydney:{city:'Sydney',state:'New South Wales',photo:'assets/city-sydney.jpg',eyebrow:'Sydney careers',title:'Professional security roles across Sydney.',intro:'Sydney opportunities can span premium commercial towers, concierge and reception environments, retail and loss prevention, healthcare settings and major venues. It is a strong fit for people who present professionally, communicate clearly and stay calm when client expectations are high and environments move quickly.',meta:[['Best for','Corporate, concierge, retail and venue work'],['Typical focus','Customer presence, access control and incident response'],['Next step','Register interest or contact recruitment directly']],bestFit:'The strongest applicants usually bring polished communication, confidence dealing with people, strong observation skills and the ability to stay composed while representing the client environment professionally. If you enjoy high-visibility work and frontline service, Sydney is one of the best places to start.',applyInfo:'Use Apply now to register your interest for Sydney. You can also contact recruitment if you want to ask about current openings, presentation expectations, licensing or the type of Sydney sites that best match your experience.',why:[['20+ hours','Selected openings may offer 20+ hours per week, depending on site and roster needs.'],['Shift variety','Assignments can include shorter and longer shifts across different operating environments.'],['Training & support','Build capability through practical experience, team support and links to Nexar Training Academy.'],['National growth','Build experience across a national network supporting 500+ sites and broaden your capability over time.']],roles:[['Corporate security','Front-of-house presence, access control, lobby patrols, visitor management and stakeholder support across professional client environments.'],['Concierge & reception','Client-facing security where presentation, communication and service matter as much as safety awareness.'],['Retail & loss prevention','Visible deterrence, customer safety, incident response and support around theft prevention.'],['Events & venues','Crowd awareness, access support, entry screening and coordinated venue security during high-footfall activity.']],gallery:['assets/city-sydney.jpg','assets/professional-lobby-handshake.png','assets/upscale-boutique-security-portrait.png']},
  adelaide:{city:'Adelaide',state:'South Australia • Kaurna Country',photo:'assets/city-adelaide.jpg',eyebrow:'Adelaide careers • Kaurna Country',title:'Security roles built around people, service and adaptability.',intro:'Adelaide work can cover healthcare, retail, corporate sites, mobile response and events. The region suits dependable officers who communicate well, stay composed and adapt confidently between structured daytime sites, public-facing roles and changing operational environments.',meta:[['Best for','Healthcare, retail, corporate and mobile support'],['Typical focus','Public-facing service with calm communication'],['Next step','Apply now or ask the team about Adelaide openings']],bestFit:'People who do well in Adelaide are usually calm, respectful and practical. They can speak clearly with staff, visitors and the public, follow procedure, and still use sound judgement when situations do not go exactly to plan. It is a strong region for those who want variety without losing structure.',applyInfo:'Use Apply now to send your Adelaide interest directly through the website preview. If you would rather ask questions first, the Contact recruitment option is there for discussions around shifts, role types, availability and licence expectations.',why:[['20+ hours','Selected openings may offer 20+ hours per week, depending on site and roster needs.'],['Shift variety','Assignments can include shorter and longer shifts across different operating environments.'],['Training & support','Build capability through practical experience, team support and links to Nexar Training Academy.'],['National growth','Build experience across a national network supporting 500+ sites and broaden your capability over time.']],roles:[['Healthcare security','Calm, respectful support in complex public environments where communication and situational judgement matter.'],['Retail & loss prevention','Customer-focused safety, theft deterrence, visible presence and clear reporting.'],['Corporate security','Professional access control, patrols and stakeholder support across office or commercial settings.'],['Events & mobile work','Responsive service across changing assignments, venues and support tasks around Adelaide.']],gallery:['assets/city-adelaide.jpg','assets/hospital-security-in-a-modern-corridor.png','assets/security-training-briefing.png']},
  brisbane:{city:'Brisbane & Gold Coast',state:'Queensland',photo:'assets/city-brisbane.jpg',eyebrow:'Queensland careers',title:'Fast-moving roles across Brisbane and the Gold Coast.',intro:'South East Queensland can bring together event security, frontline client support, patrol work, retail and corporate assignments. The pace can be more dynamic, so strong teamwork, adaptability, visibility and response awareness all matter across the region.',meta:[['Best for','Events, patrols, corporate and retail support'],['Typical focus','Frontline presence in fast-moving environments'],['Next step','Apply now or contact us for Queensland openings']],bestFit:'Queensland is ideal for people who like movement and variety. Strong candidates often show energy, resilience, clear communication and the ability to shift between public-facing service, venue work, patrol activity and client-facing support without losing professionalism.',applyInfo:'Use Apply now if you want Brisbane or Gold Coast opportunities. You can also contact recruitment if you want help understanding which role area suits you best before registering interest.',why:[['20+ hours','Selected openings may offer 20+ hours per week, depending on site and roster needs.'],['Shift variety','Assignments can include shorter and longer shifts across different operating environments.'],['Training & support','Build capability through practical experience, team support and links to Nexar Training Academy.'],['National growth','Build experience across a national network supporting 500+ sites and broaden your capability over time.']],roles:[['Event security','Crowd awareness, entry support, screening, incident observation and coordinated venue delivery.'],['Mobile patrols','Independent patrol, alarm response, site attendance, documentation and accurate reporting.'],['Corporate security','Professional protection, access control and client-facing support across business environments.'],['Retail security','Visible presence, loss prevention, safety monitoring and responsive support during busy trading periods.']],gallery:['assets/city-brisbane.jpg','assets/vigilant-guard-over-the-arena.png','assets/blue-lit-security-team-briefing.png']},
  melbourne:{city:'Melbourne',state:'Victoria',photo:'assets/city-melbourne.jpg',eyebrow:'Melbourne careers',title:'Operational depth in the city where Nexar began.',intro:'Melbourne connects frontline security with patrol, operations-centre support, corporate assignments and training pathways. It suits people who want variety and a broader operational skill set over time, especially if they are interested in how delivery, coordination and service standards connect behind the scenes.',meta:[['Best for','Operations, patrol, corporate and training pathways'],['Typical focus','Broader operational capability and consistency'],['Next step','Apply now or ask about Melbourne pathways']],bestFit:'The people who stand out in Melbourne often enjoy learning the bigger picture. They are interested not only in doing the shift well, but in understanding standards, procedures, escalation and how strong operational support improves client outcomes across different service lines.',applyInfo:'Use Apply now to register your Melbourne interest. If you want to know more about where to start, the Contact recruitment option can help with questions about entry pathways, training links and which roles may suit your background.',why:[['20+ hours','Selected openings may offer 20+ hours per week, depending on site and roster needs.'],['Shift variety','Assignments can include shorter and longer shifts across different operating environments.'],['Training & support','Build capability through practical experience, team support and links to Nexar Training Academy.'],['National growth','Build experience across a national network supporting 500+ sites and broaden your capability over time.']],roles:[['Mobile patrols','Patrol, response and reporting across varied client environments with strong accountability.'],['Operations support','Coordination, escalation handling and communication through operational support teams.'],['Corporate security','Front-of-house security, access control, professional presentation and structured service delivery.'],['Training pathway','Build capability through practical assignments, mentoring and links to the training academy.']],gallery:['assets/city-melbourne.jpg','assets/high-tech-security-control-room.png','assets/professional-security-team-in-modern-lobby.png']}
 }; let activeRegion='';
 const openRegion=(key,updateHash=true)=>{const r=careerRegions[key];if(!r||!regionModal)return;activeRegion=key;if(regionMedia)regionMedia.style.backgroundImage=`url('${r.photo}')`;if(regionCityLabel)regionCityLabel.textContent=r.city.toUpperCase();if(regionPhotoLabel)regionPhotoLabel.textContent=`${r.city}, ${r.state}`;if(regionEyebrow)regionEyebrow.textContent=r.eyebrow;if(regionTitle)regionTitle.textContent=r.title;if(regionIntro)regionIntro.textContent=r.intro;if(regionMeta)regionMeta.innerHTML=r.meta.map(([a,b])=>`<div class="region-meta-card"><span>${a}</span><b>${b}</b></div>`).join('');if(regionBestFit)regionBestFit.textContent=r.bestFit;if(regionApplyInfo)regionApplyInfo.textContent=r.applyInfo;if(regionWhy)regionWhy.innerHTML=r.why.map(([a,b])=>`<div class="region-why-card"><strong>${a}</strong><span>${b}</span></div>`).join('');if(regionRoles)regionRoles.innerHTML=r.roles.map(([a,b])=>`<div class="region-role"><b>${a}</b><span>${b}</span></div>`).join('');if(regionGallery)regionGallery.innerHTML=r.gallery.map((src,i)=>`<figure><img src="${src}" alt="${r.city} careers visual ${i+1}"></figure>`).join('');if(regionApply)regionApply.innerHTML='Apply now <span>→</span>';if(regionContact)regionContact.innerHTML='Contact recruitment <span>↗</span>';regionModal.classList.add('open');regionModal.setAttribute('aria-hidden','false');body.classList.add('region-modal-open');setTimeout(()=>{regionPanel?.focus({preventScroll:true});regionPanel?.scrollTo({top:0,left:0,behavior:'auto'})},20);if(updateHash)history.replaceState(null,'',`#${key}`)};
 const closeRegion=(clearHash=true)=>{if(!regionModal)return;regionModal.classList.remove('open');regionModal.setAttribute('aria-hidden','true');body.classList.remove('region-modal-open');if(clearHash&&careerRegions[location.hash.slice(1)])history.replaceState(null,'',location.pathname)};
 $$('[data-region-open]').forEach(el=>{el.addEventListener('click',e=>{e.preventDefault();openRegion(el.dataset.regionOpen)});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openRegion(el.dataset.regionOpen)}})});$$('[data-region-close]',regionModal||document).forEach(el=>el.addEventListener('click',()=>closeRegion()));regionModal?.addEventListener('click',e=>{if(e.target===regionModal)closeRegion()});addEventListener('keydown',e=>{if(e.key==='Escape'&&regionModal?.classList.contains('open'))closeRegion();if(e.key==='Escape'&&interestModal?.classList.contains('open')){interestModal.classList.remove('open');interestModal.setAttribute('aria-hidden','true');document.body.classList.remove('career-apply-open')}});
 const interestModal=$('#careerInterestModal'),interestRegion=$('#interestRegion'),interestPreferredRegion=$('#interestPreferredRegion'),interestTitle=$('#interestTitle'),interestEyebrow=$('#interestEyebrow');

 const openCareerApply=(key='')=>{
   if(!interestModal)return;
   const r=key?careerRegions[key]:(activeRegion?careerRegions[activeRegion]:null);
   const form=$('#careerInterestForm');
   form?.reset();
   const regionName=r?.city||'Flexible / national';
   if(interestRegion)interestRegion.value=regionName;
   if(interestPreferredRegion)interestPreferredRegion.value=r?.city||'Flexible / national';
   if(interestTitle)interestTitle.textContent=r?`Apply — ${r.city}`:'Apply to Nexar';
   if(interestEyebrow)interestEyebrow.textContent=r?`${r.state} careers`:'Careers application';
   closeRegion(false);
   interestModal.classList.add('open');
   interestModal.setAttribute('aria-hidden','false');
   document.body.classList.add('career-apply-open');
   setTimeout(()=>form?.querySelector('input[name="name"]')?.focus(),80);
 };
 regionApply?.addEventListener('click',()=>openCareerApply(activeRegion));
 $$('[data-open-career-apply]').forEach(btn=>btn.addEventListener('click',()=>openCareerApply(btn.dataset.openCareerApply||'')));
 const appointmentModal=$('#appointmentModal'),appointmentRegion=$('#appointmentRegion'),appointmentTitle=$('#appointmentTitle'),appointmentEyebrow=$('#appointmentEyebrow'),regionAppointment=$('#regionAppointment');
 const appointmentForm=$('#appointmentForm'),appointmentAudience=$('#appointmentAudience'),appointmentAudienceOtherField=$('#appointmentAudienceOtherField'),appointmentType=$('#appointmentType'),appointmentTypeOtherField=$('#appointmentTypeOtherField'),appointmentDate=$('#appointmentDate'),appointmentDateNative=$('#appointmentDateNative'),appointmentDatePickerButton=$('#appointmentDatePickerButton'),appointmentTimeOtherField=$('#appointmentTimeOtherField');
 const syncAppointmentFields=()=>{
   if(appointmentAudienceOtherField)appointmentAudienceOtherField.hidden=appointmentAudience?.value!=='Other';
   if(appointmentTypeOtherField)appointmentTypeOtherField.hidden=appointmentType?.value!=='Other';
   const selectedTime=appointmentForm?.querySelector('input[name="timeWindow"]:checked')?.value||'';
   if(appointmentTimeOtherField)appointmentTimeOtherField.hidden=selectedTime!=='Other';
 };
 const formatAppointmentDate=()=>{
   if(!appointmentDate)return;
   let digits=appointmentDate.value.replace(/\D/g,'').slice(0,8);
   let out=digits.slice(0,2);
   if(digits.length>2)out+='/'+digits.slice(2,4);
   if(digits.length>4)out+='/'+digits.slice(4,8);
   appointmentDate.value=out;
 };
 const validAppointmentDate=value=>{
   const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
   if(!m)return false;
   const d=+m[1],mo=+m[2],y=+m[3],dt=new Date(y,mo-1,d);
   if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return false;
   const today=new Date();today.setHours(0,0,0,0);
   return dt>=today;
 };
 appointmentAudience?.addEventListener('change',syncAppointmentFields);
 appointmentType?.addEventListener('change',syncAppointmentFields);
 appointmentForm?.querySelectorAll('input[name="timeWindow"]').forEach(el=>el.addEventListener('change',syncAppointmentFields));
 appointmentDate?.addEventListener('input',formatAppointmentDate);
 const nativeToDisplay=value=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value||'');return m?`${m[3]}/${m[2]}/${m[1]}`:''};
 const displayToNative=value=>{const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value||'');return m?`${m[3]}-${m[2]}-${m[1]}`:''};
 const syncNativeDate=()=>{if(!appointmentDateNative||!appointmentDate)return;const native=displayToNative(appointmentDate.value);if(native)appointmentDateNative.value=native};
 const setDatePickerMinimum=()=>{if(!appointmentDateNative)return;const d=new Date(),y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');appointmentDateNative.min=`${y}-${m}-${day}`};
 const openDatePicker=()=>{if(!appointmentDateNative)return;syncNativeDate();setDatePickerMinimum();if(typeof appointmentDateNative.showPicker==='function'){try{appointmentDateNative.showPicker();return}catch(_){}}appointmentDateNative.focus();appointmentDateNative.click();};
 appointmentDate?.addEventListener('blur',syncNativeDate);
 appointmentDatePickerButton?.addEventListener('click',openDatePicker);
 appointmentDateNative?.addEventListener('change',()=>{if(!appointmentDateNative.value||!appointmentDate)return;appointmentDate.value=nativeToDisplay(appointmentDateNative.value);appointmentDate.dispatchEvent(new Event('input',{bubbles:true}));appointmentDate.focus();});
 setDatePickerMinimum();
 syncAppointmentFields();

 const openAppointment=(generic=false)=>{
   if(!appointmentModal)return;
   const r=!generic?careerRegions[activeRegion]:null;
   if(appointmentForm)appointmentForm.reset();
   syncAppointmentFields();
   if(r){
     if(appointmentRegion)appointmentRegion.value=r.city;
     if(appointmentAudience)appointmentAudience.value='Job applicant';
     if(appointmentType)appointmentType.value='Careers & recruitment';
     if(appointmentTitle)appointmentTitle.textContent=`Book an appointment — ${r.city}`;
     if(appointmentEyebrow)appointmentEyebrow.textContent=`${r.state} careers`;
   }else{
     if(appointmentTitle)appointmentTitle.textContent='Book an appointment';
     if(appointmentEyebrow)appointmentEyebrow.textContent='Appointments';
   }
   syncAppointmentFields();
   closeRegion(false);
   appointmentModal.classList.add('open');
   appointmentModal.setAttribute('aria-hidden','false');
   setTimeout(()=>appointmentModal.querySelector('select[name="audience"]')?.focus(),80);
 };
 regionAppointment?.addEventListener('click',()=>openAppointment(false));
 $$('[data-appointment-close]',appointmentModal||document).forEach(el=>el.addEventListener('click',()=>{
   appointmentModal?.classList.remove('open');
   appointmentModal?.setAttribute('aria-hidden','true');
 }));
 appointmentModal?.addEventListener('click',e=>{
   if(e.target===appointmentModal){
     appointmentModal.classList.remove('open');
     appointmentModal.setAttribute('aria-hidden','true');
   }
 });
 appointmentForm?.addEventListener('submit',e=>{
   e.preventDefault();
   const fd=new FormData(e.currentTarget);
   const name=String(fd.get('name')||'').trim();
   const email=String(fd.get('email')||'').trim();
   const date=String(fd.get('date')||'').trim();
   const timeWindow=String(fd.get('timeWindow')||'').trim();
   const timeOther=String(fd.get('timeOther')||'').trim();
   const audienceRaw=String(fd.get('audience')||'').trim();
   const audienceOther=String(fd.get('audienceOther')||'').trim();
   const topicRaw=String(fd.get('appointmentType')||'').trim();
   const topicOther=String(fd.get('appointmentTypeOther')||'').trim();
   const audience=audienceRaw==='Other'?audienceOther:audienceRaw;
   const topic=topicRaw==='Other'?topicOther:topicRaw;
   const region=String(fd.get('region')||'National / not sure').trim()||'National / not sure';
   if(name.length<2||!email.includes('@')||!audience||!topic||!validAppointmentDate(date)||!timeWindow||(timeWindow==='Other'&&!timeOther)){
     $('#appointmentStatus').textContent='Please complete your details, use DD/MM/YYYY for the date, and choose a preferred time window.';
     return;
   }
   const displayTime=timeWindow==='Other'?timeOther:timeWindow;
   try{
     const saved=JSON.parse(localStorage.getItem('nexar-appointments')||'[]');
     const record=Object.fromEntries(fd.entries());
     record.audience=audience;record.appointmentType=topic;record.region=region;record.preferredTime=displayTime;
     saved.push(record);
     localStorage.setItem('nexar-appointments',JSON.stringify(saved.slice(-20)));
   }catch(_){}
   $('#appointmentStatus').textContent=`Thanks ${name}. Your appointment request for ${date} (${displayTime}) has been recorded.`;
   e.currentTarget.reset();
   if(appointmentDateNative)appointmentDateNative.value='';
   syncAppointmentFields();
 });
$$('[data-career-interest-close]',interestModal||document).forEach(el=>el.addEventListener('click',()=>{interestModal?.classList.remove('open');interestModal?.setAttribute('aria-hidden','true');document.body.classList.remove('career-apply-open')}));interestModal?.addEventListener('click',e=>{if(e.target===interestModal){interestModal.classList.remove('open');interestModal.setAttribute('aria-hidden','true');document.body.classList.remove('career-apply-open')}});
 $('#careerInterestForm')?.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget),name=String(fd.get('name')||'').trim(),email=String(fd.get('email')||'').trim(),phone=String(fd.get('phone')||'').trim(),preferredRegion=String(fd.get('preferredRegion')||'').trim(),licence=String(fd.get('licence')||'').trim(),rights=String(fd.get('workRights')||'').trim(),availability=String(fd.get('availability')||'').trim(),interest=String(fd.get('interest')||'').trim(),consent=fd.get('consent');if(name.length<2||!email.includes('@')||phone.length<6||!preferredRegion||!licence||!rights||!availability||!interest||!consent){$('#careerInterestStatus').textContent='Please complete the required application details before submitting.';return}try{const saved=JSON.parse(localStorage.getItem('nexar-career-interest')||'[]');const data=Object.fromEntries(fd.entries());delete data.resume;saved.push(data);localStorage.setItem('nexar-career-interest',JSON.stringify(saved.slice(-20)))}catch(_){}$('#careerInterestStatus').textContent=`Thanks ${name}. Your application for ${preferredRegion} has been recorded.`;e.currentTarget.reset();if(interestRegion)interestRegion.value=preferredRegion;if(interestPreferredRegion)interestPreferredRegion.value=preferredRegion});
 const openHashRegion=()=>{const key=location.hash.slice(1).toLowerCase();if(careerRegions[key])openRegion(key,false);else if(key==='appointment'){activeRegion='';openAppointment(true);}};if(regionModal){openHashRegion();addEventListener('hashchange',openHashRegion)}

 // state operations team selector
 const teamTabs=$$('[data-team-state]'),teamPanels=$$('[data-team-panel]');
 const closeTeamPanels=()=>{teamTabs.forEach(t=>{t.classList.remove('active');t.setAttribute('aria-expanded','false')});teamPanels.forEach(p=>p.hidden=true)};
 teamTabs.forEach(tab=>tab.addEventListener('click',()=>{const key=tab.dataset.teamState,wasOpen=tab.classList.contains('active');closeTeamPanels();if(wasOpen)return;tab.classList.add('active');tab.setAttribute('aria-expanded','true');const panel=$(`[data-team-panel="${key}"]`);if(panel){panel.hidden=false;panel.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'nearest'})}}));
 // chat

})();

(()=>{const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const selectors=['.service-card','.course-card','.team-card','.value-card','.partner-wall-card','.testimonial-card','.contact-card','.region-role','.region-why-card','.city-card','.career-benefit-card','.career-benefit-cta','.sa-member-card','.team-state-btn','.state-team-tab','.map-city-choice','.training-path-card','.document-card','.training-topic','.training-feature-grid article','.bullet','.service-tab','.time-window>span'];const surfaces=[...document.querySelectorAll(selectors.join(','))];surfaces.forEach(el=>el.classList.add('interactive-surface'));if(fine&&!reduce){const aura=document.createElement('div');aura.className='cursor-aura';document.body.appendChild(aura);let x=-200,y=-200,raf=0;addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;document.body.classList.add('cursor-active');if(!raf)raf=requestAnimationFrame(()=>{aura.style.transform=`translate3d(${x-95}px,${y-95}px,0)`;raf=0})},{passive:true});document.documentElement.addEventListener('mouseleave',()=>document.body.classList.remove('cursor-active'));surfaces.forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',`${e.clientX-r.left}px`);el.style.setProperty('--my',`${e.clientY-r.top}px`)},{passive:true}))}const panel=document.querySelector('#chatPanel'),toggle=document.querySelector('#chatToggle'),close=document.querySelector('#chatClose'),body=document.querySelector('#chatBody'),form=document.querySelector('#chatForm'),input=document.querySelector('#chatInput');const answers={services:['Nexar brings protective security, integrated security services, cleaning, Risk Advisory and 24/7 operations support together in one service model.','services.html','Explore services'],risk:['Risk Advisory covers practical assessment, security planning, business continuity, emergency management and threat-informed advice.','services.html#risk','Open Risk Advisory'],training:['Nexar Training Academy (RTO 45990) provides security and safety training, including First Aid / CPR and security operations pathways.','training.html','Explore training'],careers:['Explore opportunities across Sydney, Adelaide, Brisbane & Gold Coast and Melbourne, or register your interest with recruitment.','careers.html','Explore careers'],appointment:['Book a discussion for security services, training, recruitment, partnerships or a general enquiry.','contact.html#appointment','Book an appointment'],team:['Meet Nexar’s executive leadership and regional operations teams, including the South Australia operations team.','our-team.html','Meet the team'],documents:['Student handbook, privacy, enrolment, fees, RPL / Credit Transfer and the published fee schedule are available in the Training Academy learner-document hub.','training.html#learner-documents','Open learner documents'],locations:['Nexar has a national presence across Melbourne, Sydney, Brisbane / Gold Coast and Adelaide.','careers.html#locations','View locations'],linkedin:['Follow Nexar Group on LinkedIn for company updates and posts.','https://www.linkedin.com/company/nexar-group5/posts/?feedView=all','Open LinkedIn'],contact:['Use the Contact page for operations, training, recruitment or service enquiries.','contact.html','Contact Nexar']};const msg=(text,user=false,href='',label='')=>{if(!body)return;const d=document.createElement('div');d.className='chat-msg'+(user?' user':'');d.textContent=text;if(href&&!user){d.appendChild(document.createElement('br'));const a=document.createElement('a');a.href=href;a.textContent=label||'Open';if(href.startsWith('http')){a.target='_blank';a.rel='noopener'}d.appendChild(a)}body.appendChild(d);body.scrollTop=body.scrollHeight};const answer=k=>{const a=answers[k];if(a)msg(a[0],false,a[1],a[2]);else msg('I can help with services, Risk Advisory, training, careers, appointments, our team, documents, locations or contact details.')};toggle?.addEventListener('click',()=>{panel?.classList.toggle('open');if(panel?.classList.contains('open'))setTimeout(()=>input?.focus(),100)});close?.addEventListener('click',()=>panel?.classList.remove('open'));document.querySelectorAll('[data-chat]').forEach(b=>b.addEventListener('click',()=>{msg(b.textContent.trim(),true);answer(b.dataset.chat)}));form?.addEventListener('submit',e=>{e.preventDefault();const q=(input?.value||'').trim();if(!q)return;msg(q,true);input.value='';const s=q.toLowerCase();let k='';if(/risk|advis|assessment|continuity|threat/.test(s))k='risk';else if(/train|course|first aid|cpr|rto|certificate/.test(s))k='training';else if(/job|career|apply|recruit|shift/.test(s))k='careers';else if(/book|meeting|appointment|speak/.test(s))k='appointment';else if(/team|leadership|paul|ben|kayla|ellen|jackie|liam/.test(s))k='team';else if(/policy|document|handbook|privacy|rpl|credit|fee|enrol/.test(s))k='documents';else if(/location|office|adelaide|melbourne|sydney|brisbane|gold coast/.test(s))k='locations';else if(/linkedin|social/.test(s))k='linkedin';else if(/contact|phone|email/.test(s))k='contact';else if(/service|security|cleaning|operations/.test(s))k='services';answer(k)});addEventListener('keydown',e=>{if(e.key==='Escape')panel?.classList.remove('open')})})();

// Featured First Aid course accordion
(()=>{
 const toggle=document.getElementById('firstAidToggle');
 const details=document.getElementById('firstAidDetails');
 if(!toggle||!details)return;
 const label=toggle.querySelector('.toggle-label');
 const setOpen=(open,{scroll=false}={})=>{
   toggle.setAttribute('aria-expanded',String(open));
   details.setAttribute('aria-hidden',String(!open));
   details.classList.toggle('is-open',open);
   if(label)label.textContent=open?'Close course details':'Course details';
   if(open&&scroll&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     setTimeout(()=>details.scrollIntoView({behavior:'smooth',block:'start'}),180);
   }
 };
 toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true',{scroll:true}));
 const hashOpen=()=>{if(location.hash==='#first-aid'||location.hash==='#firstAidDetails')setOpen(true,{scroll:false})};
 hashOpen();
 addEventListener('hashchange',hashOpen);
})();

// Cinematic experience layer — progressive enhancement only.
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('cinematic-ready');

  // Very short branded entrance; removed immediately after animation.
  if(!reduce && !sessionStorage.getItem('nexar-cinematic-intro')){
    const intro=document.createElement('div');
    intro.className='cinematic-intro';
    intro.setAttribute('aria-hidden','true');
    document.body.appendChild(intro);
    sessionStorage.setItem('nexar-cinematic-intro','1');
    setTimeout(()=>intro.remove(),850);
  }

  // Soft pointer aura and local light tracking on premium surfaces.
  if(!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches){
    const aura=document.createElement('div');
    aura.className='cinematic-aura';
    aura.setAttribute('aria-hidden','true');
    document.body.appendChild(aura);
    let raf=0,x=-500,y=-500;
    addEventListener('pointermove',e=>{
      x=e.clientX;y=e.clientY;document.body.classList.add('cinematic-pointer');
      if(!raf)raf=requestAnimationFrame(()=>{aura.style.transform=`translate3d(${x-180}px,${y-180}px,0)`;raf=0});
    },{passive:true});
    document.documentElement.addEventListener('mouseleave',()=>document.body.classList.remove('cinematic-pointer'));

    const lightTargets=document.querySelectorAll('.service-card,.city-card,.team-card,.course-card,.value-card,.career-benefit-card,.partner-wall-card,.testimonial-card,.document-card,.contact-card');
    lightTargets.forEach(el=>el.addEventListener('pointermove',e=>{
      const r=el.getBoundingClientRect();
      el.style.setProperty('--cinema-x',`${e.clientX-r.left}px`);
      el.style.setProperty('--cinema-y',`${e.clientY-r.top}px`);
    },{passive:true}));
  }

  // Stagger grids without altering HTML structure.
  const gridSelectors=['.service-grid','.team-grid','.value-grid','.city-grid','.career-benefit-grid','.partner-wall','.document-grid','.training-path-grid','.sa-team-node-grid'];
  gridSelectors.forEach(sel=>document.querySelectorAll(sel).forEach(el=>el.classList.add('cinematic-stagger')));

  // Gentle hero depth that follows viewport scroll but keeps existing parallax intact.
  if(!reduce){
    const scenes=[...document.querySelectorAll('.hero-scene,.hero-network-card')];
    if(scenes.length){
      let ticking=false;
      const depth=()=>{
        scenes.forEach(scene=>{
          const rect=scene.getBoundingClientRect();
          if(rect.bottom<0||rect.top>innerHeight)return;
          const p=(rect.top+rect.height/2-innerHeight/2)/innerHeight;
          scene.style.transform=`translate3d(0,${p*-9}px,0)`;
        });
        ticking=false;
      };
      addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(depth);ticking=true}},{passive:true});
      depth();
    }
  }
})();


// Final cinematic choreography — progressive enhancement, accessible and responsive.
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('cinema-hero-ready');

  // Scene-level scroll choreography across every page.
  const scenes=[...document.querySelectorAll('main > section:not(.hero), main > .section')];
  scenes.forEach(scene=>scene.classList.add('motion-scene'));
  if('IntersectionObserver' in window){
    const sceneObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('motion-in');sceneObserver.unobserve(entry.target)}
      });
    },{threshold:.11,rootMargin:'0px 0px -7% 0px'});
    scenes.forEach(scene=>sceneObserver.observe(scene));
  }else scenes.forEach(scene=>scene.classList.add('motion-in'));

  // Slow photographic reveal on substantial image frames, not tiny icons/logos.
  const mediaSelectors=['.service-card-media','.training-story-media','.about-process-media','.career-hero-media','.value-media','.image-panel','.story-media','.team-avatar','.city-card-media'];
  const medias=[...document.querySelectorAll(mediaSelectors.join(','))].filter(el=>el.querySelector('img'));
  medias.forEach(el=>el.classList.add('motion-media'));
  if('IntersectionObserver' in window){
    const mediaObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('motion-media-in');mediaObserver.unobserve(entry.target)}
    }),{threshold:.18});
    medias.forEach(el=>mediaObserver.observe(el));
  }else medias.forEach(el=>el.classList.add('motion-media-in'));

  // Apply the polished edge-light treatment only to true interactive cards.
  const cardSelectors=['.service-card','.course-card','.team-card','.value-card','.city-card','.career-benefit-card','.partner-wall-card','.testimonial-card','.document-card','.contact-card','.team-state-btn','.sa-team-profile-card','.training-path-card'];
  document.querySelectorAll(cardSelectors.join(',')).forEach(el=>el.classList.add('cinema-card'));

  // Glint inside existing buttons, without changing labels or navigation.
  document.querySelectorAll('.btn').forEach(btn=>{
    if(!btn.querySelector('.cinema-btn-glint')){
      const glint=document.createElement('span');glint.className='cinema-btn-glint';glint.setAttribute('aria-hidden','true');btn.appendChild(glint);
    }
  });

  // Let stats settle as one shot after the hero arrives.
  if(!reduce)setTimeout(()=>document.querySelectorAll('.stats-row .stat').forEach(s=>s.classList.add('cinema-stat')),520);

  // Lightweight internal-page cut. Modified clicks/new tabs/downloads are untouched.
  if(!reduce){
    const cut=document.createElement('div');cut.className='page-cut';cut.setAttribute('aria-hidden','true');document.body.appendChild(cut);
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      if(a.target==='_blank'||a.hasAttribute('download'))return;
      const url=new URL(a.href,location.href);
      if(url.origin!==location.origin||url.pathname===location.pathname&&url.hash)return;
      e.preventDefault();cut.classList.add('is-leaving');setTimeout(()=>location.href=url.href,300);
    });
    addEventListener('pageshow',()=>cut.classList.remove('is-leaving'));
  }
})();

// V22 South Australia operations team experience
(()=>{
  const stage=document.querySelector('.sa-dispatch-stage');
  if(!stage)return;
  const people=[...stage.querySelectorAll('[data-dispatch-person]')].filter(el=>el.classList.contains('sa-dispatch-person'));
  const focusName=document.getElementById('saFocusName');
  const names={ben:'Ben',kayla:'Kayla',ellen:'Ellen Robson',jackie:'Jackie',liam:'Liam',chloe:'Chloe Yates',paul:'Paul Hornby'};
  let activeIndex=0,timer=null,paused=false;
  const activate=(key,{manual=false}={})=>{
    stage.dataset.activePerson=key;
    people.forEach(el=>el.classList.toggle('active',el.dataset.dispatchPerson===key));
    if(focusName)focusName.textContent=names[key]||key;
    stage.classList.remove('is-cycling');
    void stage.offsetWidth;
    stage.classList.add('is-cycling');
    activeIndex=Math.max(0,people.findIndex(el=>el.dataset.dispatchPerson===key));
    if(manual){paused=true;clearTimeout(timer);timer=setTimeout(()=>{paused=false;schedule()},5200)}
  };
  const schedule=()=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(paused)return;
      activeIndex=(activeIndex+1)%people.length;
      activate(people[activeIndex].dataset.dispatchPerson);
      schedule();
    },2600);
  };
  people.forEach(el=>{
    el.addEventListener('mouseenter',()=>activate(el.dataset.dispatchPerson,{manual:true}));
    el.addEventListener('focus',()=>activate(el.dataset.dispatchPerson,{manual:true}));
    el.addEventListener('click',()=>activate(el.dataset.dispatchPerson,{manual:true}));
  });
  const coordinator=stage.querySelector('[data-dispatch-person="paul"]');
  coordinator?.addEventListener('mouseenter',()=>activate('paul',{manual:true}));
  coordinator?.addEventListener('focus',()=>activate('paul',{manual:true}));
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){schedule();observer.disconnect()}})
  },{threshold:.28}):null;
  if(observer)observer.observe(stage);else schedule();
})();

// V23 — South Australia map operations interactions
(()=>{
  const scene=document.querySelector('.sa-map-scene');
  if(!scene)return;
  const people=[...scene.querySelectorAll('[data-sa-person]')];
  const staff=[...scene.querySelectorAll('.sa-map-person')];
  const routeKeys=['ben','kayla','ellen','jackie','liam','chloe'];
  let cycleIndex=0,cycleTimer=null,manualTimer=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setRoute=(key='')=>{
    scene.dataset.saRoute=key;
    staff.forEach(el=>el.classList.toggle('is-active',el.dataset.saPerson===key));
  };
  const startCycle=()=>{
    if(reduce||cycleTimer)return;
    cycleTimer=setInterval(()=>{
      setRoute(routeKeys[cycleIndex%routeKeys.length]);
      cycleIndex++;
    },2600);
  };
  const pauseForInteraction=(key)=>{
    if(cycleTimer){clearInterval(cycleTimer);cycleTimer=null}
    clearTimeout(manualTimer);
    setRoute(key);
    manualTimer=setTimeout(()=>{setRoute('');startCycle()},4200);
  };

  people.forEach(el=>{
    const key=el.dataset.saPerson;
    el.addEventListener('mouseenter',()=>pauseForInteraction(key));
    el.addEventListener('focus',()=>pauseForInteraction(key));
    el.addEventListener('click',()=>pauseForInteraction(key));
  });

  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){scene.classList.add('is-live');setTimeout(startCycle,1700);observer.disconnect()}
      });
    },{threshold:.24});
    observer.observe(scene);
  }else{scene.classList.add('is-live');startCycle()}
})();

// V24 — South Australia command map interactions
(()=>{
  const stage=document.querySelector('.sa-command-stage');
  if(!stage)return;
  const people=[...stage.querySelectorAll('[data-sa-command-person]')];
  const members=[...stage.querySelectorAll('.sa-command-member')];
  const keys=['ben','ellen','jackie','liam','kayla','chloe'];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer=null,manualTimer=null,index=0;
  const setRoute=(key='')=>{
    stage.dataset.saCommandRoute=key;
    members.forEach(el=>el.classList.toggle('is-active',el.dataset.saCommandPerson===key));
  };
  const startCycle=()=>{
    if(reduce||timer)return;
    timer=setInterval(()=>{setRoute(keys[index%keys.length]);index++},2500);
  };
  const focusRoute=(key)=>{
    if(timer){clearInterval(timer);timer=null}
    clearTimeout(manualTimer);
    setRoute(key);
    manualTimer=setTimeout(()=>{setRoute('');startCycle()},4200);
  };
  people.forEach(el=>{
    const key=el.dataset.saCommandPerson;
    ['mouseenter','focus','click'].forEach(evt=>el.addEventListener(evt,()=>focusRoute(key)));
  });
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){stage.classList.add('is-live');setTimeout(startCycle,1800);observer.disconnect()}
    }),{threshold:.22});
    observer.observe(stage);
  }else{stage.classList.add('is-live');startCycle()}
})();


// V29 — clean Adelaide-to-team network: one trunk, one rail, tidy short branches
(()=>{
  const stage=document.querySelector('.sa-command-stage-v26');
  const svg=stage?.querySelector('.sa-team-branch-overlay');
  const group=svg?.querySelector('.sa-team-branch-paths');
  const hub=stage?.querySelector('.sa-command-hub');
  const origin=stage?.querySelector('.sa-adelaide-origin');
  if(!stage||!svg||!group||!hub||!origin)return;

  // Paul and National Operations are leadership cards. The map network now connects
  // only the local South Australia operations team so the diagram stays readable.
  const targets=[...stage.querySelectorAll('.sa-command-member[data-sa-command-person]')];
  const NS='http://www.w3.org/2000/svg';
  const make=(name,attrs={})=>{
    const el=document.createElementNS(NS,name);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    return el;
  };

  const draw=()=>{
    const sr=stage.getBoundingClientRect();
    if(!sr.width||!sr.height||stage.closest('[hidden]'))return;
    svg.setAttribute('viewBox',`0 0 ${sr.width} ${sr.height}`);
    svg.setAttribute('preserveAspectRatio','none');
    group.innerHTML='';

    const hr=hub.getBoundingClientRect();
    const orr=origin.getBoundingClientRect();
    const sx=orr.left-sr.left+orr.width*.5;
    const sy=orr.top-sr.top+orr.height*.5;
    const hubJoinX=hr.left-sr.left+18;
    const hubJoinY=hr.top-sr.top+18;

    const points=targets.map(target=>{
      const tr=target.getBoundingClientRect();
      return {
        key:target.dataset.saCommandPerson,
        ex:tr.left-sr.left-7,
        ey:tr.top-sr.top+tr.height*.5
      };
    }).sort((a,b)=>a.ey-b.ey);
    if(!points.length)return;

    // Keep the distribution rail just outside the team cards and away from the map.
    const nearestCardX=Math.min(...points.map(p=>p.ex));
    const railX=Math.max(sx+72,nearestCardX-34);
    const firstY=points[0].ey;
    const lastY=points[points.length-1].ey;
    const joinY=Math.max(firstY+6,Math.min(lastY-6,sy));

    // Mark Adelaide as the clear source of the network.
    group.appendChild(make('circle',{cx:sx,cy:sy,r:'6.4',class:'sa-network-root-dot'}));
    group.appendChild(make('circle',{cx:sx,cy:sy,r:'14',class:'sa-network-root-ring'}));

    // Short local tie from the Adelaide point into the hub card, then the clean team trunk.
    group.appendChild(make('path',{
      d:`M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx-2).toFixed(1)} ${(sy+16).toFixed(1)}, ${(hubJoinX-22).toFixed(1)} ${(hubJoinY+2).toFixed(1)}, ${hubJoinX.toFixed(1)} ${hubJoinY.toFixed(1)}`,
      class:'sa-network-trunk'
    }));

    const trunk=make('path',{
      d:`M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx+34).toFixed(1)} ${(sy-2).toFixed(1)}, ${(railX-34).toFixed(1)} ${joinY.toFixed(1)}, ${railX.toFixed(1)} ${joinY.toFixed(1)}`,
      class:'sa-network-trunk'
    });
    group.appendChild(trunk);

    // A single vertical rail replaces the previous bundle of crossing curves.
    group.appendChild(make('path',{
      d:`M ${railX.toFixed(1)} ${firstY.toFixed(1)} L ${railX.toFixed(1)} ${lastY.toFixed(1)}`,
      class:'sa-network-rail'
    }));

    points.forEach(({key,ex,ey})=>{
      const bend=Math.min(14,Math.max(7,(ex-railX)*.35));
      group.appendChild(make('path',{
        d:`M ${railX.toFixed(1)} ${ey.toFixed(1)} C ${(railX+bend).toFixed(1)} ${ey.toFixed(1)}, ${(ex-bend).toFixed(1)} ${ey.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
        class:'sa-team-branch',
        'data-key':key
      }));
      group.appendChild(make('circle',{
        cx:railX,cy:ey,r:'3.2',class:'sa-network-junction','data-key':key
      }));
      group.appendChild(make('circle',{
        cx:ex,cy:ey,r:'4.3',class:'sa-team-branch-dot','data-key':key
      }));
    });
  };

  let raf=0;
  const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)};
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule,{once:true});
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(stage);
  const panel=stage.closest('[data-team-panel="sa"]');
  if(panel && 'MutationObserver' in window){
    new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:['hidden']});
  }
  setTimeout(draw,120);
  setTimeout(draw,700);
})();
