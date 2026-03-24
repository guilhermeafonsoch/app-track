import { useState } from 'react';
import { CATEGORIES } from '../utils/goalTypes';

const categoryOptions = Object.values(CATEGORIES).filter((c) => c.key !== 'all');

export default function EditGoalForm({ goal, onSave, onCancel }) {
  const [name, setName] = useState(goal.name);
  const [description, setDescription] = useState(goal.description || '');
  const [unit, setUnit] = useState(goal.unit || '');
  const [category, setCategory] = useState(goal.category || 'other');
  const [deadline, setDeadline] = useState(goal.deadline || '');
  const [target, setTarget] = useState(goal.target || '');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(goal.id, {
      name: name.trim(),
      description: description.trim(),
      unit: unit.trim(),
      category,
      deadline: deadline || null,
      target: goal.type === 'percentage' ? (Number(target) || goal.target) : goal.target,
    });
  }

  return (
    <form className="add-goal-form" onSubmit={handleSubmit}>
      <h2>Editar Meta</h2>

      <label>
        Nome
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
        />
      </label>

      <label>
        Descricao
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={500}
        />
      </label>

      <label>
        Categoria
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categoryOptions.map((c) => (
            <option key={c.key} value={c.key}>
              {c.icon} {c.label}
            </option>
          ))}
        </select>
      </label>

      {(goal.type === 'numerical' || goal.type === 'percentage') && (
        <label>
          Unidade
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            maxLength={20}
          />
        </label>
      )}

      {goal.type === 'percentage' && (
        <label>
          Valor alvo
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            min="1"
          />
        </label>
      )}

      <label>
        Prazo
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">Salvar</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
