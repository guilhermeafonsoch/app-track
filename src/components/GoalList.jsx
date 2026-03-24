import { GOAL_TYPES } from '../utils/goalTypes';

const typeIcons = {
  days: '🔥',
  numerical: '📊',
  yesno: '✅',
};

const VALID_TYPES = Object.keys(GOAL_TYPES);

function safeTypeClass(type) {
  return VALID_TYPES.includes(type) ? type : 'unknown';
}

function progressSummary(goal) {
  switch (goal.type) {
    case 'days':
      return `${goal.progress.streak} dia${goal.progress.streak !== 1 ? 's' : ''} seguidos`;
    case 'numerical':
      return `${goal.progress.total}${goal.unit ? ' ' + goal.unit : ''}`;
    case 'yesno':
      return goal.progress.completed ? 'Concluido' : 'Pendente';
    default:
      return '';
  }
}

export default function GoalList({ goals, onSelect, onDelete }) {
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
    if (window.confirm('Tem certeza que deseja excluir esta meta? Esta acao nao pode ser desfeita.')) {
      onDelete(id);
    }
  }

  return (
    <ul className="goal-list">
      {goals.map((goal) => {
        const cls = safeTypeClass(goal.type);
        return (
          <li
            key={goal.id}
            className={`goal-card type-${cls}`}
            onClick={() => onSelect(goal.id)}
          >
            <div className="goal-card-header">
              <span className={`badge badge-${cls}`}>
                {typeIcons[goal.type] || '📌'} {GOAL_TYPES[goal.type]?.label || goal.type}
              </span>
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
            <div className={`goal-progress type-${cls}`}>
              {progressSummary(goal)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
