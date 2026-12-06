#!/usr/bin/env node
/**
 * Автообновление данных сайта «Трактор»: матчи и статистика игроков.
 *
 * Берёт календарь и статистику команды с sports.ru, сливает со списком игроков
 * из текущего data.js (номера и амплуа остаются, обновляются цифры) и
 * перезаписывает data.js и data.json. Зависимостей нет, нужен только Node 18+.
 *
 * Запуск:
 *   node update-data.mjs            — обновить файлы
 *   node update-data.mjs --dry      — показать результат, ничего не писать
 *   node update-data.mjs --calendar-file cal.html --stats-file stat.html
 *                                           — взять HTML из файлов (для проверки)
 *
 * Если страница изменилась и разобрать её не получилось, скрипт НЕ трогает
 * старые данные и завершается с ошибкой — сайт продолжает показывать прошлую версию.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA_JS = path.join(ROOT, 'data.js');
const DATA_JSON = path.join(ROOT, 'data.json');

import { CONFIG, parseCalendar, parseStatsAuto, mergePlayers } from './parser.mjs';

// ───────── Файлы ─────────
export function readCurrent() {
  try {
    const ctx = { window: {} };
    vm.runInNewContext(fs.readFileSync(DATA_JS, 'utf8'), ctx);
    return ctx.window.TRAKTOR_DATA || null;
  } catch { return null; }
}

export function renderDataJs(d) {
  const mline = (m) => '  ' + JSON.stringify(m);
  const pline = (p) => '  ' + JSON.stringify(p);
  return `/* Автоматически генерируется update-data.mjs — руками не править */\n` +
    `window.TRAKTOR_DATA = {\n"updated": ${JSON.stringify(d.updated)},\n"statsUpdated": ${JSON.stringify(d.statsUpdated)},\n` +
    `"matches": [\n${d.matches.map(mline).join(',\n')}\n],\n"players": [\n${d.players.map(pline).join(',\n')}\n]\n};\n`;
}

async function getHtml(url, file) {
  if (file) return fs.readFileSync(file, 'utf8');
  let lastErr;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; TraktorFanSiteBot/1.0)', 'accept-language': 'ru-RU,ru;q=0.9' },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 2000 * (i + 1))); }
  }
  throw new Error(`Не удалось скачать ${url}: ${lastErr?.message}`);
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const dry = args.includes('--dry');
  const prev = readCurrent() || { matches: [], players: [] };
  const problems = [];

  // — матчи
  let matches = prev.matches;
  try {
    const found = parseCalendar(await getHtml(CONFIG.calendarUrl, arg('--calendar-file')));
    const playedNew = found.filter((m) => m.score).length, playedOld = prev.matches.filter((m) => m.score).length;
    if (found.length < CONFIG.minMatches) throw new Error(`в календаре найдено только ${found.length} матчей — похоже, вёрстка изменилась`);
    if (playedNew < playedOld) throw new Error(`сыгранных матчей стало меньше (${playedNew} < ${playedOld}) — страница разобрана неверно`);
    matches = found;
    console.log(`Календарь: ${found.length} матчей, сыграно ${playedNew}`);
  } catch (e) { problems.push('Матчи: ' + e.message); }

  // — игроки
  let players = prev.players, statsUpdated = prev.statsUpdated;
  try {
    const rows = parseStatsAuto(await getHtml(CONFIG.statsUrl, arg('--stats-file')), prev.players);
    const { players: merged, matched } = mergePlayers(prev.players, rows, (m) => console.log('  ! ' + m));
    if (matched < Math.min(CONFIG.minStatPlayers, prev.players.length)) throw new Error(`сопоставлено лишь ${matched} игроков из ${rows.length} строк — похоже, вёрстка изменилась`);
    players = merged;
    console.log(`Статистика: ${rows.length} строк, сопоставлено с составом ${matched}, всего игроков ${merged.length}`);
  } catch (e) { problems.push('Игроки: ' + e.message); }

  const changed = JSON.stringify([matches, players]) !== JSON.stringify([prev.matches, prev.players]);
  if (players !== prev.players && JSON.stringify(players) !== JSON.stringify(prev.players)) statsUpdated = new Date().toISOString();
  const next = {
    updated: changed || !prev.updated ? new Date().toISOString() : prev.updated,
    statsUpdated, matches, players,
  };
  if (!changed) console.log('Изменений нет.');
  else if (dry) console.log('--dry: файлы не записаны.');
  else {
    fs.writeFileSync(DATA_JS, renderDataJs(next));
    fs.writeFileSync(DATA_JSON, JSON.stringify(next, null, 1) + '\n');
    console.log('data.js и data.json обновлены.');
  }
  if (problems.length) {
    console.error('\nПРОБЛЕМЫ (старые данные для этих частей сохранены):\n - ' + problems.join('\n - '));
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
