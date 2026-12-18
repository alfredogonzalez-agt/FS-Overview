import { useRef, useState } from 'react';

export function TextField({ label, value, onChange, placeholder, big, type = 'text', style }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; big?: boolean; type?: string; style?: React.CSSProperties;
}) {
  return (
    <label style={style}>
      <span className="lbl">{label}</span>
      <input className={big ? 'big' : 'fld'} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label>
      <span className="lbl">{label}</span>
      <textarea className="fld" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** Campo numérico que conserva lo que se teclea (p. ej. "3.") y solo confirma números válidos. */
export function NumField({ label, value, onChange, placeholder, style }: {
  label: string; value: number | null; onChange: (v: number | null) => void; placeholder?: string; style?: React.CSSProperties;
}) {
  const [text, setText] = useState(value == null ? '' : String(value));
  return (
    <label style={style}>
      <span className="lbl">{label}</span>
      <input
        className="fld"
        type="text"
        inputMode="decimal"
        value={text}
        placeholder={placeholder}
        onChange={(e) => {
          const t = e.target.value;
          setText(t);
          if (t.trim() === '') return onChange(null);
          const n = Number(t.replace(',', '.'));
          if (!Number.isNaN(n)) onChange(n);
        }}
      />
    </label>
  );
}

/** Botón que pide un segundo clic para confirmar una acción destructiva. */
export function ConfirmButton({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      className="btn"
      style={armed ? { background: 'var(--coral)' } : undefined}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      onBlur={() => setArmed(false)}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

export function ChipEditor({ label, cls, items, placeholder, onChange }: {
  label: string; cls: string; items: string[]; placeholder: string; onChange: (items: string[]) => void;
}) {
  const [draft, setDraft] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const add = () => {
    const v = draft.trim();
    if (v && !items.includes(v)) onChange([...items, v]);
    setDraft('');
    ref.current?.focus();
  };
  return (
    <div>
      <span className="lbl">{label}</span>
      <div className="chips" style={{ marginBottom: 8 }}>
        {items.map((x) => (
          <span key={x} className={`chip ${cls}`}>
            {x}
            <button className="chipx" aria-label={`Quitar ${x}`} onClick={() => onChange(items.filter((i) => i !== x))}>×</button>
          </span>
        ))}
      </div>
      <div className="row" style={{ flexWrap: 'nowrap', gap: 8 }}>
        <input ref={ref} className="fld" aria-label={placeholder} value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button className="btn" onClick={add}>Añadir</button>
      </div>
    </div>
  );
}

export function PresentToggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={on} onChange={onChange} />
      En la presentación
    </label>
  );
}
