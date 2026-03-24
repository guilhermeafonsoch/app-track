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
  Grid,
  Column,
} from '@carbon/react';
import { GOAL_TYPES, CATEGORIES } from '../utils/goalTypes';

const categoryOptions = Object.values(CATEGORIES).filter((c) => c.key !== 'all');

export default function AddGoalForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('days');
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState('other');
  const [deadline, setDeadline] = useState('');
  const [target, setTarget] = useState(100);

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
  }

  return (
    <Tile className="form-tile">
      <h2 className="form-title">Nova Meta</h2>
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <TextInput
            id="goal-name"
            labelText="Nome"
            placeholder="Ex: Parar de fumar"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />

          <TextArea
            id="goal-desc"
            labelText="Descricao"
            placeholder="Descreva sua meta..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={500}
          />

          <Grid condensed narrow>
            <Column sm={2} md={4} lg={8}>
              <Select
                id="goal-type"
                labelText="Tipo"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {Object.values(GOAL_TYPES).map((t) => (
                  <SelectItem key={t.key} value={t.key} text={t.label} />
                ))}
              </Select>
            </Column>
            <Column sm={2} md={4} lg={8}>
              <Select
                id="goal-category"
                labelText="Categoria"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categoryOptions.map((c) => (
                  <SelectItem key={c.key} value={c.key} text={`${c.icon} ${c.label}`} />
                ))}
              </Select>
            </Column>
          </Grid>

          {type === 'percentage' && (
            <NumberInput
              id="goal-target"
              label="Valor alvo"
              value={target}
              onChange={(e, { value }) => setTarget(value)}
              min={1}
              step={1}
            />
          )}

          {(type === 'numerical' || type === 'percentage') && (
            <TextInput
              id="goal-unit"
              labelText="Unidade (opcional)"
              placeholder="Ex: kcal, km, paginas"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              maxLength={20}
            />
          )}

          <DatePicker
            datePickerType="single"
            onChange={([date]) => {
              if (date) {
                const d = new Date(date);
                setDeadline(d.toISOString().slice(0, 10));
              } else {
                setDeadline('');
              }
            }}
          >
            <DatePickerInput
              id="goal-deadline"
              labelText="Prazo (opcional)"
              placeholder="dd/mm/yyyy"
            />
          </DatePicker>

          <div className="form-actions">
            <Button type="submit" kind="primary">
              Adicionar
            </Button>
            {onCancel && (
              <Button kind="secondary" onClick={onCancel}>
                Cancelar
              </Button>
            )}
          </div>
        </Stack>
      </form>
    </Tile>
  );
}
