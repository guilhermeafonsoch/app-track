import { useRef } from 'react';

export default function DataManager({ onExport, onImport, onBack }) {
  const fileRef = useRef(null);

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const success = onImport(ev.target.result);
      if (success) {
        alert('Dados importados com sucesso!');
      } else {
        alert('Erro: arquivo invalido ou sem metas validas.');
      }
      fileRef.current.value = '';
    };
    reader.readAsText(file);
  }

  return (
    <div className="data-manager">
      <button className="btn btn-back" onClick={onBack}>
        ← Voltar
      </button>

      <h2 className="dashboard-title">Dados</h2>

      <div className="data-section">
        <div className="data-card">
          <h3>Exportar backup</h3>
          <p>Baixe todas as suas metas como arquivo JSON.</p>
          <button className="btn btn-primary" onClick={onExport}>
            Exportar JSON
          </button>
        </div>

        <div className="data-card">
          <h3>Importar backup</h3>
          <p>Restaure metas a partir de um arquivo JSON exportado anteriormente. Metas duplicadas (mesmo ID) serao ignoradas.</p>
          <label className="btn btn-secondary file-label">
            Selecionar arquivo
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              hidden
            />
          </label>
        </div>
      </div>
    </div>
  );
}
