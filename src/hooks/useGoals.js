import { useState, useEffect } from 'react';
import { GOAL_TYPES } from '../utils/goalTypes';

const STORAGE_KEY = 'app-track-goals';
const MAX_HISTORY_ENTRIES = 200;
const VALID_TYPES = Object.keys(GOAL_TYPES);

function isValidGoal(g) {
  return (
    g &&
    typeof g.id === 'string' &&
    typeof g.name === 'string' &&
    VALID_TYPES.includes(g.type) &&
    g.progress !== null &&
    typeof g.progress === 'object'
  );
}

function loadGoals() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidGoal);
  } catch {
    return [];
  }
}

function saveGoals(goals) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded — data not saved.');
    }
  }
}

export function useGoals() {
  const [goals, setGoals] = useState(loadGoals);

  useEffect(() => {
    saveGoals(goals);
  }, [goals]);

  function addGoal({ name, description, type, unit, category, deadline, target }) {
    if (!VALID_TYPES.includes(type)) return null;

    const newGoal = {
      id: crypto.randomUUID(),
      name: String(name).slice(0, 100),
      description: String(description).slice(0, 500),
      type,
      unit: String(unit || '').slice(0, 20),
      category: category || 'other',
      deadline: deadline || null,
      target: type === 'percentage' ? (Number(target) || 100) : null,
      createdAt: new Date().toISOString(),
      progress: initProgress(type),
      reminders: false,
    };
    setGoals((prev) => [...prev, newGoal]);
    return newGoal;
  }

  function editGoal(goalId, updates) {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          name: updates.name !== undefined ? String(updates.name).slice(0, 100) : g.name,
          description: updates.description !== undefined ? String(updates.description).slice(0, 500) : g.description,
          unit: updates.unit !== undefined ? String(updates.unit).slice(0, 20) : g.unit,
          category: updates.category || g.category,
          deadline: updates.deadline !== undefined ? updates.deadline : g.deadline,
          target: updates.target !== undefined ? (Number(updates.target) || g.target) : g.target,
          reminders: updates.reminders !== undefined ? updates.reminders : g.reminders,
        };
      })
    );
  }

  function updateProgress(goalId, value) {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        return { ...g, progress: applyProgress(g, value) };
      })
    );
  }

  function deleteGoal(goalId) {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  }

  function exportGoals() {
    const data = JSON.stringify(goals, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `track-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importGoals(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed)) return false;
      const valid = parsed.filter(isValidGoal);
      if (valid.length === 0) return false;
      setGoals((prev) => {
        const existingIds = new Set(prev.map((g) => g.id));
        const newGoals = valid.filter((g) => !existingIds.has(g.id));
        return [...prev, ...newGoals];
      });
      return true;
    } catch {
      return false;
    }
  }

  return { goals, addGoal, editGoal, updateProgress, deleteGoal, exportGoals, importGoals };
}

function initProgress(type) {
  switch (type) {
    case 'days':
      return { streak: 0, lastCheckin: null, checkins: [] };
    case 'numerical':
      return { total: 0, entries: [] };
    case 'percentage':
      return { current: 0, entries: [] };
    case 'yesno':
      return { completed: false, history: [] };
    default:
      return {};
  }
}

function trimHistory(arr) {
  if (arr.length > MAX_HISTORY_ENTRIES) {
    return arr.slice(arr.length - MAX_HISTORY_ENTRIES);
  }
  return arr;
}

function applyProgress(goal, value) {
  const p = { ...goal.progress };
  const today = new Date().toISOString().slice(0, 10);

  switch (goal.type) {
    case 'days': {
      if (p.lastCheckin === today) return p;
      const checkins = trimHistory([...(p.checkins || []), today]);
      return { streak: (Number(p.streak) || 0) + 1, lastCheckin: today, checkins };
    }
    case 'numerical': {
      const num = Number(value) || 0;
      return {
        total: (Number(p.total) || 0) + num,
        entries: trimHistory([...(p.entries || []), { date: today, value: num }]),
      };
    }
    case 'percentage': {
      const num = Number(value) || 0;
      const newCurrent = Math.min((Number(p.current) || 0) + num, goal.target || 100);
      return {
        current: newCurrent,
        entries: trimHistory([...(p.entries || []), { date: today, value: num }]),
      };
    }
    case 'yesno': {
      const done = Boolean(value);
      return {
        completed: done,
        history: trimHistory([...(p.history || []), { date: today, value: done }]),
      };
    }
    default:
      return p;
  }
}
