import { useState } from 'react';
import {
  TextInput,
  TextArea,
  Select,
  SelectItem,
  NumberInput,
  DatePicker,
  DatePickerInput,
  Button,
  Stack,
  Tile,
} from '@carbon/react';
import { CATEGORIES } from '../utils/goalTypes';

const categoryOptions = Object.values(CATEGORIES).filter((c) => c.key !== 'all');

export default function EditGoalForm({ goal, onSave, onCancel }) {
  const [name, setName] = useState(goal.name);
  const [description, setDescription] = useState(goal.description || '');
  const [unit, setUnit] = useState(goal.unit || '');
  const [category, setCategory] = useState(goal.category || 'other');
  const [deadline, setDeadline] = useState(goal.deadline || '');
  const [target, setTarget] = useState(goal.target || 100);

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
    <Tile className="form-tile">
      <h2 className="form-title">Editar Meta</h2>
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <TextInput
            id="edit-name"
            labelText="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />

          <TextArea
            id="edit-desc"
            labelText="Descricao"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={500}
          />

          <Select
            id="edit-category"
            labelText="Categoria"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categoryOptions.map((c) => (
              <SelectItem key={c.key} value={c.key} text={`${c.icon} ${c.label}`} />
            ))}
          </Select>

          {(goal.type === 'numerical' || goal.type === 'percentage') && (
            <TextInput
              id="edit-unit"
              labelText="Unidade"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              maxLength={20}
            />
          )}

          {goal.type === 'percentage' && (
            <NumberInput
              id="edit-target"
              label="Valor alvo"
              value={target}
              onChange={(e, { value }) => setTarget(value)}
              min={1}
              step={1}
            />
          )}

          <DatePicker
            datePickerType="single"
            value={deadline ? new Date(deadline + 'T00:00:00') : undefined}
            onChange={([date]) => {
              if (date) {
                setDeadline(new Date(date).toISOString().slice(0, 10));
              } else {
                setDeadline('');
              }
            }}
          >
            <DatePickerInput
              id="edit-deadline"
              labelText="Prazo"
              placeholder="dd/mm/yyyy"
            />
          </DatePicker>

          <div className="form-actions">
            <Button type="submit" kind="primary">Salvar</Button>
            <Button kind="secondary" onClick={onCancel}>Cancelar</Button>
          </div>
        </Stack>
      </form>
    </Tile>
  );
}
