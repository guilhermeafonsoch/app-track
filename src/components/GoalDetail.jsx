import { useState } from 'react';
import { GOAL_TYPES, CATEGORIES } from '../utils/goalTypes';
import StreakHeatmap from './StreakHeatmap';
import EditGoalForm from './EditGoalForm';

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
  if (diff < 0) return { text: `Expirou ha ${Math.abs(diff)} dia(s)`, cls: 'deadline-expired' };
  if (diff === 0) return { text: 'Prazo: Hoje!', cls: 'deadline-today' };
  if (diff <= 3) return { text: `Prazo: ${diff} dia(s) restantes`, cls: 'deadline-soon' };
  return { text: `Prazo: ${diff} dia(s) restantes`, cls: 'deadline-ok' };
}

function requestNotificationPermission() {
  if (!('Notification' in window)) return Promise.resolve('denied');
  return Notification.requestPermission();
}

export default function GoalDetail({ goal, onUpdate, onEdit, onBack }) {
  const [numValue, setNumValue] = useState('');
  const [editing, setEditing] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = goal.type === 'days' && goal.progress.lastCheckin === today;
  const dl = getDeadlineInfo(goal.deadline);
  const cat = CATEGORIES[goal.category] || CATEGORIES.other;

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

  function handlePercentageAdd(e) {
    e.preventDefault();
    const val = parseFloat(numValue);
    if (isNaN(val) || val <= 0) return;
    onUpdate(goal.id, val);
    setNumValue('');
  }

  async function toggleReminders() {
    if (!goal.reminders) {
      const perm = await requestNotificationPermission();
      if (perm !== 'granted') {
        alert('Permissao de notificacoes negada. Ative nas configuracoes do navegador.');
        return;
      }
    }
    onEdit(goal.id, { reminders: !goal.reminders });
  }

  function handleEditSave(id, updates) {
    onEdit(id, updates);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="goal-detail" style={{ animation: 'scaleIn 0.3s ease-out' }}>
        <button className="btn btn-back" onClick={() => setEditing(false)}>
          ← Voltar
        </button>
        <EditGoalForm goal={goal} onSave={handleEditSave} onCancel={() => setEditing(false)} />
      </div>
    );
  }

  const pct = goal.type === 'percentage' && goal.target
    ? Math.round(((goal.progress.current || 0) / goal.target) * 100)
    : null;

  return (
    <div className="goal-detail">
      <div className="detail-top-bar">
        <button className="btn btn-back" onClick={onBack}>
          ← Voltar
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
          Editar
        </button>
      </div>

      <div className="goal-detail-card">
        <div className="goal-detail-header">
          <div className="detail-badges">
            <span className={`badge badge-${safeTypeClass(goal.type)}`}>
              {typeIcons[goal.type]} {GOAL_TYPES[goal.type]?.label}
            </span>
            <span className="badge badge-category">{cat.icon} {cat.label}</span>
          </div>
          <h2>{goal.name}</h2>
          {goal.description && <p className="goal-desc">{goal.description}</p>}
          {dl && <div className={`deadline-info ${dl.cls}`}>{dl.text}</div>}
        </div>

        <div className="goal-detail-progress">
          {/* DAYS */}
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
              <button
                className={`btn btn-sm ${goal.reminders ? 'btn-success' : 'btn-secondary'}`}
                onClick={toggleReminders}
              >
                {goal.reminders ? '🔔 Lembretes ativos' : '🔕 Ativar lembretes'}
              </button>
              <StreakHeatmap checkins={goal.progress.checkins || []} />
            </>
          )}

          {/* NUMERICAL */}
          {goal.type === 'numerical' && (
            <>
              <div className="stat">
                <span className="stat-value">
                  {goal.progress.total}{goal.unit ? ` ${goal.unit}` : ''}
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
                <button type="submit" className="btn btn-primary">Adicionar</button>
              </form>
              {goal.progress.entries?.length > 0 && (
                <div className="history">
                  <h4>Historico recente</h4>
                  <ul>
                    {[...goal.progress.entries].reverse().slice(0, 10).map((e, i) => (
                      <li key={i}>
                        {e.date} — <strong>{e.value}{goal.unit ? ' ' + goal.unit : ''}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {/* PERCENTAGE */}
          {goal.type === 'percentage' && (
            <>
              <div className="stat">
                <span className="stat-value">{pct}%</span>
                <span className="stat-label">
                  {goal.progress.current || 0} / {goal.target}{goal.unit ? ` ${goal.unit}` : ''}
                </span>
              </div>
              <div className="progress-bar-wrapper progress-bar-large">
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
              </div>
              {pct < 100 && (
                <form className="inline-form" onSubmit={handlePercentageAdd}>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={numValue}
                    onChange={(e) => setNumValue(e.target.value)}
                    placeholder={`Adicionar${goal.unit ? ' ' + goal.unit : ''}`}
                  />
                  <button type="submit" className="btn btn-primary">Adicionar</button>
                </form>
              )}
              {pct >= 100 && (
                <div className="goal-complete-banner">🎉 Meta concluida!</div>
              )}
              {goal.progress.entries?.length > 0 && (
                <div className="history">
                  <h4>Historico recente</h4>
                  <ul>
                    {[...goal.progress.entries].reverse().slice(0, 10).map((e, i) => (
                      <li key={i}>
                        {e.date} — <strong>+{e.value}{goal.unit ? ' ' + goal.unit : ''}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {/* YESNO */}
          {goal.type === 'yesno' && (
            <>
              <div className="stat">
                <span className={`stat-value ${goal.progress.completed ? 'completed' : 'pending'}`}>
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
                <button className="btn btn-large btn-secondary" onClick={() => handleYesNo(false)}>
                  Ainda nao
                </button>
              </div>
              {goal.progress.history?.length > 0 && (
                <div className="history">
                  <h4>Historico recente</h4>
                  <ul>
                    {[...goal.progress.history].reverse().slice(0, 10).map((e, i) => (
                      <li key={i}>
                        {e.date} — {e.value ? '✓ Sim' : '✗ Nao'}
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
