import { useRef } from 'react';

interface Props {
  dirty: boolean;
  notice: string | null;
  dismiss: () => void;
  exportJson: () => void;
  importJson: (f: File) => void;
  reset: () => void;
}

export function DataBar({ dirty, notice, dismiss, exportJson, importJson, reset }: Props) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="databar">
      <span className="mute" style={{ fontSize: 12 }}>
        {dirty ? 'Tienes cambios guardados solo en este navegador.' : 'Los cambios se guardan en este navegador.'}
      </span>
      <span className="grow" />
      <button className="btn mini" onClick={exportJson}>Exportar JSON</button>
      <button className="btn mini" onClick={() => file.current?.click()}>Importar JSON</button>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ''; }} />
      {dirty && (
        <button className="btn mini" onClick={() => { if (window.confirm('¿Descartar tus cambios y volver al JSON del repo?')) reset(); }}>
          Restablecer
        </button>
      )}
      {notice && (
        <div className="databar-notice" role="status">
          <span>{notice}</span>
          <button className="btn mini" onClick={dismiss}>Cerrar</button>
        </div>
      )}
    </div>
  );
}
