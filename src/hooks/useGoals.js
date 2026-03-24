import { useState, useEffect } from 'react';

const STORAGE_KEY = 'app-track-goals';

function loadGoals() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveGoals(goals) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

export function useGoals() {
  const [goals, setGoals] = useState(loadGoals);

  useEffect(() => {
    saveGoals(goals);
  }, [goals]);

  function addGoal({ name, description, type, unit }) {
    const newGoal = {
      id: crypto.randomUUID(),
      name,
      description,
      type,
      unit: unit || '',
      createdAt: new Date().toISOString(),
      progress: initProgress(type),
    };
    setGoals((prev) => [...prev, newGoal]);
    return newGoal;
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

  return { goals, addGoal, updateProgress, deleteGoal };
}

function initProgress(type) {
  switch (type) {
    case 'days':
      return { streak: 0, lastCheckin: null };
    case 'numerical':
      return { total: 0, entries: [] };
    case 'yesno':
      return { completed: false, history: [] };
    default:
      return {};
  }
}

function applyProgress(goal, value) {
  const p = { ...goal.progress };
  const today = new Date().toISOString().slice(0, 10);

  switch (goal.type) {
    case 'days': {
      if (p.lastCheckin === today) return p;
      return { streak: p.streak + 1, lastCheckin: today };
    }
    case 'numerical': {
      const num = Number(value) || 0;
      return {
        total: p.total + num,
        entries: [...(p.entries || []), { date: today, value: num }],
      };
    }
    case 'yesno': {
      const done = Boolean(value);
      return {
        completed: done,
        history: [...(p.history || []), { date: today, value: done }],
      };
    }
    default:
      return p;
  }
}
