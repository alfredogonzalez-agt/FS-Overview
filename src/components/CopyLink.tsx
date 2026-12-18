import { useState } from 'react';

export function CopyLink({ url, className = 'btn mini' }: { url: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setState('ok');
    } catch {
      window.prompt('Copia este enlace:', url);
      setState('fail');
    }
    window.setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button className={className} onClick={copy} aria-live="polite">
      {state === 'ok' ? 'Enlace copiado ✓' : 'Copiar enlace'}
    </button>
  );
}
