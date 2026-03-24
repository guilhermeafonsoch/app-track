import { Tile } from '@carbon/react';

export default function StreakHeatmap({ checkins = [] }) {
  const today = new Date();
  const weeks = 16;
  const totalDays = weeks * 7;
  const checkinSet = new Set(checkins);

  const days = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, active: checkinSet.has(key) });
  }

  const grid = [];
  for (let i = 0; i < days.length; i += 7) {
    grid.push(days.slice(i, i + 7));
  }

  const months = [];
  let lastMonth = '';
  grid.forEach((week, wi) => {
    const d = new Date(week[0].date);
    const m = d.toLocaleString('pt-BR', { month: 'short' });
    if (m !== lastMonth) {
      months.push({ label: m, col: wi });
      lastMonth = m;
    }
  });

  return (
    <div className="heatmap-container">
      <h5>Calendario de Check-ins</h5>
      <div className="heatmap-months">
        {months.map((m, i) => (
          <span key={i} style={{ gridColumnStart: m.col + 1 }}>{m.label}</span>
        ))}
      </div>
      <div className="heatmap-grid">
        {grid.map((week, wi) => (
          <div key={wi} className="heatmap-col">
            {week.map((day) => (
              <div
                key={day.date}
                className={`heatmap-cell ${day.active ? 'active' : ''}`}
                title={`${day.date}${day.active ? ' ✓' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span>Menos</span>
        <div className="heatmap-cell" />
        <div className="heatmap-cell active" />
        <span>Mais</span>
      </div>
    </div>
  );
}
