import { useState } from 'react';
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

export default function GoalDetail({ goal, onUpdate, onBack }) {
  const [numValue, setNumValue] = useState('');

  function handleDaysCheckin() {
    onUpdate(goal.id, null);
  }

  function handleNumericalAdd(e) {
    e.preventDefault();
    const val = parseFloat(numValue);
    if (isNaN(val)) return;
    onUpdate(goal.id, val);
    setNumValue('');
  }

  function handleYesNo(value) {
    onUpdate(goal.id, value);
  }

  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = goal.type === 'days' && goal.progress.lastCheckin === today;

  return (
    <div className="goal-detail">
      <button className="btn btn-back" onClick={onBack}>
        ← Voltar
      </button>

      <div className="goal-detail-card">
        <div className="goal-detail-header">
          <span className={`badge badge-${safeTypeClass(goal.type)}`}>
            {typeIcons[goal.type]} {GOAL_TYPES[goal.type]?.label}
          </span>
          <h2>{goal.name}</h2>
          {goal.description && <p className="goal-desc">{goal.description}</p>}
        </div>

        <div className="goal-detail-progress">
          {goal.type === 'days' && (
            <>
              <div className="stat">
                <span className="stat-value">{goal.progress.streak}</span>
                <span className="stat-label">
                  dia{goal.progress.streak !== 1 ? 's' : ''} seguidos
                </span>
              </div>
              <button
                className="btn btn-primary btn-large"
                onClick={handleDaysCheckin}
                disabled={checkedInToday}
              >
                {checkedInToday ? '✓ Check-in feito hoje' : '🔥 Marcar dia de hoje'}
              </button>
            </>
          )}

          {goal.type === 'numerical' && (
            <>
              <div className="stat">
                <span className="stat-value">
                  {goal.progress.total}
                  {goal.unit ? ` ${goal.unit}` : ''}
                </span>
                <span className="stat-label">total acumulado</span>
              </div>
              <form className="inline-form" onSubmit={handleNumericalAdd}>
                <input
                  type="number"
                  step="any"
                  value={numValue}
                  onChange={(e) => setNumValue(e.target.value)}
                  placeholder={`Valor${goal.unit ? ' em ' + goal.unit : ''}`}
                />
                <button type="submit" className="btn btn-primary">
                  Adicionar
                </button>
              </form>
              {goal.progress.entries?.length > 0 && (
                <div className="history">
                  <h4>Historico recente</h4>
                  <ul>
                    {[...goal.progress.entries]
                      .reverse()
                      .slice(0, 10)
                      .map((e, i) => (
                        <li key={i}>
                          📅 {e.date} —{' '}
                          <strong>
                            {e.value}
                            {goal.unit ? ' ' + goal.unit : ''}
                          </strong>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {goal.type === 'yesno' && (
            <>
              <div className="stat">
                <span
                  className={`stat-value ${goal.progress.completed ? 'completed' : 'pending'}`}
                >
                  {goal.progress.completed ? '✓ Concluido' : '⏳ Pendente'}
                </span>
              </div>
              <div className="yesno-buttons">
                <button
                  className={`btn btn-large ${goal.progress.completed ? 'btn-success' : 'btn-primary'}`}
                  onClick={() => handleYesNo(true)}
                >
                  Sim, concluido!
                </button>
                <button
                  className="btn btn-large btn-secondary"
                  onClick={() => handleYesNo(false)}
                >
                  Ainda nao
                </button>
              </div>
              {goal.progress.history?.length > 0 && (
                <div className="history">
                  <h4>Historico recente</h4>
                  <ul>
                    {[...goal.progress.history]
                      .reverse()
                      .slice(0, 10)
                      .map((e, i) => (
                        <li key={i}>
                          📅 {e.date} — {e.value ? '✓ Sim' : '✗ Nao'}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
