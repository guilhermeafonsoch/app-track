import { useState } from 'react';
import { GOAL_TYPES, CATEGORIES, SORT_OPTIONS } from '../utils/goalTypes';

const typeIcons = { days: '🔥', numerical: '📊', percentage: '📈', yesno: '✅' };
const VALID_TYPES = Object.keys(GOAL_TYPES);

function safeTypeClass(type) {
  return VALID_TYPES.includes(type) ? type : 'unknown';
}

function getDeadlineInfo(deadline) {
  if (!deadline) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const dl = new Date(deadline + 'T00:00:00');
  const diff = Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { text: 'Expirado', cls: 'deadline-expired' };
  if (diff === 0) return { text: 'Hoje!', cls: 'deadline-today' };
  if (diff <= 3) return { text: `${diff}d restantes`, cls: 'deadline-soon' };
  return { text: `${diff}d restantes`, cls: 'deadline-ok' };
}

function getProgressValue(goal) {
  switch (goal.type) {
    case 'days': return goal.progress.streak || 0;
    case 'numerical': return goal.progress.total || 0;
    case 'percentage': return goal.target ? ((goal.progress.current || 0) / goal.target) : 0;
    case 'yesno': return goal.progress.completed ? 1 : 0;
    default: return 0;
  }
}

function progressSummary(goal) {
  switch (goal.type) {
    case 'days':
      return `${goal.progress.streak} dia${goal.progress.streak !== 1 ? 's' : ''} seguidos`;
    case 'numerical':
      return `${goal.progress.total}${goal.unit ? ' ' + goal.unit : ''}`;
    case 'percentage': {
      const pct = goal.target ? Math.round(((goal.progress.current || 0) / goal.target) * 100) : 0;
      return `${goal.progress.current || 0}/${goal.target}${goal.unit ? ' ' + goal.unit : ''} (${pct}%)`;
    }
    case 'yesno':
      return goal.progress.completed ? 'Concluido' : 'Pendente';
    default:
      return '';
  }
}

function sortGoals(goals, sortBy) {
  const sorted = [...goals];
  switch (sortBy) {
    case 'oldest':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case 'alpha':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'type':
      return sorted.sort((a, b) => a.type.localeCompare(b.type));
    case 'progress':
      return sorted.sort((a, b) => getProgressValue(b) - getProgressValue(a));
    case 'newest':
    default:
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export default function GoalList({ goals, onSelect, onDelete }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  let filtered = goals;
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (g) => g.name.toLowerCase().includes(q) || (g.description || '').toLowerCase().includes(q)
    );
  }
  if (categoryFilter !== 'all') {
    filtered = filtered.filter((g) => (g.category || 'other') === categoryFilter);
  }
  filtered = sortGoals(filtered, sortBy);

  if (goals.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">🚀</span>
        <h3>Comece sua jornada</h3>
        <p>Adicione sua primeira meta e acompanhe seu progresso dia a dia.</p>
      </div>
    );
  }

  function handleDelete(e, id) {
    e.stopPropagation();
    if (window.confirm('Tem certeza que deseja excluir esta meta?')) {
      onDelete(id);
    }
  }

  const usedCategories = new Set(goals.map((g) => g.category || 'other'));
  const categoryTabs = [CATEGORIES.all, ...Object.values(CATEGORIES).filter(
    (c) => c.key !== 'all' && usedCategories.has(c.key)
  )];

  return (
    <div className="goal-list-wrapper">
      <div className="list-toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="Buscar metas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          {Object.values(SORT_OPTIONS).map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
      </div>

      {categoryTabs.length > 2 && (
        <div className="category-tabs">
          {categoryTabs.map((c) => (
            <button
              key={c.key}
              className={`category-tab ${categoryFilter === c.key ? 'active' : ''}`}
              onClick={() => setCategoryFilter(c.key)}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state" style={{ padding: '40px 20px' }}>
          <p>Nenhuma meta encontrada.</p>
        </div>
      ) : (
        <ul className="goal-list">
          {filtered.map((goal) => {
            const cls = safeTypeClass(goal.type);
            const dl = getDeadlineInfo(goal.deadline);
            const cat = CATEGORIES[goal.category] || CATEGORIES.other;
            const pct = goal.type === 'percentage' && goal.target
              ? Math.round(((goal.progress.current || 0) / goal.target) * 100)
              : null;

            return (
              <li key={goal.id} className={`goal-card type-${cls}`} onClick={() => onSelect(goal.id)}>
                <div className="goal-card-header">
                  <div className="goal-card-badges">
                    <span className={`badge badge-${cls}`}>
                      {typeIcons[goal.type] || '📌'} {GOAL_TYPES[goal.type]?.label || goal.type}
                    </span>
                    <span className="badge badge-category">{cat.icon} {cat.label}</span>
                  </div>
                  <button
                    className="btn-icon btn-delete"
                    onClick={(e) => handleDelete(e, goal.id)}
                    title="Excluir meta"
                  >
                    ×
                  </button>
                </div>
                <h3>{goal.name}</h3>
                {goal.description && <p className="goal-desc">{goal.description}</p>}

                {pct !== null && (
                  <div className="progress-bar-wrapper">
                    <div className="progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    <span className="progress-bar-label">{pct}%</span>
                  </div>
                )}

                <div className="goal-card-footer">
                  <div className={`goal-progress type-${cls}`}>
                    {progressSummary(goal)}
                  </div>
                  {dl && <span className={`deadline-badge ${dl.cls}`}>{dl.text}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
