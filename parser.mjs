/**
 * Общий парсер: работает и в Node (update-data.mjs), и в браузере (app.js).
 * Не должен импортировать модули Node.
 */
// ───────── Настройки ─────────
export const CONFIG = {
  calendarUrl: 'https://www.sports.ru/traktor/calendar/',
  statsUrl: 'https://hctraktor.org/team/players/',   // официальный сайт клуба
  origin: 'https://www.sports.ru',
  tournamentFilter: /КХЛ/i,        // берём только матчи КХЛ
  tzOffset: '+03:00',              // sports.ru показывает московское время
  unknownTime: '02:00',            // заглушка для матчей, где время ещё не назначено
  minMatches: 20,                  // защита: меньше — значит, страница разобралась неверно
  minStatPlayers: 10,
};

// Разные написания фамилий на разных сайтах → к написанию на нашем сайте
const ALIASES = { 'лежар': 'легаре', 'хаукеланн': 'хаукеланд' };

// ───────── Мини-парсер HTML (без зависимостей) ─────────
const decode = (s) => s
  .replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;/gi, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const clean = (s) => decode(s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Возвращает таблицы: [{ rows: [{ header: bool, cells: [{text, hrefs}] }] }] */
export function parseTables(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
  const tables = [];
  for (const t of html.match(/<table[\s\S]*?<\/table>/gi) || []) {
    const rows = [];
    for (const r of t.match(/<tr[\s\S]*?<\/tr>/gi) || []) {
      const cells = [];
      let header = false;
      for (const m of r.matchAll(/<t([dh])\b[^>]*>([\s\S]*?)<\/t\1>/gi)) {
        if (m[1].toLowerCase() === 'h') header = true;
        const hrefs = [...m[2].matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map((x) => decode(x[1]));
        cells.push({ text: clean(m[2]), hrefs });
      }
      if (cells.length) rows.push({ header, cells });
    }
    if (rows.length) tables.push({ rows });
  }
  return tables;
}

const absUrl = (h) => (h.startsWith('http') ? h : CONFIG.origin + (h.startsWith('/') ? '' : '/') + h);
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
const findCol = (headers, re) => headers.findIndex((h) => re.test(h));

// ───────── Календарь ─────────
export function parseCalendar(html) {
  const out = [];
  for (const table of parseTables(html)) {
    const hdrRow = table.rows.find((r) => r.header) || table.rows[0];
    const headers = hdrRow.cells.map((c) => c.text);
    const cOpp = findCol(headers, /соперник/i);
    const cScore = findCol(headers, /сч[её]т/i);
    const cTour = findCol(headers, /турнир/i);
    for (const row of table.rows) {
      if (row.header) continue;
      const cells = row.cells;
      const joined = cells.map((c) => c.text).join(' | ');
      const dm = joined.match(/(\d{2})\.(\d{2})\.(\d{4})\D{0,6}(\d{2}):(\d{2})/);
      if (!dm) continue;
      if (cTour >= 0 && cells[cTour] && !CONFIG.tournamentFilter.test(cells[cTour].text)) continue;
      const vi = cells.findIndex((c) => /^(дома|в гостях)$/i.test(c.text));
      if (vi < 0) continue;
      const home = /^дома$/i.test(cells[vi].text);
      let opp = cOpp >= 0 && cells[cOpp] ? cells[cOpp].text : (cells[vi - 1] || {}).text;
      opp = (opp || '').replace(/\s+/g, ' ').trim();
      if (!opp) continue;

      // счёт: колонка «Счёт», иначе любая ячейка вида «2 : 1», кроме даты и чистого времени
      let sc = null, scText = '';
      const cand = cScore >= 0 && cells[cScore] ? [cells[cScore]] : cells.filter((c) => !/^\d{2}:\d{2}$/.test(c.text) && !/\d{2}\.\d{2}\.\d{4}/.test(c.text));
      for (const c of cand) {
        const m = c.text.match(/(?:^|\D)(\d{1,2})\s*:\s*(\d{1,2})(?!\d)/);
        if (m) { sc = [+m[1], +m[2]]; scText = c.text.replace(m[0], ' '); break; }
      }
      let ot;
      if (sc) {
        if (/(^|[^а-яё])от([^а-яё]|$)/i.test(scText)) ot = 'ОТ';
        else if (/(^|[^а-яё])б([^а-яё]|$)/i.test(scText)) ot = 'Б';
      }
      const time = `${dm[4]}:${dm[5]}`;
      const url = row.cells.flatMap((c) => c.hrefs).find((h) => /\/hockey\/match\//.test(h));
      const m = {
        dt: `${dm[3]}-${dm[2]}-${dm[1]}T${time}:00${CONFIG.tzOffset}`,
        timeKnown: time !== CONFIG.unknownTime,
        opp, home,
      };
      if (sc) { m.score = sc; if (ot) m.ot = ot; }
      if (url) m.url = absUrl(url);
      out.push(m);
    }
  }
  const seen = new Set();
  return out
    .filter((m) => { const k = m.dt + m.opp; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => Date.parse(a.dt) - Date.parse(b.dt));
}

// ───────── Статистика игроков ─────────
const num = (t) => { const m = String(t ?? '').replace(',', '.').replace(/[−–]/g, '-').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };
const posOf = (t) => (/вратар/i.test(t) ? 'Вратарь' : /защитн/i.test(t) ? 'Защитник' : /нападающ/i.test(t) ? 'Нападающий' : null);

export function parseStats(html) {
  const rows = [];
  for (const table of parseTables(html)) {
    const hdrRow = table.rows.find((r) => r.header) || table.rows[0];
    const h = hdrRow.cells.map((c) => c.text.replace(/\s+/g, ''));
    const cG = h.findIndex((x) => /^Г$/i.test(x)), cA = h.findIndex((x) => /^П$/i.test(x)), cP = h.findIndex((x) => /^О$/i.test(x));
    const cW = h.findIndex((x) => /^В$/i.test(x));
    const cSv = h.findIndex((x) => /(%ОБ|ОБ%|%отр|ОБ)/i.test(x));
    const isSkaters = cG >= 0 && cA >= 0 && cP >= 0;
    const isGoalies = !isSkaters && cW >= 0 && cSv >= 0;
    if (!isSkaters && !isGoalies) continue;
    const cGP = h.findIndex((x) => /^(М|И)$/i.test(x));
    const cNum = h.findIndex((x) => /^№|^номер/i.test(x));
    const cPos = h.findIndex((x) => /амплуа|поз/i.test(x));
    let cName = h.findIndex((x) => /^(игрок|имя|фамилия)/i.test(x));
    if (cName < 0) {
      // колонка, где больше всего ссылок на людей / самый длинный текст
      const body = table.rows.filter((r) => !r.header).slice(0, 10);
      let best = -1, bestScore = -1;
      hdrRow.cells.forEach((_, i) => {
        const sc = body.reduce((s, r) => s + ((r.cells[i]?.text || '').match(/[А-Яа-яЁё]{3,}\s+[А-Яа-яЁё]{3,}/) ? 1 : 0), 0);
        if (sc > bestScore) { best = i; bestScore = sc; }
      });
      cName = best;
    }
    for (const r of table.rows) {
      if (r.header || r === hdrRow) continue;
      const c = r.cells;
      const nameCell = c[cName]?.text;
      if (!nameCell) continue;
      const rec = { raw: nameCell, pos: posOf(c[cPos]?.text || '') || posOf(nameCell) || (isGoalies ? 'Вратарь' : null) };
      if (cNum >= 0) rec.n = num(c[cNum]?.text);
      if (cGP >= 0) rec.gp = num(c[cGP]?.text);
      if (isSkaters) { rec.g = num(c[cG]?.text); rec.a = num(c[cA]?.text); rec.pts = num(c[cP]?.text); if (rec.pts == null || rec.g == null) continue; }
      else { rec.w = num(c[cW]?.text); rec.svp = num(c[cSv]?.text); if (rec.svp == null) continue; }
      rows.push(rec);
    }
  }
  return rows;
}


/**
 * Разбор статистики с официальной страницы клуба.
 * 1) если на странице есть настоящая таблица — берём её (parseStats);
 * 2) иначе читаем «текстом»: после имени игрока из состава идут числа.
 *    Полевой: матчи, голы, передачи, очки, штраф. Вратарь: матчи, победы, броски, пропущено, % ОБ, КН.
 *    Строка принимается только если сходится самопроверка (очки = голы + передачи; % ОБ в 50–100).
 */
export function textFromHtml(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, '');
  return decode(html.replace(/<[^>]*>/g, ' | ')).replace(/\s+/g, ' ');
}
export function parseStatsText(html, roster) {
  const text = textFromHtml(html), low = text.toLowerCase().replace(/ё/g, 'е');
  const reverseAlias = Object.fromEntries(Object.entries(ALIASES).map(([a, b]) => [b, a]));
  const found = [];
  for (const p of roster) {
    const words = norm(p.name).split(' ');
    const variants = [words, [words[0], ...words.slice(1).map((w) => reverseAlias[w] || w)]];
    for (const w of variants) {
      const m = new RegExp(w.join('[\\s|]+') + '(?![а-я])').exec(low);
      if (m) { found.push({ p, start: m.index, end: m.index + m[0].length }); break; }
    }
  }
  found.sort((a, b) => a.start - b.start);
  const rows = [];
  found.forEach((f, i) => {
    const stop = Math.min(found[i + 1] ? found[i + 1].start : Infinity, f.end + 260);
    const seg = text.slice(f.end, stop).replace(/\b(нападающий|защитник|вратарь)\b/gi, ' ');
    const nums = (seg.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => +x.replace(',', '.'));
    const goalie = f.p.pos === 'Вратарь';
    for (const off of (nums[0] === f.p.n ? [1, 0] : [0, 1])) {
      const v = nums.slice(off);
      if (goalie) {
        if (v.length < 5) continue;
        const [gp, w, , , svp] = v;
        const okSv = (gp === 0 && svp === 0) || (svp >= 50 && svp <= 100);
        if (okSv && w <= gp && gp <= 100) { rows.push({ raw: f.p.name, pos: 'Вратарь', gp, w, svp: gp === 0 ? null : svp }); break; }
      } else {
        if (v.length < 4) continue;
        const [gp, g, a, pts] = v;
        if ([gp, g, a, pts].every(Number.isInteger) && g + a === pts && gp <= 100 && gp >= 0) { rows.push({ raw: f.p.name, pos: f.p.pos, gp, g, a, pts }); break; }
      }
    }
  });
  return rows;
}

/** Таблица, если есть; иначе текстовый разбор. */
export function parseStatsAuto(html, roster) {
  const t = parseStats(html);
  if (t.length >= CONFIG.minStatPlayers) return t;
  return parseStatsText(html, roster);
}

/** Находит игрока из состава по тексту ячейки; null — игрока нет в составе. */
export function matchRoster(raw, roster) {
  let t = ' ' + norm(raw) + ' ';
  for (const [from, to] of Object.entries(ALIASES)) t = t.replace(new RegExp(`(?<=\\s)${from}(?=\\s)`, 'g'), to);
  let best = null, bestLen = 0;
  for (const p of roster) {
    const full = norm(p.name);
    if (t.includes(' ' + full + ' ') && full.length > bestLen) { best = p; bestLen = full.length; }
  }
  if (best) return best;
  // запасной вариант: совпала фамилия и первая буква имени
  const words = t.trim().split(' ');
  const cands = roster.filter((p) => {
    const [first, ...rest] = norm(p.name).split(' ');
    const sur = rest.join(' ');
    return sur && words.includes(sur) && words.some((w) => w[0] === first[0] && w !== sur);
  });
  return cands.length === 1 ? cands[0] : null;
}

function stripName(raw) {
  const words = raw.replace(/\b(нападающий|защитник|вратарь|трактор)\b/gi, ' ').replace(/\s+/g, ' ').trim().split(' ');
  return words.slice(0, 2).join(' '); // «Имя Фамилия»
}

export function mergePlayers(prev, statRows, log = () => {}) {
  const players = prev.map((p) => ({ ...p }));
  let matched = 0;
  for (const s of statRows) {
    let p = matchRoster(s.raw, players);
    if (!p) {
      const name = stripName(s.raw);
      if (!/^[А-ЯЁ][а-яё\-]+ [А-ЯЁ][а-яё\-]+/.test(name)) { log(`пропущена строка: «${s.raw}»`); continue; }
      p = { n: s.n ?? null, name, pos: s.pos || 'Нападающий' };
      players.push(p);
      log(`новый игрок в составе: ${name} (${p.pos})`);
    } else matched++;
    if (s.n && !p.n) p.n = s.n;
    // сезонная статистика не убывает: если страница отстаёт (ещё не учла последний матч), не откатываем цифры назад
    if (s.pts != null && p.pts != null && s.pts < p.pts) continue;
    if (s.gp != null) p.gp = Math.max(s.gp, p.gp ?? 0);
    if (s.pos === 'Вратарь' || p.pos === 'Вратарь') {
      if (s.w != null) p.w = s.w;
      if (s.svp != null) p.svp = s.svp;
    } else { p.g = s.g; p.a = s.a; p.pts = s.pts; }
  }
  players.sort((a, b) => (a.n ?? 999) - (b.n ?? 999) || a.name.localeCompare(b.name, 'ru'));
  return { players, matched };
}

