
(async () => {
  try {
    const response = await fetch('data/khl.json?ts=' + Date.now(), {
      cache: 'no-store'
    });

    if (!response.ok) throw new Error('Не удалось загрузить статистику');

    const data = await response.json();
    const matches = data.traktor_matches || data.matches || [];

    const parsed = matches.map(item => {
      const e = item.event || item;
      const a = e.team_a || {};
      const b = e.team_b || {};

      if (Number(a.id) !== 28 && Number(b.id) !== 28) return null;

      const score = item.score || e.score || '';
      const finished = e.game_state_key === 'finished';

      const rawDate = Number(item.start_at || e.start_at || item.start_at_day || e.start_at_day || 0);
      const date = rawDate
        ? new Date(rawDate > 1e12 ? rawDate : rawDate * 1000)
        : null;

      return {
        home: a.name || 'Команда',
        away: b.name || 'Команда',
        score: score || '—',
        finished,
        date: date ? date.toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long'
        }) : 'Дата уточняется',
        timestamp: date ? date.getTime() : 0,
        result: finished && score.includes(':')
          ? (() => {
              const [x, y] = score.split(':').map(Number);
              const goals = Number(a.id) === 28 ? x : y;
              const against = Number(a.id) === 28 ? y : x;
              return goals > against ? 'В' : goals < against ? 'П' : 'Н';
            })()
          : ''
      };
    }).filter(Boolean);

    const past = parsed
      .filter(m => m.finished)
      .sort((a, b) => b.timestamp - a.timestamp);

    const upcoming = parsed
      .filter(m => !m.finished)
      .sort((a, b) => a.timestamp - b.timestamp);

    if (past.length && document.getElementById('pastMatches')) {
      lastMatches.splice(0, lastMatches.length, ...past);
      document.getElementById('pastMatches').innerHTML =
        lastMatches.map(m => matchCard({
          ...m,
          note: 'КХЛ · Челябинск'
        }, 'past')).join('');
    }

    if (upcoming.length && document.getElementById('upcomingMatches')) {
      upcomingMatches.splice(0, upcomingMatches.length, ...upcoming);
      document.getElementById('upcomingMatches').innerHTML =
        upcomingMatches.map(m => matchCard({
          ...m,
          time: '',
          note: 'КХЛ'
        }, 'next')).join('');
    }

    console.log('Матчи Трактора обновлены:', parsed.length);
  } catch (error) {
    console.error('Ошибка обновления матчей:', error);
  }
})();
