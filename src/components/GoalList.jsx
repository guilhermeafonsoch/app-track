import { useState } from 'react';
import {
  Button,
  Search,
  Select,
  SelectItem,
  Tag,
  Tile,
  ClickableTile,
  ProgressBar,
  Stack,
} from '@carbon/react';
import { Add, TrashCan } from '@carbon/react/icons';
import { GOAL_TYPES, CATEGORIES, SORT_OPTIONS } from '../utils/goalTypes';

const typeIcons = { days: '🔥', numerical: '📊', percentage: '📈', yesno: '✅' };
const VALID_TYPES = Object.keys(GOAL_TYPES);

const typeTagColor = {
  days: 'purple',
  numerical: 'teal',
  percentage: 'warm-gray',
  yesno: 'green',
};

function getDeadlineInfo(deadline) {
  if (!deadline) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const dl = new Date(deadline + 'T00:00:00');
  const diff = Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { text: 'Expirado', type: 'red' };
  if (diff === 0) return { text: 'Hoje!', type: 'red' };
  if (diff <= 3) return { text: `${diff}d`, type: 'warm-gray' };
  return { text: `${diff}d`, type: 'cool-gray' };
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
    case 'oldest': return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case 'alpha': return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'type': return sorted.sort((a, b) => a.type.localeCompare(b.type));
    case 'progress': return sorted.sort((a, b) => getProgressValue(b) - getProgressValue(a));
    default: return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export default function GoalList({ goals, onSelect, onDelete, onAdd }) {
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
        <div className="empty-state-icon">🚀</div>
        <h3>Comece sua jornada</h3>
        <p>Adicione sua primeira meta e acompanhe seu progresso dia a dia.</p>
        <Button kind="primary" renderIcon={Add} onClick={onAdd} style={{ marginTop: '1.5rem' }}>
          Criar primeira meta
        </Button>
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
    <Stack gap={5}>
      {/* Toolbar */}
      <div className="list-toolbar">
        <Search
          id="goal-search"
          labelText="Buscar"
          placeholder="Buscar metas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="md"
          closeButtonLabelText="Limpar"
        />
        <Select
          id="goal-sort"
          labelText="Ordenar"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          hideLabel
          size="md"
          className="sort-select"
        >
          {Object.values(SORT_OPTIONS).map((s) => (
            <SelectItem key={s.key} value={s.key} text={s.label} />
          ))}
        </Select>
      </div>

      {/* Category filters */}
      {categoryTabs.length > 2 && (
        <div className="category-tabs">
          {categoryTabs.map((c) => (
            <Tag
              key={c.key}
              type={categoryFilter === c.key ? 'blue' : 'cool-gray'}
              onClick={() => setCategoryFilter(c.key)}
              className="category-tag"
            >
              {c.icon} {c.label}
            </Tag>
          ))}
        </div>
      )}

      {/* Goal cards */}
      {filtered.length === 0 ? (
        <Tile className="empty-filter">
          <p>Nenhuma meta encontrada.</p>
        </Tile>
      ) : (
        <div className="goal-grid">
          {filtered.map((goal) => {
            const dl = getDeadlineInfo(goal.deadline);
            const cat = CATEGORIES[goal.category] || CATEGORIES.other;
            const pct = goal.type === 'percentage' && goal.target
              ? Math.round(((goal.progress.current || 0) / goal.target) * 100)
              : null;

            return (
              <ClickableTile
                key={goal.id}
                className="goal-tile"
                onClick={() => onSelect(goal.id)}
              >
                <div className="goal-tile-header">
                  <div className="goal-tile-tags">
                    <Tag type={typeTagColor[goal.type] || 'gray'} size="sm">
                      {typeIcons[goal.type]} {GOAL_TYPES[goal.type]?.label}
                    </Tag>
                    <Tag type="cool-gray" size="sm">
                      {cat.icon} {cat.label}
                    </Tag>
                    {dl && <Tag type={dl.type} size="sm">{dl.text}</Tag>}
                  </div>
                  <Button
                    kind="ghost"
                    size="sm"
                    hasIconOnly
                    renderIcon={TrashCan}
                    iconDescription="Excluir"
                    onClick={(e) => handleDelete(e, goal.id)}
                    className="delete-btn"
                  />
                </div>
                <h4 className="goal-tile-name">{goal.name}</h4>
                {goal.description && (
                  <p className="goal-tile-desc">{goal.description}</p>
                )}
                {pct !== null && (
                  <ProgressBar
                    label=""
                    value={Math.min(pct, 100)}
                    size="small"
                    className="goal-tile-progress-bar"
                  />
                )}
                <p className={`goal-tile-progress type-${VALID_TYPES.includes(goal.type) ? goal.type : 'unknown'}`}>
                  {progressSummary(goal)}
                </p>
              </ClickableTile>
            );
          })}
        </div>
      )}

      {/* FAB */}
      <Button
        kind="primary"
        renderIcon={Add}
        className="fab-button"
        onClick={onAdd}
      >
        Nova Meta
      </Button>
    </Stack>
  );
}
