import { useState, useMemo } from 'react';
import { useGoals } from './hooks/useGoals';
import GoalList from './components/GoalList';
import AddGoalForm from './components/AddGoalForm';
import GoalDetail from './components/GoalDetail';
import './App.css';

const quotes = [
  '"A jornada de mil milhas começa com um passo."',
  '"Disciplina e liberdade caminham juntas."',
  '"Pequenos passos todos os dias levam longe."',
  '"O melhor momento para comecar era ontem. O segundo melhor e agora."',
  '"Voce nao precisa ser perfeito, so precisa ser consistente."',
  '"Cada dia e uma nova chance de ser melhor."',
  '"Foco no progresso, nao na perfeicao."',
];

function App() {
  const { goals, addGoal, updateProgress, deleteGoal } = useGoals();
  const [view, setView] = useState('list');
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  const selectedGoal = goals.find((g) => g.id === selectedGoalId);
  const quote = useMemo(() => quotes[Math.floor(Math.random() * quotes.length)], []);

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
    <div className="app">
      <header className="app-header">
        <h1 onClick={() => setView('list')} style={{ cursor: 'pointer' }}>
          Track
        </h1>
        <p>Acompanhe suas metas, evolua todo dia</p>
      </header>

      {view === 'list' && <div className="quote-bar">{quote}</div>}

      <main className="app-main">
        {view === 'list' && (
          <>
            <GoalList goals={goals} onSelect={handleSelect} onDelete={handleDelete} />
            <button className="btn btn-primary btn-fab" onClick={() => setView('add')}>
              + Nova Meta
            </button>
          </>
        )}

        {view === 'add' && (
          <AddGoalForm onAdd={handleAdd} onCancel={() => setView('list')} />
        )}

        {view === 'detail' && selectedGoal && (
          <GoalDetail
            goal={selectedGoal}
            onUpdate={updateProgress}
            onBack={() => setView('list')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
