import { useRef } from 'react';
import { Button, Tile, Stack } from '@carbon/react';
import { ArrowLeft, Download, Upload } from '@carbon/react/icons';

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
    <div className="data-view">
      <Button kind="ghost" renderIcon={ArrowLeft} onClick={onBack} className="back-btn">
        Voltar
      </Button>

      <h2 className="section-title">Dados</h2>

      <Stack gap={5}>
        <Tile className="data-tile">
          <h4>Exportar backup</h4>
          <p>Baixe todas as suas metas como arquivo JSON.</p>
          <Button kind="primary" renderIcon={Download} onClick={onExport}>
            Exportar JSON
          </Button>
        </Tile>

        <Tile className="data-tile">
          <h4>Importar backup</h4>
          <p>Restaure metas a partir de um arquivo JSON. Metas duplicadas (mesmo ID) serao ignoradas.</p>
          <Button kind="tertiary" renderIcon={Upload} onClick={() => fileRef.current?.click()}>
            Selecionar arquivo
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
            hidden
          />
        </Tile>
      </Stack>
    </div>
  );
}
