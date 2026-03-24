import { useState } from 'react';
import { GOAL_TYPES } from '../utils/goalTypes';

export default function AddGoalForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('days');
  const [unit, setUnit] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ name: name.trim(), description: description.trim(), type, unit: unit.trim() });
    setName('');
    setDescription('');
    setType('days');
    setUnit('');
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

      <label>
        Tipo de Acompanhamento
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {Object.values(GOAL_TYPES).map((t) => (
            <option key={t.key} value={t.key}>
              {t.label} — {t.description}
            </option>
          ))}
        </select>
      </label>

      {type === 'numerical' && (
        <label>
          Unidade (opcional)
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Ex: kcal, km, litros"
            maxLength={20}
          />
        </label>
      )}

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
