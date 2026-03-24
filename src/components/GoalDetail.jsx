import { useState } from 'react';
import {
  Button,
  Tile,
  Tag,
  ProgressBar,
  NumberInput,
  Stack,
  InlineNotification,
} from '@carbon/react';
import { Edit, NotificationNew, NotificationOff, ArrowLeft, Checkmark } from '@carbon/react/icons';
import { GOAL_TYPES, CATEGORIES } from '../utils/goalTypes';
import StreakHeatmap from './StreakHeatmap';
import EditGoalForm from './EditGoalForm';

const typeIcons = { days: '🔥', numerical: '📊', percentage: '📈', yesno: '✅' };
const typeTagColor = { days: 'purple', numerical: 'teal', percentage: 'warm-gray', yesno: 'green' };

function getDeadlineInfo(deadline) {
  if (!deadline) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const dl = new Date(deadline + 'T00:00:00');
  const diff = Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { text: `Expirou ha ${Math.abs(diff)} dia(s)`, kind: 'error' };
  if (diff === 0) return { text: 'Prazo: Hoje!', kind: 'warning' };
  if (diff <= 3) return { text: `Prazo: ${diff} dia(s) restantes`, kind: 'warning' };
  return { text: `Prazo: ${diff} dia(s) restantes`, kind: 'info' };
}

async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'denied';
  return Notification.requestPermission();
}

export default function GoalDetail({ goal, onUpdate, onEdit, onBack }) {
  const [numValue, setNumValue] = useState(0);
  const [editing, setEditing] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = goal.type === 'days' && goal.progress.lastCheckin === today;
  const dl = getDeadlineInfo(goal.deadline);
  const cat = CATEGORIES[goal.category] || CATEGORIES.other;

  function handleDaysCheckin() { onUpdate(goal.id, null); }

  function handleNumSubmit(e) {
    e.preventDefault();
    if (!numValue || numValue <= 0) return;
    onUpdate(goal.id, numValue);
    setNumValue(0);
  }

  function handleYesNo(value) { onUpdate(goal.id, value); }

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
      <div className="detail-view">
        <Button kind="ghost" renderIcon={ArrowLeft} onClick={() => setEditing(false)} className="back-btn">
          Voltar
        </Button>
        <EditGoalForm goal={goal} onSave={handleEditSave} onCancel={() => setEditing(false)} />
      </div>
    );
  }

  const pct = goal.type === 'percentage' && goal.target
    ? Math.round(((goal.progress.current || 0) / goal.target) * 100)
    : null;

  return (
    <div className="detail-view">
      <div className="detail-top-bar">
        <Button kind="ghost" renderIcon={ArrowLeft} onClick={onBack} className="back-btn">
          Voltar
        </Button>
        <Button kind="tertiary" size="sm" renderIcon={Edit} onClick={() => setEditing(true)}>
          Editar
        </Button>
      </div>

      <Tile className="detail-card">
        <Stack gap={5}>
          {/* Header */}
          <div className="detail-header">
            <div className="detail-tags">
              <Tag type={typeTagColor[goal.type] || 'gray'} size="sm">
                {typeIcons[goal.type]} {GOAL_TYPES[goal.type]?.label}
              </Tag>
              <Tag type="cool-gray" size="sm">
                {cat.icon} {cat.label}
              </Tag>
            </div>
            <h2 className="detail-name">{goal.name}</h2>
            {goal.description && <p className="detail-desc">{goal.description}</p>}
          </div>

          {/* Deadline */}
          {dl && (
            <InlineNotification
              kind={dl.kind}
              title={dl.text}
              hideCloseButton
              lowContrast
              className="deadline-notification"
            />
          )}

          {/* DAYS */}
          {goal.type === 'days' && (
            <Stack gap={5} className="detail-progress-section">
              <div className="big-stat">
                <span className="big-stat-value">{goal.progress.streak}</span>
                <span className="big-stat-label">
                  dia{goal.progress.streak !== 1 ? 's' : ''} seguidos
                </span>
              </div>
              <Button
                kind="primary"
                size="lg"
                onClick={handleDaysCheckin}
                disabled={checkedInToday}
                renderIcon={checkedInToday ? Checkmark : undefined}
              >
                {checkedInToday ? 'Check-in feito hoje' : 'Marcar dia de hoje'}
              </Button>
              <Button
                kind={goal.reminders ? 'tertiary' : 'ghost'}
                size="sm"
                renderIcon={goal.reminders ? NotificationNew : NotificationOff}
                onClick={toggleReminders}
              >
                {goal.reminders ? 'Lembretes ativos' : 'Ativar lembretes'}
              </Button>
              <StreakHeatmap checkins={goal.progress.checkins || []} />
            </Stack>
          )}

          {/* NUMERICAL */}
          {goal.type === 'numerical' && (
            <Stack gap={5} className="detail-progress-section">
              <div className="big-stat">
                <span className="big-stat-value">
                  {goal.progress.total}{goal.unit ? ` ${goal.unit}` : ''}
                </span>
                <span className="big-stat-label">total acumulado</span>
              </div>
              <form onSubmit={handleNumSubmit} className="inline-input-form">
                <NumberInput
                  id="num-input"
                  label=""
                  hideLabel
                  value={numValue}
                  onChange={(e, { value }) => setNumValue(value)}
                  min={0}
                  step={1}
                  size="md"
                />
                <Button type="submit" kind="primary" size="md">Adicionar</Button>
              </form>
              <HistoryList entries={goal.progress.entries} unit={goal.unit} />
            </Stack>
          )}

          {/* PERCENTAGE */}
          {goal.type === 'percentage' && (
            <Stack gap={5} className="detail-progress-section">
              <div className="big-stat">
                <span className="big-stat-value">{pct}%</span>
                <span className="big-stat-label">
                  {goal.progress.current || 0} / {goal.target}{goal.unit ? ` ${goal.unit}` : ''}
                </span>
              </div>
              <ProgressBar
                label={`${goal.progress.current || 0} de ${goal.target}${goal.unit ? ' ' + goal.unit : ''}`}
                value={Math.min(pct, 100)}
                className="detail-progress-bar"
              />
              {pct >= 100 ? (
                <InlineNotification
                  kind="success"
                  title="Meta concluida!"
                  subtitle="Parabens pelo seu progresso."
                  hideCloseButton
                  lowContrast
                />
              ) : (
                <form onSubmit={handleNumSubmit} className="inline-input-form">
                  <NumberInput
                    id="pct-input"
                    label=""
                    hideLabel
                    value={numValue}
                    onChange={(e, { value }) => setNumValue(value)}
                    min={0}
                    step={1}
                    size="md"
                  />
                  <Button type="submit" kind="primary" size="md">Adicionar</Button>
                </form>
              )}
              <HistoryList entries={goal.progress.entries} unit={goal.unit} prefix="+" />
            </Stack>
          )}

          {/* YESNO */}
          {goal.type === 'yesno' && (
            <Stack gap={5} className="detail-progress-section">
              <div className="big-stat">
                <span className={`big-stat-value ${goal.progress.completed ? 'completed' : 'pending'}`}>
                  {goal.progress.completed ? '✓ Concluido' : '⏳ Pendente'}
                </span>
              </div>
              <div className="yesno-actions">
                <Button
                  kind={goal.progress.completed ? 'primary' : 'tertiary'}
                  size="lg"
                  onClick={() => handleYesNo(true)}
                >
                  Sim, concluido!
                </Button>
                <Button kind="secondary" size="lg" onClick={() => handleYesNo(false)}>
                  Ainda nao
                </Button>
              </div>
              {goal.progress.history?.length > 0 && (
                <div className="history-section">
                  <h5>Historico recente</h5>
                  <ul className="history-list">
                    {[...goal.progress.history].reverse().slice(0, 10).map((e, i) => (
                      <li key={i}>{e.date} — {e.value ? '✓ Sim' : '✗ Nao'}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Stack>
          )}
        </Stack>
      </Tile>
    </div>
  );
}

function HistoryList({ entries, unit, prefix = '' }) {
  if (!entries?.length) return null;
  return (
    <div className="history-section">
      <h5>Historico recente</h5>
      <ul className="history-list">
        {[...entries].reverse().slice(0, 10).map((e, i) => (
          <li key={i}>
            {e.date} — <strong>{prefix}{e.value}{unit ? ' ' + unit : ''}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
