# Track

> Acompanhe suas metas, evolua todo dia.

Uma aplicacao web de acompanhamento de metas pessoais, construida com **React** e **IBM Carbon Design System**.

---

## Arquitetura

```mermaid
graph TB
    subgraph Browser
        UI["React App"]
        LS["localStorage"]
        NF["Web Notifications API"]
    end

    subgraph UI Layer
        Theme["Theme Provider<br/>(Carbon g10 / g100)"]
        App["App.jsx<br/>Router + State"]
    end

    subgraph Views
        List["GoalList"]
        Detail["GoalDetail"]
        Add["AddGoalForm"]
        Edit["EditGoalForm"]
        Dash["Dashboard"]
        Data["DataManager"]
    end

    subgraph Hooks
        UG["useGoals()"]
        UT["useTheme()"]
    end

    subgraph Data Model
        GT["goalTypes.js<br/>Types + Categories + Sort"]
    end

    Theme --> App
    App --> List
    App --> Detail
    App --> Add
    App --> Edit
    App --> Dash
    App --> Data
    App --> UG
    App --> UT
    UG --> LS
    UG --> GT
    Detail --> NF
    List --> GT

    style Theme fill:#7c3aed,color:#fff
    style App fill:#6366f1,color:#fff
    style UG fill:#0891b2,color:#fff
    style UT fill:#0891b2,color:#fff
    style LS fill:#f59e0b,color:#000
    style NF fill:#f59e0b,color:#000
    style GT fill:#10b981,color:#fff
```

---

## Fluxo de Navegacao

```mermaid
stateDiagram-v2
    [*] --> Lista
    Lista --> NovaMeta: + Nova Meta
    Lista --> Detalhe: Clica no card
    Lista --> Dashboard: Icone Dashboard
    Lista --> Dados: Icone Dados

    NovaMeta --> Lista: Adicionar / Cancelar

    Detalhe --> Lista: Voltar
    Detalhe --> Editar: Botao Editar
    Editar --> Detalhe: Salvar / Cancelar

    Dashboard --> Lista: Voltar
    Dados --> Lista: Voltar
```

---

## Tipos de Meta

```mermaid
graph LR
    subgraph "Contagem de Dias"
        D_IN["Check-in diario"] --> D_STATE["streak + 1<br/>heatmap atualizado"]
        D_STATE --> D_OUT["42 dias seguidos"]
    end

    subgraph "Valor Numerico"
        N_IN["Adiciona valor"] --> N_STATE["total acumulado"]
        N_STATE --> N_OUT["2450 kcal"]
    end

    subgraph "Progresso %"
        P_IN["Adiciona parcial"] --> P_STATE["current / target"]
        P_STATE --> P_OUT["135/300 (45%)"]
    end

    subgraph "Sim / Nao"
        Y_IN["Marca sim/nao"] --> Y_STATE["completed: true/false"]
        Y_STATE --> Y_OUT["Concluido / Pendente"]
    end

    style D_IN fill:#8b5cf6,color:#fff
    style N_IN fill:#0891b2,color:#fff
    style P_IN fill:#d97706,color:#fff
    style Y_IN fill:#10b981,color:#fff
    style D_OUT fill:#8b5cf6,color:#fff
    style N_OUT fill:#0891b2,color:#fff
    style P_OUT fill:#d97706,color:#fff
    style Y_OUT fill:#10b981,color:#fff
```

| Tipo | Icone | Descricao | Exemplo |
|------|-------|-----------|---------|
| **Contagem de Dias** | :fire: | Sequencia de dias consecutivos | Parar de fumar, Meditar |
| **Valor Numerico** | :bar_chart: | Acumula valores ao longo do tempo | Calorias, Km corridos |
| **Progresso %** | :chart_with_upwards_trend: | Define alvo e acompanha parcialmente | Ler 300 paginas, Curso |
| **Sim/Nao** | :white_check_mark: | Marca como concluido ou pendente | Consulta medica |

---

## Fluxo de Dados

```mermaid
flowchart LR
    A["Usuario interage<br/>(form, botao, check-in)"] --> B["Componente React<br/>chama hook"]
    B --> C["useGoals()<br/>atualiza estado"]
    C --> D["useEffect<br/>salva no localStorage"]
    D --> E["Re-render<br/>UI atualizada"]

    F["Refresh / Reload"] --> G["loadGoals()<br/>le localStorage"]
    G --> H["Valida shape<br/>filtra invalidos"]
    H --> E

    style A fill:#6366f1,color:#fff
    style C fill:#0891b2,color:#fff
    style D fill:#f59e0b,color:#000
    style G fill:#f59e0b,color:#000
    style H fill:#ef4444,color:#fff
```

---

## Hierarquia de Componentes

```mermaid
graph TD
    Root["main.jsx"] --> ThemeWrap["Theme (Carbon)"]
    ThemeWrap --> AppComp["App"]

    AppComp --> Header["Header<br/>(logo + nav icons)"]
    AppComp --> Main["Main Content"]

    Main --> GL["GoalList"]
    Main --> GD["GoalDetail"]
    Main --> AGF["AddGoalForm"]
    Main --> DB["Dashboard"]
    Main --> DM["DataManager"]

    GL --> |"Carbon"| Search1["Search"]
    GL --> |"Carbon"| Select1["Select (sort)"]
    GL --> |"Carbon"| Tags1["Tag (categories)"]
    GL --> |"Carbon"| CT["ClickableTile (cards)"]
    GL --> |"Carbon"| PB1["ProgressBar"]

    GD --> |"Carbon"| Tile1["Tile (detail card)"]
    GD --> |"Carbon"| Btn1["Button (actions)"]
    GD --> |"Carbon"| NI["NumberInput"]
    GD --> |"Carbon"| Notif["InlineNotification"]
    GD --> SH["StreakHeatmap"]
    GD --> EGF["EditGoalForm"]

    AGF --> |"Carbon"| TI["TextInput"]
    AGF --> |"Carbon"| TA["TextArea"]
    AGF --> |"Carbon"| DP["DatePicker"]
    AGF --> |"Carbon"| Sel["Select"]

    DB --> |"Carbon"| Tiles["Tile (stat cards)"]
    DM --> |"Carbon"| Btn2["Button (export/import)"]

    style Root fill:#161616,color:#fff
    style ThemeWrap fill:#7c3aed,color:#fff
    style AppComp fill:#6366f1,color:#fff
    style GL fill:#393939,color:#fff
    style GD fill:#393939,color:#fff
    style AGF fill:#393939,color:#fff
    style DB fill:#393939,color:#fff
    style DM fill:#393939,color:#fff
    style SH fill:#8b5cf6,color:#fff
    style EGF fill:#8b5cf6,color:#fff
```

---

## Funcionalidades

```mermaid
mindmap
  root((Track))
    Metas
      4 tipos de tracking
      Prazo com countdown
      Categorias e tags
      Criar / Editar / Excluir
    Visualizacao
      Lista com cards
      Busca por nome
      Ordenacao 5 modos
      Filtro por categoria
      Barra de progresso
    Detalhe
      Estatistica principal
      Heatmap calendario
      Historico de entradas
      Notificacoes diarias
    Dashboard
      Total de metas
      Maior streak
      Concluidas hoje
      Grafico semanal
    Sistema
      Tema claro / escuro
      Export JSON
      Import JSON
      Validacao de dados
      Seguranca localStorage
```

---

## Stack Tecnica

```mermaid
block-beta
    columns 3
    block:ui["UI"]:3
        React["React 19"]
        Carbon["Carbon Design System"]
        Plex["IBM Plex (fonts)"]
    end
    block:build["Build"]:3
        Vite["Vite 8"]
        Sass["Sass / SCSS"]
        ESLint["ESLint"]
    end
    block:data["Data & APIs"]:3
        LS2["localStorage"]
        WebNotif["Web Notifications"]
        CryptoUUID["crypto.randomUUID()"]
    end

    style ui fill:#6366f1,color:#fff
    style build fill:#0891b2,color:#fff
    style data fill:#f59e0b,color:#000
```

---

## Estrutura do Projeto

```
src/
 +-- main.jsx                 # Entry point
 +-- App.jsx                  # Router + state + tema
 +-- App.css                  # Estilos customizados
 +-- styles.scss              # Carbon Design System import
 +--
 +-- components/
 |    +-- GoalList.jsx        # Lista com busca, filtro, ordenacao
 |    +-- GoalDetail.jsx      # Detalhe + progresso + heatmap + notificacoes
 |    +-- AddGoalForm.jsx     # Formulario de criacao (Carbon)
 |    +-- EditGoalForm.jsx    # Formulario de edicao
 |    +-- Dashboard.jsx       # Estatisticas + grafico semanal
 |    +-- DataManager.jsx     # Export / Import JSON
 |    +-- StreakHeatmap.jsx   # Calendario visual tipo GitHub
 +--
 +-- hooks/
 |    +-- useGoals.js         # CRUD + localStorage + validacao
 |    +-- useTheme.js         # Toggle dark/light + Carbon theme
 +--
 +-- utils/
      +-- goalTypes.js        # Tipos, categorias, sort options
```

---

## Como Rodar

```bash
# Instalar dependencias
npm install

# Desenvolvimento
npm run dev

# Build para producao
npm run build

# Preview do build
npm run preview
```

---

## Seguranca

```mermaid
flowchart TD
    A["localStorage.getItem()"] --> B{"JSON.parse OK?"}
    B -- Nao --> C["Retorna array vazio"]
    B -- Sim --> D{"Array valido?"}
    D -- Nao --> C
    D -- Sim --> E["Filtra por isValidGoal()"]
    E --> F{"id string?<br/>name string?<br/>type na allowlist?<br/>progress objeto?"}
    F -- Falha --> G["Descartado"]
    F -- OK --> H["Meta carregada"]

    I["Input do usuario"] --> J["maxLength no HTML"]
    J --> K[".slice() no hook"]
    K --> L["Salvo com limites"]

    M["Historico cresce"] --> N{"entries > 200?"}
    N -- Sim --> O["trimHistory() remove antigos"]
    N -- Nao --> P["Mantido"]

    style A fill:#f59e0b,color:#000
    style E fill:#0891b2,color:#fff
    style G fill:#ef4444,color:#fff
    style H fill:#10b981,color:#fff
    style K fill:#0891b2,color:#fff
    style O fill:#ef4444,color:#fff
```

---

## Licenca

MIT
