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

  // Weekly consistency: for days-type goals, how many of the last 7 days had at least one check-in
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7.push(d.toISOString().slice(0, 10));
  }

  const daysGoals = goals.filter((g) => g.type === 'days');
  const weekData = last7.map((date) => {
    const count = daysGoals.filter((g) =>
      (g.progress.checkins || []).includes(date)
    ).length;
    return { date, count, max: daysGoals.length || 1 };
  });

  const dayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

  return (
    <div className="dashboard">
      <button className="btn btn-back" onClick={onBack}>
        ← Voltar
      </button>

      <h2 className="dashboard-title">Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card-icon">🎯</span>
          <span className="stat-card-value">{totalGoals}</span>
          <span className="stat-card-label">Metas ativas</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">🔥</span>
          <span className="stat-card-value">{bestStreak}</span>
          <span className="stat-card-label">Maior streak</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">✅</span>
          <span className="stat-card-value">{completedToday}</span>
          <span className="stat-card-label">Concluidas hoje</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">📈</span>
          <span className="stat-card-value">{completedPercentage}/{percentageGoals.length || 0}</span>
          <span className="stat-card-label">Metas % atingidas</span>
        </div>
      </div>

      {daysGoals.length > 0 && (
        <div className="weekly-chart">
          <h3>Consistencia semanal</h3>
          <div className="week-bars">
            {weekData.map((d, i) => {
              const height = Math.round((d.count / d.max) * 100);
              const dayOfWeek = new Date(d.date + 'T00:00:00').getDay();
              return (
                <div key={d.date} className="week-bar-col">
                  <div className="week-bar-track">
                    <div
                      className={`week-bar-fill ${d.count > 0 ? 'active' : ''}`}
                      style={{ height: `${Math.max(height, 4)}%` }}
                    />
                  </div>
                  <span className="week-bar-label">{dayLabels[dayOfWeek]}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
