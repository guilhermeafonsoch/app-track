export const GOAL_TYPES = {
  days: {
    key: 'days',
    label: 'Contagem de Dias',
    description: 'Acompanhe uma sequencia de dias (ex: parar de fumar)',
    unit: 'dias',
  },
  numerical: {
    key: 'numerical',
    label: 'Valor Numerico',
    description: 'Acompanhe valores acumulados (ex: calorias, km)',
    unit: '',
  },
  percentage: {
    key: 'percentage',
    label: 'Progresso %',
    description: 'Defina um alvo e acompanhe o progresso (ex: ler 300 paginas)',
    unit: '',
  },
  yesno: {
    key: 'yesno',
    label: 'Sim/Nao',
    description: 'Marque como concluido ou nao (ex: meta diaria)',
    unit: '',
  },
};

export const CATEGORIES = {
  all: { key: 'all', label: 'Todas', icon: '📋' },
  health: { key: 'health', label: 'Saude', icon: '🏃' },
  finance: { key: 'finance', label: 'Financas', icon: '💰' },
  study: { key: 'study', label: 'Estudos', icon: '📚' },
  fitness: { key: 'fitness', label: 'Fitness', icon: '💪' },
  mindfulness: { key: 'mindfulness', label: 'Bem-estar', icon: '🧘' },
  career: { key: 'career', label: 'Carreira', icon: '💼' },
  other: { key: 'other', label: 'Outros', icon: '📌' },
};

export const SORT_OPTIONS = {
  newest: { key: 'newest', label: 'Mais recente' },
  oldest: { key: 'oldest', label: 'Mais antigo' },
  alpha: { key: 'alpha', label: 'Alfabetico' },
  type: { key: 'type', label: 'Por tipo' },
  progress: { key: 'progress', label: 'Por progresso' },
};
