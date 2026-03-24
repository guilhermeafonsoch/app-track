import { useState } from 'react';
import { GOAL_TYPES, CATEGORIES } from '../utils/goalTypes';

const categoryOptions = Object.values(CATEGORIES).filter((c) => c.key !== 'all');

export default function AddGoalForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('days');
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState('other');
  const [deadline, setDeadline] = useState('');
  const [target, setTarget] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      description: description.trim(),
      type,
      unit: unit.trim(),
      category,
      deadline: deadline || null,
      target: type === 'percentage' ? (Number(target) || 100) : null,
    });
    setName('');
    setDescription('');
    setType('days');
    setUnit('');
    setCategory('other');
    setDeadline('');
    setTarget('');
  }

  return (
    <form className="add-goal-form" onSubmit={handleSubmit}>
      <h2>Nova Meta</h2>

      <label>
        Nome
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Parar de fumar"
          required
          maxLength={100}
        />
      </label>

      <label>
        Descricao
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva sua meta..."
          rows={3}
          maxLength={500}
        />
      </label>

      <div className="form-row">
        <label>
          Tipo
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {Object.values(GOAL_TYPES).map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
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
      </div>

      {type === 'percentage' && (
        <label>
          Valor alvo
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="Ex: 300"
            min="1"
            required
          />
        </label>
      )}

      {(type === 'numerical' || type === 'percentage') && (
        <label>
          Unidade (opcional)
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Ex: kcal, km, paginas"
            maxLength={20}
          />
        </label>
      )}

      <label>
        Prazo (opcional)
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          min={new Date().toISOString().slice(0, 10)}
        />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">Adicionar</button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
