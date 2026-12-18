import { motion } from 'motion/react';
import type { FlowData, Initiative, PainPoint } from '../data/types';
import { boardColumns, stepNumber, stepOf, unaddressedPains } from '../lib/derive';
import { moneyShort, plural } from '../lib/format';
import { SEVERITY_LABEL, STATUS_LABEL, STATUS_SUB } from '../lib/labels';
import type { Selection } from '../lib/route';

const cols = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const colAnim = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } } };

export function Board({ data, sel, select }: { data: FlowData; sel: Selection | null; select: (s: Selection) => void }) {
  const unaddressed = unaddressedPains(data);
  const line = (stepId: string) => `Paso ${stepNumber(data, stepId)} · ${stepOf(data, stepId)?.name ?? ''}`;
  const unRev = unaddressed.reduce((a, p) => a + (p.revenueMxnYear ?? 0), 0);

  const initCard = (i: Initiative) => (
    <motion.div key={i.id} layout className={`card ${sel?.kind === 'init' && sel.id === i.id ? 'on' : ''}`} whileHover={{ y: -2 }}>
      <button className="linkbtn" onClick={() => select({ kind: 'init', id: i.id })}>{i.name}</button>
      <span className="mute line">{line(i.stepId)}</span>
      <span className="meta">{i.owner || 'Sin responsable'} · {moneyShort(i.impactMxnYear)}/año</span>
    </motion.div>
  );
  const painCard = (p: PainPoint) => (
    <motion.div key={p.id} layout className={`card ${sel?.kind === 'pain' && sel.id === p.id ? 'on' : ''}`} whileHover={{ y: -2 }}>
      <button className="linkbtn" onClick={() => select({ kind: 'pain', id: p.id })}>{p.title}</button>
      <span className="mute line">{line(p.stepId)}</span>
      <span className="meta">Severidad {SEVERITY_LABEL[p.severity].toLowerCase()} · {moneyShort(p.revenueMxnYear)}/año</span>
    </motion.div>
  );

  return (
    <div>
      <div className="row" style={{ marginBottom: 20 }}>
        <h2 className="pane-title">Tablero de iniciativas</h2>
        <span className="mute" style={{ fontSize: 13 }}>
          {plural(data.initiatives.length, 'iniciativa', 'iniciativas')} · {plural(unaddressed.length, 'dolor sin atender', 'dolores sin atender')}
        </span>
      </div>
      <motion.div className="cols" variants={cols} initial="hidden" animate="show">
        <motion.div className="col" variants={colAnim}>
          <div className="colhead c-pain">
            <b>Sin atender · {unaddressed.length}</b>
            <span>{unRev ? `${moneyShort(unRev)}/año sin iniciativa` : 'Dolores sin iniciativa'}</span>
          </div>
          {unaddressed.map(painCard)}
          {!unaddressed.length && <span className="mute empty-note">Todos los dolores tienen iniciativa.</span>}
        </motion.div>
        {boardColumns(data).map((c) => (
          <motion.div className="col" key={c.status} variants={colAnim}>
            <div className={`colhead c-${c.status}`}>
              <b>{STATUS_LABEL[c.status]} · {c.items.length}</b>
              <span>{STATUS_SUB[c.status]}</span>
            </div>
            {c.items.map(initCard)}
            {!c.items.length && <span className="mute empty-note">Sin iniciativas en este estado.</span>}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
