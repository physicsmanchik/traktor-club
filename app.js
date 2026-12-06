const SITE_NAV = [
  ['index.html','Главная','⌂','home'],
  ['matches.html','Матчи','▦','matches'],
  ['team.html','Игроки','♟','team'],
  ['arena.html','Арена','▤','arena'],
  ['club.html','О клубе','✦','club']
];
const pageKey=document.body.dataset.page||'home';
const navHtml=SITE_NAV.map(([url,label,icon,key])=>`<a class="${pageKey===key?'active':''}" href="${url}">${label}</a>`).join('');
const mobileHtml=SITE_NAV.map(([url,label,icon,key])=>`<a class="${pageKey===key?'active':''}" href="${url}"><b>${icon}</b>${label}</a>`).join('');
const header=document.querySelector('[data-site-header]');
if(header)header.innerHTML=`<div class="topline"></div><div class="wrap header-inner"><a class="brand" href="index.html" aria-label="Трактор — главная"><img src="assets/traktor-logo.webp" alt="Эмблема Трактора"><span><span class="brand-name">ТРАКТОР</span><span class="brand-sub">Челябинск · фан-портал</span></span></a><nav class="main-nav" aria-label="Основная навигация">${navHtml}</nav><button class="menu-btn" id="menuBtn" aria-label="Открыть меню" aria-expanded="false">☰</button></div><nav class="mobile-menu" id="mobileMenu" aria-label="Мобильная навигация">${navHtml}</nav>`;
const footer=document.querySelector('[data-site-footer]');
if(footer)footer.innerHTML=`<div class="wrap">
  <section class="site-promo" aria-label="Заказать похожий сайт">
    <div class="site-promo-copy"><span class="promo-kicker">Сайты под любые задачи</span><h2>ХОЧЕШЬ ТАКОЙ ЖЕ САЙТ?</h2><p>Создаю сайты для бизнеса, личных проектов, магазинов, портфолио, мероприятий и любых других идей. Дизайн, разработка и мобильная версия — обсудим в Telegram.</p></div>
    <a class="promo-telegram" href="https://t.me/Maksi_Vanso" target="_blank" rel="noopener noreferrer"><span class="telegram-mark" aria-hidden="true">➤</span><span><small>НАПИШИ В TELEGRAM</small><strong>@Maksi_Vanso</strong></span><span class="promo-arrow" aria-hidden="true">↗</span></a>
  </section>
  <div class="footer-inner"><a class="footer-mark" href="index.html"><img src="assets/traktor-logo.webp" alt="">ТРАКТОР · ЧЕЛЯБИНСК</a><div class="footer-links"><a href="https://hctraktor.org/" target="_blank" rel="noopener">Сайт клуба ↗</a><a href="https://hctraktor.org/team/players/" target="_blank" rel="noopener">Состав ↗</a><a href="https://hctraktor.org/media/news/" target="_blank" rel="noopener">Новости ↗</a></div></div><p class="copyright">Неофициальный фан-портал болельщиков ХК «Трактор». Не связан с клубом и КХЛ. Календарь и результаты подтягиваются автоматически из открытых источников. Последнее обновление данных: <span data-updated>—</span>. Прямые трансляции не встроены; изменения времени и даты проверяй на официальном сайте.</p></div>`;
const dock=document.querySelector('[data-mobile-dock]');if(dock)dock.innerHTML=mobileHtml;
const menuBtn=document.getElementById('menuBtn'),mobileMenu=document.getElementById('mobileMenu');
if(menuBtn&&mobileMenu){menuBtn.addEventListener('click',()=>{const open=mobileMenu.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));menuBtn.textContent=open?'×':'☰'});mobileMenu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobileMenu.classList.remove('open')))}
document.querySelectorAll('a[href$=".html"]').forEach(link=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const dest=new URL(link.href,location.href);if(dest.origin!==location.origin||dest.pathname===location.pathname)return;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;event.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=dest.href,130)}));window.addEventListener('pageshow',()=>document.body.classList.add('loaded'));
// ───────── Данные: data.js (обновляется автоматически скриптом scripts/update-data.mjs) ─────────
const FALLBACK_DATA={updated:null,statsUpdated:null,matches:[],players:[]};
let D=(window.TRAKTOR_DATA&&Array.isArray(window.TRAKTOR_DATA.matches))?window.TRAKTOR_DATA:FALLBACK_DATA;
const TZ='Europe/Moscow';
const fmt=(opts)=>new Intl.DateTimeFormat('ru-RU',{timeZone:TZ,...opts});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fmtDay=d=>fmt({day:'numeric',month:'long'}).format(d);
const fmtDayFull=d=>fmt({day:'numeric',month:'long',year:'numeric'}).format(d);
const fmtWeekday=d=>cap(fmt({weekday:'long'}).format(d));
const fmtTime=d=>fmt({hour:'2-digit',minute:'2-digit',hour12:false}).format(d);
const fmtStamp=iso=>{if(!iso)return null;const d=new Date(iso);return isNaN(d)?null:`${fmtDayFull(d)}, ${fmtTime(d)} МСК`};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function playerStat(p){
  if(p.pos==='Вратарь'){
    const bits=[];
    if(p.w!=null)bits.push(`${p.w} ${p.w%10===1&&p.w!==11?'победа':[2,3,4].includes(p.w%10)&&![12,13,14].includes(p.w)?'победы':'побед'}`);
    if(p.svp!=null)bits.push(`${String(p.svp).replace('.',',')}% ОБ`);
    return bits.length?bits.join(' · '):'Вратарь';
  }
  if(p.pts==null&&p.g==null)return 'Нет данных';
  return `${p.g??0} Г · ${p.a??0} П · ${p.pts??0} О`;
}
function playerCard(p){return `<article class="player-card"><div class="player-top"><span class="player-number">${p.n??'—'}</span><span class="player-position">${esc(p.pos)}</span></div><div class="player-body"><h3>${esc(p.name)}</h3><div class="player-stat"><b>${playerStat(p)}</b></div></div><div class="statbar"></div></article>`}
const rosterGrid=document.getElementById('rosterGrid');
function renderRoster(){
  if(!rosterGrid)return;
  const players=[...D.players].sort((a,b)=>(a.n??999)-(b.n??999));
  const search=document.getElementById('playerSearch'),position=document.getElementById('positionFilter'),count=document.getElementById('playerCount');
  const q=(search?.value||'').trim().toLocaleLowerCase('ru');
  const f=players.filter(p=>(!q||p.name.toLocaleLowerCase('ru').includes(q)||String(p.n??'').includes(q))&&(!position||position.value==='all'||p.pos===position.value));
  if(count)count.textContent=`Найдено игроков: ${f.length} из ${players.length}`;
  rosterGrid.innerHTML=f.length?f.map(playerCard).join(''):'<div class="empty-state">Игроки не найдены. Измени запрос или фильтр.</div>';
}
if(rosterGrid){document.getElementById('playerSearch')?.addEventListener('input',renderRoster);document.getElementById('positionFilter')?.addEventListener('change',renderRoster)}
const TEAM_LOGOS = {
  'Трактор': {src:'assets/traktor-logo.webp', short:'ТРК', color:'#f1f2f3'},
  'Металлург Мг': {src:'https://api-kids.khl.ru/upload/teams/a93/p7ggp5aoao10q0bvzu233mowe0a9qljt.png', short:'ММГ', color:'#aeb8c2'},
  'Автомобилист': {src:'https://api-kids.khl.ru/upload/teams/bd6/36qpu5h0wrsf5yn77k8mz0daw8tdzksa.png', short:'АВТ', color:'#aeb8c2'},
  'СКА': {src:'https://api-kids.khl.ru/upload/teams/f6d/3xy16zk8bg3296oqbe7i4vpocvt5asdc.png', short:'СКА', color:'#aeb8c2'},
  'Северсталь': {src:'https://api-kids.khl.ru/upload/teams/03d/bnuzpavzfmm4xo1o9v0ooi303bj8eyfh.png', short:'СЕВ', color:'#aeb8c2'},
  'Шанхай Дрэгонс': {src:'https://api-kids.khl.ru/upload/teams/e1c/sfuidra2ttkfqyu4ufjdypi398wt6ovr.png', short:'SD', color:'#aeb8c2'},
  'Сибирь': {src:'https://api-kids.khl.ru/upload/teams/e84/9ancoclr86xh677bs4pjh4rqxb2pffav.png', short:'СИБ', color:'#aeb8c2'},
  'Лада': {src:'https://api-kids.khl.ru/upload/teams/8af/acv64axhzf23g02qomjkvb0ntn95399q.png', short:'ЛАД', color:'#aeb8c2'}
};
function teamIcon(name, size='inline') {
  const SHORTS={'Локомотив':'ЛОК','Ак Барс':'АКБ','Спартак':'СПА','Авангард':'АВГ','Динамо Москва':'ДМО','Динамо Минск':'ДМИ','Амур':'АМР','Нефтехимик':'НХК','ЦСКА':'ЦСК','Барыс':'БАР','Салават Юлаев':'САЛ','Торпедо':'ТОР','Сочи':'СОЧ','Адмирал':'АДМ'};
  const team = TEAM_LOGOS[name] || {src:'', short:SHORTS[name]||(name || 'КХЛ').slice(0,3).toUpperCase(), color:'#aeb8c2'};
  const src = team.src ? `src="${team.src}"` : '';
  const fallbackHidden = team.src ? 'hidden' : '';
  return `<span class="club-icon ${size}" title="${name}" aria-label="Эмблема клуба ${name}"><img class="club-emblem" ${src} alt="Эмблема: ${name}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="club-icon-fallback" ${fallbackHidden} style="--club-color:${team.color}">${team.short}</span></span>`;
}


const CITY={'Локомотив':'Ярославль','Автомобилист':'Екатеринбург','Ак Барс':'Казань','Спартак':'Москва','Авангард':'Омск','СКА':'Санкт-Петербург','Динамо Москва':'Москва','Амур':'Хабаровск','Сибирь':'Новосибирск','Шанхай Дрэгонс':'Шанхай','Нефтехимик':'Нижнекамск','ЦСКА':'Москва','Динамо Минск':'Минск','Барыс':'Астана','Северсталь':'Череповец','Металлург Мг':'Магнитогорск','Лада':'Тольятти','Салават Юлаев':'Уфа','Торпедо':'Нижний Новгород','Сочи':'Сочи','Адмирал':'Владивосток'};
const URAL_DERBY=['Металлург Мг','Автомобилист'];
const ME='Трактор';
const MATCH_LIVE_WINDOW=4*3600*1000; // матч без счёта считаем «текущим» первые 4 часа после начала
function enrich(m){const d=new Date(m.dt);const home=m.home?ME:m.opp,away=m.home?m.opp:ME;let result=null;if(m.score){const mine=m.home?m.score[0]:m.score[1],their=m.home?m.score[1]:m.score[0];result=mine>their?'В':'П'}return {...m,d,homeName:home,awayName:away,result}}
function matchBuckets(){
  const now=Date.now(),all=D.matches.map(enrich).sort((a,b)=>a.d-b.d);
  return {past:all.filter(m=>m.score).reverse(),next:all.filter(m=>!m.score&&m.d.getTime()>now-MATCH_LIVE_WINDOW)};
}
function whenText(m){return m.timeKnown===false?'время уточняется':`${fmtTime(m.d)} · МСК`}
function pastNote(m){const city=m.home?'Челябинск':(CITY[m.opp]||'');return [city,m.ot==='Б'?'буллиты':m.ot==='ОТ'?'овертайм':''].filter(Boolean).join(' · ')}
function nextNote(m){return m.home?'Челябинск · дома':`${CITY[m.opp]||'Выезд'} · выезд`}
function matchTeamsMarkup(m){return `<div class="match-teams-with-logos"><span class="match-team">${teamIcon(m.homeName)}<b>${esc(m.homeName)}</b></span><span class="match-dash">—</span><span class="match-team">${teamIcon(m.awayName)}<b>${esc(m.awayName)}</b></span></div>`}
function matchCard(m,kind){
  if(kind==='past')return `<article class="match-row"><div class="match-datebox"><b>${fmtDay(m.d)}</b>${esc(pastNote(m))}</div><div class="match-row-main">${matchTeamsMarkup(m)}<div class="match-sub">КХЛ · регулярный чемпионат</div></div><div class="score ${m.result==='В'?'win':'loss'}">${m.score[0]}:${m.score[1]}${m.ot?' '+m.ot:''}</div></article>`;
  return `<article class="match-row"><div class="match-datebox"><b>${fmtDay(m.d)}</b>${esc(whenText(m))}</div><div class="match-row-main">${matchTeamsMarkup(m)}<div class="match-sub">КХЛ · ${esc(nextNote(m))}</div></div><span class="status-pill ${URAL_DERBY.includes(m.opp)?'derby':''}">${URAL_DERBY.includes(m.opp)?'Уральское дерби':'Предстоящий'}</span></article>`}
function nextPanel(m){
  const side=(name,away)=>`<div class="derby-side${away?' away':''}">${away?'':`<span class="club-icon hero" data-team-logo="${esc(name)}"></span>`}<div><div class="team-name">${esc(name)}</div><div class="team-city">${esc(name===ME?'Челябинск':(CITY[name]||''))}</div></div>${away?`<span class="club-icon hero" data-team-logo="${esc(name)}"></span>`:''}</div>`;
  const timeBig=m.timeKnown===false?'<div class="time" style="font-size:.5em">время уточняется</div>':`<div class="time">${fmtTime(m.d)}</div>`;
  const place=m.home?'Челябинск · домашний матч':`${CITY[m.opp]||'Выезд'} · выездной матч`;
  return `<div class="derby-panel"><div class="derby-label">${esc(m.homeName)} × ${esc(m.awayName)}</div>${side(m.homeName,false)}<div class="derby-center"><div class="date">${fmtWeekday(m.d)} · ${fmtDay(m.d)}</div>${timeBig}<div class="versus">VS</div><div class="place">${esc(place)}${m.timeKnown===false?'':' · время московское'}</div><div class="derby-actions">${m.url?`<a class="btn primary" href="${esc(m.url)}" target="_blank" rel="noopener">Страница матча ↗</a>`:'<a class="btn primary" href="matches.html">Все матчи ↗</a>'}</div></div>${side(m.awayName,true)}</div>`}
function renderMatches(){
  const {past,next}=matchBuckets();
  const first=next[0];
  document.querySelectorAll('[data-next-panel]').forEach(el=>{el.innerHTML=first?nextPanel(first):'<div class="empty-state">Ближайших матчей в календаре нет. Загляни позже — расписание обновится автоматически.</div>'});
  document.querySelectorAll('[data-next-title]').forEach(el=>{el.textContent=first?(URAL_DERBY.includes(first.opp)?`Уральское дерби · «${first.opp}»`:`Соперник · «${first.opp}»`):'Ближайший матч'});
  document.querySelectorAll('[data-next-kicker]').forEach(el=>{el.textContent=first?`Ближайший матч · ${fmtDay(first.d)}`:'Ближайший матч'});
  document.querySelectorAll('[data-next-pill]').forEach(el=>{el.textContent=first?(first.home?'Челябинск · дома':`${CITY[first.opp]||'Выезд'} · выезд`):''});
  document.querySelectorAll('[data-next-home]').forEach(el=>{const h=next.find(m=>m.home);el.innerHTML=h?`<strong>Следующая домашняя игра</strong><span>${fmtDay(h.d)} · ${h.timeKnown===false?'время уточняется':fmtTime(h.d)+' МСК'} · «Трактор» — «${esc(h.opp)}» · Челябинск</span>`:'';el.hidden=!h});
  const pastTarget=document.getElementById('pastMatches');
  if(pastTarget){const lim=Number(pastTarget.dataset.limit||5);const all=pastTarget.dataset.expanded==='1';pastTarget.innerHTML=past.length?(all?past:past.slice(0,lim)).map(m=>matchCard(m,'past')).join(''):'<div class="empty-state">Сыгранных матчей пока нет.</div>';
    let btn=document.getElementById('pastMore');
    if(past.length>lim){if(!btn){btn=document.createElement('button');btn.id='pastMore';btn.type='button';btn.className='btn ghost';btn.style.marginTop='18px';btn.addEventListener('click',()=>{pastTarget.dataset.expanded=pastTarget.dataset.expanded==='1'?'0':'1';renderMatches()});pastTarget.after(btn)}btn.textContent=all?'Свернуть ↑':`Показать все матчи сезона (${past.length}) ↓`}else if(btn)btn.remove();
    const w=past.filter(m=>m.result==='В').length;const sum=document.querySelector('[data-season-summary]');if(sum)sum.textContent=`Сыграно ${past.length} · побед ${w} · поражений ${past.length-w}`}
  document.querySelectorAll('[data-last-result]').forEach(el=>{const l=past[0];el.textContent=l?`Последняя завершённая игра: ${fmtDay(l.d)} — «${l.homeName}» ${l.score[0]}:${l.score[1]}${l.ot?' ('+l.ot+')':''} «${l.awayName}».`:''});
  const nextTarget=document.getElementById('upcomingMatches');
  if(nextTarget){const start=Number(nextTarget.dataset.startIndex||0),lim=Number(nextTarget.dataset.limit||8);const list=next.slice(start,start+lim);nextTarget.innerHTML=list.length?list.map(m=>matchCard(m,'next')).join(''):'<div class="empty-state">Новых матчей в календаре пока нет.</div>'}
  const stamp=fmtStamp(D.updated);
  document.querySelectorAll('[data-updated]').forEach(el=>{el.textContent=stamp||'—'});
  document.querySelectorAll('[data-stats-updated]').forEach(el=>{el.textContent=fmtStamp(D.statsUpdated)||'—'});
  document.querySelectorAll('[data-team-logo]').forEach(el=>{const name=el.getAttribute('data-team-logo');el.outerHTML=teamIcon(name,'hero')});
}
function renderAll(){renderMatches();renderRoster()}
renderAll();
// Необязательно: свежие данные без передеплоя сайта. Укажи в data-url адрес data.json (например raw.githubusercontent.com/…/data.json) у <body>.
(()=>{const url=document.body.dataset.dataUrl;if(!url)return;fetch(url,{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{if(j&&Array.isArray(j.matches)&&Array.isArray(j.players)&&(!D.updated||!j.updated||new Date(j.updated)>=new Date(D.updated))){D=j;renderAll()}}).catch(()=>{})})();
// Живое обновление при открытии страницы: матчи и очки тянутся из sports.ru через CORS-прокси (работает на сайте в интернете, не из папки).
// Если что-то не вышло — молча остаются данные из data.js. Результат кэшируется в браузере на 15 минут.
(async()=>{
  if(location.protocol==='file:'||document.body.dataset.live==='off')return;
  const KEY='traktor-live-v1';
  const ts=x=>x?Date.parse(x)||0:0;
  try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.d&&Date.now()-c.t<15*60e3){if(ts(c.d.updated)>ts(D.updated)){D=c.d;renderAll()}return}}catch(_){}
  let P;try{P=await import('./scripts/parser.mjs')}catch(_){return}
  const proxies=(window.TRAKTOR_PROXIES)||[u=>'https://corsproxy.io/?url='+encodeURIComponent(u),u=>'https://api.allorigins.win/raw?url='+encodeURIComponent(u)];
  const get=async url=>{for(const p of proxies){try{const r=await fetch(p(url),{signal:AbortSignal.timeout(12000)});if(r.ok){const t=await r.text();if(t.length>2000)return t}}catch(_){}}return null};
  const [cal,st]=await Promise.all([get(P.CONFIG.calendarUrl),get(P.CONFIG.statsUrl)]);
  const next={...D};let changed=false;
  try{if(cal){const m=P.parseCalendar(cal);const nn=m.filter(x=>x.score).length,on=D.matches.filter(x=>x.score).length;
    if(m.length>=P.CONFIG.minMatches&&nn>=on&&JSON.stringify(m)!==JSON.stringify(D.matches)){next.matches=m;changed=true}}}catch(_){}
  try{if(st){const rows=P.parseStatsAuto(st,D.players);const r=P.mergePlayers(D.players,rows);
    if(r.matched>=Math.min(P.CONFIG.minStatPlayers,D.players.length)&&JSON.stringify(r.players)!==JSON.stringify(D.players)){next.players=r.players;next.statsUpdated=new Date().toISOString();changed=true}}}catch(_){}
  if(changed){next.updated=new Date().toISOString();D=next;renderAll()}
  try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),d:D}))}catch(_){}
})();
// Gallery lightbox
const lightbox=document.getElementById('lightbox');if(lightbox){const boxImg=lightbox.querySelector('img');const close=()=>lightbox.classList.remove('open');document.querySelectorAll('[data-lightbox]').forEach(el=>el.addEventListener('click',()=>{boxImg.src=el.dataset.full||el.querySelector('img').src;lightbox.classList.add('open')}));lightbox.querySelector('button').addEventListener('click',close);lightbox.addEventListener('click',e=>{if(e.target===lightbox)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}


// Cinematic intro: display once per browser tab, with a skip control.
(() => {
  const intro = document.getElementById('traktorIntro');
  if (!intro) return;
  let seen = false;
  try { seen = sessionStorage.getItem('traktor-intro-seen') === '1'; } catch (_) {}
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seen || reduced) { intro.remove(); return; }
  try { sessionStorage.setItem('traktor-intro-seen', '1'); } catch (_) {}
  let closed = false;
  const closeIntro = () => {
    if (closed) return;
    closed = true;
    intro.classList.add('is-hiding');
    window.setTimeout(() => intro.remove(), 900);
  };
  intro.querySelector('[data-intro-skip]')?.addEventListener('click', closeIntro);
  window.setTimeout(closeIntro, 4200);
})();
