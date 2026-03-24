import { Button, Tile, Stack } from '@carbon/react';
import { ArrowLeft } from '@carbon/react/icons';

export default function Dashboard({ goals, onBack }) {
  const today = new Date().toISOString().slice(0, 10);
  const totalGoals = goals.length;

  const completedToday = goals.filter((g) => {
    if (g.type === 'days') return g.progress.lastCheckin === today;
    if (g.type === 'yesno') return g.progress.completed;
    if (g.type === 'percentage') return g.target && (g.progress.current || 0) >= g.target;
    return false;
  }).length;

  const bestStreak = goals
    .filter((g) => g.type === 'days')
    .reduce((max, g) => Math.max(max, g.progress.streak || 0), 0);

  const percentageGoals = goals.filter((g) => g.type === 'percentage' && g.target);
  const completedPercentage = percentageGoals.filter(
    (g) => (g.progress.current || 0) >= g.target
  ).length;

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7.push(d.toISOString().slice(0, 10));
  }
  const daysGoals = goals.filter((g) => g.type === 'days');
  const weekData = last7.map((date) => {
    const count = daysGoals.filter((g) => (g.progress.checkins || []).includes(date)).length;
    return { date, count, max: daysGoals.length || 1 };
  });
  const dayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

  return (
    <div className="dashboard-view">
      <Button kind="ghost" renderIcon={ArrowLeft} onClick={onBack} className="back-btn">
        Voltar
      </Button>

      <h2 className="section-title">Dashboard</h2>

      <div className="stats-grid">
        <Tile className="stat-tile">
          <span className="stat-tile-icon">🎯</span>
          <span className="stat-tile-value">{totalGoals}</span>
          <span className="stat-tile-label">Metas ativas</span>
        </Tile>
        <Tile className="stat-tile">
          <span className="stat-tile-icon">🔥</span>
          <span className="stat-tile-value">{bestStreak}</span>
          <span className="stat-tile-label">Maior streak</span>
        </Tile>
        <Tile className="stat-tile">
          <span className="stat-tile-icon">✅</span>
          <span className="stat-tile-value">{completedToday}</span>
          <span className="stat-tile-label">Concluidas hoje</span>
        </Tile>
        <Tile className="stat-tile">
          <span className="stat-tile-icon">📈</span>
          <span className="stat-tile-value">{completedPercentage}/{percentageGoals.length || 0}</span>
          <span className="stat-tile-label">Metas % atingidas</span>
        </Tile>
      </div>

      {daysGoals.length > 0 && (
        <Tile className="chart-tile">
          <h4>Consistencia semanal</h4>
          <div className="week-bars">
            {weekData.map((d) => {
              const height = Math.round((d.count / d.max) * 100);
              const dayOfWeek = new Date(d.date + 'T00:00:00').getDay();
              return (
                <div key={d.date} className="week-bar-col">
                  <div className="week-bar-track">
                    <div
                      className={`week-bar-fill ${d.count > 0 ? 'active' : ''}`}
                      style={{ height: `${Math.max(height, 6)}%` }}
                    />
                  </div>
                  <span className="week-bar-label">{dayLabels[dayOfWeek]}</span>
                </div>
              );
            })}
          </div>
        </Tile>
      )}
    </div>
  );
}
