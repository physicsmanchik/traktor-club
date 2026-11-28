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
if(header)header.innerHTML=`<div class="topline"></div><div class="wrap header-inner"><a class="brand" href="index.html" aria-label="Трактор — главная"><img src="assets/traktor-logo.webp" alt="Эмблема Трактора"><span><span class="brand-name">ТРАКТОР</span><span class="brand-sub">Челябинск · фан-портал</span></span></a><nav class="main-nav" aria-label="Основная навигация">${navHtml}</nav><a class="header-action" href="matches.html#main-match">Матч с Металлургом ↗</a><button class="menu-btn" id="menuBtn" aria-label="Открыть меню" aria-expanded="false">☰</button></div><nav class="mobile-menu" id="mobileMenu" aria-label="Мобильная навигация">${navHtml}</nav>`;
const footer=document.querySelector('[data-site-footer]');
if(footer)footer.innerHTML=`<div class="wrap">
  <section class="site-promo" aria-label="Заказать похожий сайт">
    <div class="site-promo-copy"><span class="promo-kicker">Сайты под любые задачи</span><h2>ХОЧЕШЬ ТАКОЙ ЖЕ САЙТ?</h2><p>Создаю сайты для бизнеса, личных проектов, магазинов, портфолио, мероприятий и любых других идей. Дизайн, разработка и мобильная версия — обсудим в Telegram.</p></div>
    <a class="promo-telegram" href="https://t.me/Maksi_Vanso" target="_blank" rel="noopener noreferrer"><span class="telegram-mark" aria-hidden="true">➤</span><span><small>НАПИШИ В TELEGRAM</small><strong>@Maksi_Vanso</strong></span><span class="promo-arrow" aria-hidden="true">↗</span></a>
  </section>
  <div class="footer-inner"><a class="footer-mark" href="index.html"><img src="assets/traktor-logo.webp" alt="">ТРАКТОР · ЧЕЛЯБИНСК</a><div class="footer-links"><a href="https://hctraktor.org/" target="_blank" rel="noopener">Сайт клуба ↗</a><a href="https://hctraktor.org/team/players/" target="_blank" rel="noopener">Состав ↗</a><a href="https://hctraktor.org/media/news/" target="_blank" rel="noopener">Новости ↗</a></div></div><p class="copyright">Неофициальный фан-портал болельщиков ХК «Трактор». Не связан с клубом и КХЛ. Календарь и результаты сверены по публичным материалам на 18 ноября 2026 года. Динамические данные и прямые трансляции не встроены; проверяй актуальные изменения на официальном сайте.</p></div>`;
const dock=document.querySelector('[data-mobile-dock]');if(dock)dock.innerHTML=mobileHtml;
const menuBtn=document.getElementById('menuBtn'),mobileMenu=document.getElementById('mobileMenu');
if(menuBtn&&mobileMenu){menuBtn.addEventListener('click',()=>{const open=mobileMenu.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));menuBtn.textContent=open?'×':'☰'});mobileMenu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobileMenu.classList.remove('open')))}
document.querySelectorAll('a[href$=".html"]').forEach(link=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const dest=new URL(link.href,location.href);if(dest.origin!==location.origin||dest.pathname===location.pathname)return;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;event.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=dest.href,130)}));window.addEventListener('pageshow',()=>document.body.classList.add('loaded'));
const players = [
  {n:2,name:'Григорий Дронов',pos:'Защитник',p:'5 Г · 15 П · 20 О'},
  {n:7,name:'Максим Джиошвили',pos:'Нападающий',p:'3 Г · 1 П · 4 О'},
  {n:9,name:'Владислав Валенцов',pos:'Защитник',p:'1 Г · 8 П · 9 О'},
  {n:10,name:'Артемий Низамеев',pos:'Нападающий',p:'6 Г · 5 П · 11 О'},
  {n:11,name:'Степан Горбунов',pos:'Нападающий',p:'1 Г · 0 П · 1 О'},
  {n:12,name:'Александр Рыков',pos:'Нападающий',p:'1 Г · 4 П · 5 О'},
  {n:13,name:'Борис Катчук',pos:'Нападающий',p:'5 Г · 9 П · 14 О'},
  {n:16,name:'Александр Шэн',pos:'Нападающий',p:'2 Г · 1 П · 3 О'},
  {n:20,name:'Сергей Мыльников',pos:'Вратарь',p:'Вратарь'},
  {n:24,name:'Дмитрий Бреус',pos:'Защитник',p:'0 Г · 0 П · 0 О'},
  {n:25,name:'Владимир Жарков',pos:'Нападающий',p:'0 Г · 1 П · 1 О'},
  {n:28,name:'Андрей Чивилёв',pos:'Нападающий',p:'0 Г · 2 П · 2 О'},
  {n:29,name:'Нэйтан Легаре',pos:'Нападающий',p:'12 Г · 7 П · 19 О'},
  {n:30,name:'Денис Утенков',pos:'Вратарь',p:'Вратарь'},
  {n:37,name:'Артём Удот',pos:'Нападающий',p:'0 Г · 1 П · 1 О'},
  {n:40,name:'Хенрик Хаукеланд',pos:'Вратарь',p:'6 побед · 92,1% ОБ'},
  {n:45,name:'Михаил Рольгизер',pos:'Нападающий',p:'6 Г · 6 П · 12 О'},
  {n:72,name:'Сергей Телегин',pos:'Защитник',p:'1 Г · 3 П · 4 О'},
  {n:74,name:'Виталий Кравцов',pos:'Нападающий',p:'0 Г · 0 П · 0 О'},
  {n:79,name:'Алексей Савельев',pos:'Защитник',p:'1 Г · 0 П · 1 О'},
  {n:82,name:'Андрей Прибыльский',pos:'Защитник',p:'0 Г · 2 П · 2 О'},
  {n:84,name:'Иван Выдренков',pos:'Защитник',p:'3 Г · 6 П · 9 О'},
  {n:87,name:'Андрей Светлаков',pos:'Нападающий',p:'5 Г · 10 П · 15 О'},
  {n:89,name:'Ярослав Федосеев',pos:'Защитник',p:'1 Г · 2 П · 3 О'},
  {n:90,name:'Никита Сошников',pos:'Нападающий',p:'3 Г · 6 П · 9 О'},
  {n:94,name:'Михаил Григоренко',pos:'Нападающий',p:'7 Г · 8 П · 15 О'},
  {n:97,name:'Андрей Матюшин',pos:'Нападающий',p:'1 Г · 0 П · 1 О'}
];

function playerCard(p){return `<article class="player-card"><div class="player-top"><span class="player-number">${p.n}</span><span class="player-position">${p.pos}</span></div><div class="player-body"><h3>${p.name}</h3><div class="player-stat"><b>${p.p}</b></div></div><div class="statbar"></div></article>`}
const rosterGrid=document.getElementById('rosterGrid');
if(rosterGrid){const search=document.getElementById('playerSearch'),position=document.getElementById('positionFilter'),count=document.getElementById('playerCount');const render=()=>{const q=(search?.value||'').trim().toLocaleLowerCase('ru');const f=players.filter(p=>(!q||p.name.toLocaleLowerCase('ru').includes(q)||String(p.n).includes(q))&&(!position||position.value==='all'||p.pos===position.value));if(count)count.textContent=`Найдено игроков: ${f.length} из ${players.length}`;rosterGrid.innerHTML=f.length?f.map(playerCard).join(''):'<div class="empty-state">Игроки не найдены. Измени запрос или фильтр.</div>'};search?.addEventListener('input',render);position?.addEventListener('change',render);render()}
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
  const team = TEAM_LOGOS[name] || {src:'', short:(name || 'КХЛ').slice(0,3).toUpperCase(), color:'#7b858d'};
  const src = team.src ? `src="${team.src}"` : '';
  const fallbackHidden = team.src ? 'hidden' : '';
  return `<span class="club-icon ${size}" title="${name}" aria-label="Эмблема клуба ${name}"><img class="club-emblem" ${src} alt="Эмблема: ${name}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="club-icon-fallback" ${fallbackHidden} style="--club-color:${team.color}">${team.short}</span></span>`;
}


const lastMatches=[
 {date:'17 ноября',home:'Сибирь',away:'Трактор',score:'4:1',result:'П',note:'Новосибирск'},
 {date:'15 ноября',home:'СКА',away:'Трактор',score:'1:5',result:'В',note:'Санкт-Петербург'},
 {date:'13 ноября',home:'Северсталь',away:'Трактор',score:'4:3 Б',result:'П',note:'Череповец · буллиты'},
 {date:'10 ноября',home:'Трактор',away:'Шанхай Дрэгонс',score:'5:2',result:'В',note:'Челябинск'},
 {date:'8 ноября',home:'Трактор',away:'Автомобилист',score:'2:3 Б',result:'П',note:'Челябинск · буллиты'}
];
const upcomingMatches=[
 {date:'19 ноября',time:'19:00',home:'Металлург Мг',away:'Трактор',note:'Магнитогорск · Арена-Металлург · выезд',event:'Главный матч'},
 {date:'24 ноября',time:'19:00',home:'Трактор',away:'Лада',note:'Челябинск · дома'},
 {date:'26 ноября',time:'19:00',home:'Трактор',away:'Автомобилист',note:'Челябинск · дома'},
 {date:'28 ноября',time:'16:00',home:'Трактор',away:'Металлург Мг',note:'Челябинск · дома'}
];
document.querySelectorAll('[data-team-logo]').forEach(el=>{const name=el.getAttribute('data-team-logo');el.outerHTML=teamIcon(name,'hero')});
function matchTeamsMarkup(m){return `<div class="match-teams-with-logos"><span class="match-team">${teamIcon(m.home)}<b>${m.home}</b></span><span class="match-dash">—</span><span class="match-team">${teamIcon(m.away)}<b>${m.away}</b></span></div>`}
function matchCard(m,kind){if(kind==='past')return `<article class="match-row"><div class="match-datebox"><b>${m.date}</b>${m.note}</div><div class="match-row-main">${matchTeamsMarkup(m)}<div class="match-sub">КХЛ · регулярный чемпионат</div></div><div class="score ${m.result==='В'?'win':'loss'}">${m.score}</div></article>`;return `<article class="match-row"><div class="match-datebox"><b>${m.date}</b>${m.time} · местное</div><div class="match-row-main">${matchTeamsMarkup(m)}<div class="match-sub">КХЛ · ${m.note}</div></div><span class="status-pill ${m.derby?'derby':''}">${m.event||'Предстоящий'}</span></article>`}
const pastTarget=document.getElementById('pastMatches');if(pastTarget)pastTarget.innerHTML=lastMatches.map(m=>matchCard(m,'past')).join('');
const nextTarget=document.getElementById('upcomingMatches');if(nextTarget){const startIndex=Number(nextTarget.dataset.startIndex||0);nextTarget.innerHTML=upcomingMatches.slice(startIndex).map(m=>matchCard(m,'next')).join('')}
const nearestTarget=document.getElementById('nearestMatch');if(nearestTarget){const matchIndex=Number(nearestTarget.dataset.matchIndex||0);nearestTarget.innerHTML=matchCard(upcomingMatches[matchIndex]||upcomingMatches[0],'next')}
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
