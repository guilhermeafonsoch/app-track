import { useState, useMemo, useEffect } from 'react';
import { Theme, Button } from '@carbon/react';
import { Dashboard as DashboardIcon, Save, Light, Asleep } from '@carbon/react/icons';
import { useGoals } from './hooks/useGoals';
import { useTheme } from './hooks/useTheme';
import GoalList from './components/GoalList';
import AddGoalForm from './components/AddGoalForm';
import GoalDetail from './components/GoalDetail';
import DashboardView from './components/Dashboard';
import DataManager from './components/DataManager';
import './App.css';

const quotes = [
  '"A jornada de mil milhas comeca com um passo."',
  '"Disciplina e liberdade caminham juntas."',
  '"Pequenos passos todos os dias levam longe."',
  '"O melhor momento para comecar era ontem. O segundo melhor e agora."',
  '"Voce nao precisa ser perfeito, so precisa ser consistente."',
  '"Cada dia e uma nova chance de ser melhor."',
  '"Foco no progresso, nao na perfeicao."',
];

function App() {
  const { goals, addGoal, editGoal, updateProgress, deleteGoal, exportGoals, importGoals } = useGoals();
  const { theme, carbonTheme, toggleTheme } = useTheme();
  const [view, setView] = useState('list');
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  const selectedGoal = goals.find((g) => g.id === selectedGoalId);
  const quote = useMemo(() => quotes[Math.floor(Math.random() * quotes.length)], []);

  // Notification scheduler
  useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const reminderGoals = goals.filter((g) => g.type === 'days' && g.reminders);
    if (reminderGoals.length === 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const unchecked = reminderGoals.filter((g) => g.progress.lastCheckin !== today);
    if (unchecked.length === 0) return;
    const hour = new Date().getHours();
    if (hour >= 9) {
      const key = `track-notified-${today}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        new Notification('Track — Lembrete diario', {
          body: `Voce tem ${unchecked.length} meta(s) pendente(s): ${unchecked.map((g) => g.name).join(', ')}`,
        });
      }
    }
  }, [goals]);

  function handleSelect(id) {
    setSelectedGoalId(id);
    setView('detail');
  }

  function handleAdd(goalData) {
    addGoal(goalData);
    setView('list');
  }

  function handleDelete(id) {
    deleteGoal(id);
    if (selectedGoalId === id) {
      setView('list');
      setSelectedGoalId(null);
    }
  }

  return (
    <Theme theme={carbonTheme} className="app-shell">
      {/* Top bar */}
      <header className="app-header">
        <h1
          className="app-logo"
          onClick={() => setView('list')}
        >
          Track
        </h1>
        <nav className="app-nav">
          <Button
            kind="ghost"
            size="sm"
            hasIconOnly
            renderIcon={DashboardIcon}
            iconDescription="Dashboard"
            onClick={() => setView('dashboard')}
          />
          <Button
            kind="ghost"
            size="sm"
            hasIconOnly
            renderIcon={Save}
            iconDescription="Dados"
            onClick={() => setView('data')}
          />
          <Button
            kind="ghost"
            size="sm"
            hasIconOnly
            renderIcon={theme === 'dark' ? Light : Asleep}
            iconDescription={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
            onClick={toggleTheme}
          />
        </nav>
      </header>

      {/* Main content */}
      <main className="app-main">
        <div className="app-container">
          {view === 'list' && (
            <>
              <div className="page-header">
                <h2>Suas Metas</h2>
                <p className="quote-bar">{quote}</p>
              </div>
              <GoalList
                goals={goals}
                onSelect={handleSelect}
                onDelete={handleDelete}
                onAdd={() => setView('add')}
              />
            </>
          )}

          {view === 'add' && (
            <AddGoalForm onAdd={handleAdd} onCancel={() => setView('list')} />
          )}

          {view === 'detail' && selectedGoal && (
            <GoalDetail
              goal={selectedGoal}
              onUpdate={updateProgress}
              onEdit={editGoal}
              onBack={() => setView('list')}
            />
          )}

          {view === 'dashboard' && (
            <DashboardView goals={goals} onBack={() => setView('list')} />
          )}

          {view === 'data' && (
            <DataManager
              onExport={exportGoals}
              onImport={importGoals}
              onBack={() => setView('list')}
            />
          )}
        </div>
      </main>
    </Theme>
  );
}

export default App;
