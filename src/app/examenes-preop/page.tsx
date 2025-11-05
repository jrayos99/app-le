'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type SiNo = 'si' | 'no' | null;

type ExamKey =
  | 'hemograma'
  | 'vhs'
  | 'glucosa'
  | 'creatinina'
  | 'electrolitos'
  | 'pt'
  | 'ttpk'
  | 'inr'
  | 'orina'
  | 'hba1c'        // condicional si diabético
  | 'gruporh'      // origen hospital obligatorio
  | 'ecg';         // condicional si edad >= 40

type Exam = {
  fecha: string;                 // YYYY-MM-DD
  origen?: 'hospital' | 'externo'; // solo aplica a grupo/Rh
};

const SIX_MONTHS_MS = 1000 * 60 * 60 * 24 * 30.4375 * 6; // aprox 6 meses

function withinSixMonths(isoDate: string): boolean {
  if (!isoDate) return false;
  const d = new Date(isoDate + 'T00:00:00');
  const now = new Date();
  return now.getTime() - d.getTime() <= SIX_MONTHS_MS && d.getTime() <= now.getTime();
}

export default function ExamenesPreop() {
  const router = useRouter();

  // Datos del paciente relevantes para reglas
  const [esDiabetico, setEsDiabetico] = useState<SiNo>(null);
  const [edad, setEdad] = useState<number | ''>('');

  // Estado de cada examen (fecha y, para Grupo/Rh, origen)
  const [ex, setEx] = useState<Record<ExamKey, Exam>>({
    hemograma: { fecha: '' },
    vhs: { fecha: '' },
    glucosa: { fecha: '' },
    creatinina: { fecha: '' },
    electrolitos: { fecha: '' },
    pt: { fecha: '' },
    ttpk: { fecha: '' },
    inr: { fecha: '' },
    orina: { fecha: '' },
    hba1c: { fecha: '' }, // se ignora si no diabético
    gruporh: { fecha: '', origen: 'hospital' },
    ecg: { fecha: '' },   // se ignora si < 40 años
  });

  const reqBase: ExamKey[] = [
    'hemograma',
    'vhs',
    'glucosa',
    'creatinina',
    'electrolitos',
    'pt',
    'ttpk',
    'inr',
    'orina',
    'gruporh',
  ];

  const requiereHbA1c = esDiabetico === 'si';
  const requiereECG = typeof edad === 'number' && edad >= 40;

  const requeridos: ExamKey[] = useMemo(() => {
    const r = [...reqBase];
    if (requiereHbA1c) r.push('hba1c');
    if (requiereECG) r.push('ecg');
    return r;
  }, [requiereHbA1c, requiereECG]);

  // Motivos de bloqueo / estados por examen
  const { okGlobal, motivos, estados } = useMemo(() => {
    const issues: string[] = [];
    const estadosExam: Record<ExamKey, 'pendiente' | 'vigente' | 'fuera' | 'origenInvalido' | 'ignorado'> = {
      hemograma: 'pendiente', vhs: 'pendiente', glucosa: 'pendiente', creatinina: 'pendiente',
      electrolitos: 'pendiente', pt: 'pendiente', ttpk: 'pendiente', inr: 'pendiente', orina: 'pendiente',
      hba1c: 'ignorado', gruporh: 'pendiente', ecg: 'ignorado',
    };

    // procesa cada requerido
    for (const key of requeridos) {
      const v = ex[key];
      if (!v || !v.fecha) {
        estadosExam[key] = 'pendiente';
        issues.push(nombre(key) + ': pendiente');
        continue;
      }
      const vigente = withinSixMonths(v.fecha);
      if (!vigente) {
        estadosExam[key] = 'fuera';
        issues.push(nombre(key) + ': fuera de vigencia (>6 meses)');
        continue;
      }
      if (key === 'gruporh') {
        if (v.origen !== 'hospital') {
          estadosExam[key] = 'origenInvalido';
          issues.push('Grupo/Rh: debe ser tomado en HOSPITAL de base');
          continue;
        }
      }
      estadosExam[key] = 'vigente';
    }

    // Los no requeridos quedan "ignorado"
    if (!requiereHbA1c) estadosExam.hba1c = 'ignorado';
    if (!requiereECG) estadosExam.ecg = 'ignorado';

    return {
      okGlobal: issues.length === 0,
      motivos: issues,
      estados: estadosExam,
    };
  }, [ex, requeridos, requiereHbA1c, requiereECG]);

  function nombre(k: ExamKey): string {
    switch (k) {
      case 'hemograma': return 'Hemograma';
      case 'vhs': return 'VHS';
      case 'glucosa': return 'Glucosa';
      case 'creatinina': return 'Creatinina';
      case 'electrolitos': return 'Electrolitos plasmáticos';
      case 'pt': return 'Protrombina (PT)';
      case 'ttpk': return 'TTPK (aPTT)';
      case 'inr': return 'INR';
      case 'orina': return 'Orina completa';
      case 'hba1c': return 'HbA1c';
      case 'gruporh': return 'Grupo y Rh';
      case 'ecg': return 'Electrocardiograma (ECG)';
    }
  }

  const setFecha = (key: ExamKey, value: string) => setEx(prev => ({ ...prev, [key]: { ...prev[key], fecha: value } }));
  const setOrigen = (key: 'gruporh', value: 'hospital' | 'externo') =>
    setEx(prev => ({ ...prev, [key]: { ...prev[key], origen: value } }));

  const continuar = () => {
    // Guardamos lo relevante (MVP) y seguimos al Paso 7
    sessionStorage.setItem('esDiabetico', String(esDiabetico));
    sessionStorage.setItem('edad', String(edad));
    sessionStorage.setItem('examenesPreop', JSON.stringify(ex));
    sessionStorage.setItem('examenesOk', String(okGlobal));
    sessionStorage.setItem('motivosExamen', JSON.stringify(motivos));
    router.push('/lista-espera');
  };

  // UI helpers
  const chip = (s: 'pendiente' | 'vigente' | 'fuera' | 'origenInvalido' | 'ignorado') => {
    const base = 'text-xs px-2 py-0.5 rounded border';
    if (s === 'vigente') return base + ' bg-green-50 border-green-200 text-green-700';
    if (s === 'pendiente') return base + ' bg-yellow-50 border-yellow-200 text-yellow-700';
    if (s === 'fuera' || s === 'origenInvalido') return base + ' bg-red-50 border-red-200 text-red-700';
    return base + ' text-gray-500 border-gray-200';
  };

  const todayISO = new Date().toISOString().slice(0,10);

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Paso 6 — Exámenes preoperatorios</h1>
        <p className="text-sm text-gray-600">
          Todos los exámenes deben estar con <b>vigencia ≤ 6 meses</b>. El <b>Grupo/Rh</b> debe ser
          tomado en el <b>hospital de base</b>. <b>ECG</b> es obligatorio si tienes <b>40 años o más</b>.
        </p>
      </header>

      {/* Datos para reglas */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm mb-1">¿Eres diabética/o?</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEsDiabetico('si')}
              className={`px-3 py-2 rounded border ${esDiabetico === 'si' ? 'bg-black text-white' : ''}`}>Sí</button>
            <button type="button" onClick={() => setEsDiabetico('no')}
              className={`px-3 py-2 rounded border ${esDiabetico === 'no' ? 'bg-black text-white' : ''}`}>No</button>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm mb-1">Edad</label>
          <input type="number" min={0} max={120}
            value={edad} onChange={(e) => setEdad(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full rounded border p-2" placeholder="Ej: 42" />
          {requiereECG && <p className="text-xs text-blue-700 mt-1">Edad ≥ 40 → ECG obligatorio ≤ 6 meses.</p>}
        </div>
      </section>

      {/* Lista de exámenes */}
      <section className="space-y-4">
        {[
          'hemograma','vhs','glucosa','creatinina','electrolitos','pt','ttpk','inr','orina'
        ].map((k) => {
          const key = k as ExamKey;
          return (
            <div key={key} className="grid sm:grid-cols-2 gap-3 items-end border rounded p-3">
              <div>
                <label className="block text-sm mb-1">{nombre(key)}</label>
                <input type="date" max={todayISO}
                  value={ex[key].fecha}
                  onChange={(e) => setFecha(key, e.target.value)}
                  className="w-full rounded border p-2" />
              </div>
              <div className="justify-self-end">
                <span className={chip(estados[key])}>
                  {estados[key] === 'vigente' ? 'Aprobado' :
                   estados[key] === 'pendiente' ? 'Pendiente' :
                   estados[key] === 'fuera' ? 'Fuera de vigencia' :
                   estados[key] === 'origenInvalido' ? 'Origen inválido' : '—'}
                </span>
              </div>
            </div>
          );
        })}

        {/* HbA1c (solo si diabético) */}
        {requiereHbA1c && (
          <div className="grid sm:grid-cols-2 gap-3 items-end border rounded p-3">
            <div>
              <label className="block text-sm mb-1">{nombre('hba1c')}</label>
              <input type="date" max={todayISO}
                value={ex.hba1c.fecha}
                onChange={(e) => setFecha('hba1c', e.target.value)}
                className="w-full rounded border p-2" />
            </div>
            <div className="justify-self-end">
              <span className={chip(estados.hba1c)}>
                {estados.hba1c === 'vigente' ? 'Aprobado' :
                 estados.hba1c === 'pendiente' ? 'Pendiente' :
                 estados.hba1c === 'fuera' ? 'Fuera de vigencia' : '—'}
              </span>
            </div>
          </div>
        )}

        {/* Grupo y Rh (origen hospital obligatorio) */}
        <div className="grid sm:grid-cols-3 gap-3 items-end border rounded p-3">
          <div className="sm:col-span-2">
            <label className="block text-sm mb-1">{nombre('gruporh')}</label>
            <input type="date" max={todayISO}
              value={ex.gruporh.fecha}
              onChange={(e) => setFecha('gruporh', e.target.value)}
              className="w-full rounded border p-2" />
          </div>
          <div>
            <label className="block text-sm mb-1">Origen</label>
            <select
              value={ex.gruporh.origen}
              onChange={(e) => setOrigen('gruporh', e.target.value as 'hospital' | 'externo')}
              className="w-full rounded border p-2"
            >
              <option value="hospital">Hospital de base (requerido)</option>
              <option value="externo">Laboratorio externo (NO válido)</option>
            </select>
          </div>
          <div className="sm:col-span-3 justify-self-end">
            <span className={chip(estados.gruporh)}>
              {estados.gruporh === 'vigente' ? 'Aprobado' :
               estados.gruporh === 'pendiente' ? 'Pendiente' :
               estados.gruporh === 'fuera' ? 'Fuera de vigencia' :
               estados.gruporh === 'origenInvalido' ? 'Origen inválido (debe ser hospital)' : '—'}
            </span>
          </div>
        </div>

        {/* ECG si edad >= 40 */}
        {requiereECG && (
          <div className="grid sm:grid-cols-2 gap-3 items-end border rounded p-3">
            <div>
              <label className="block text-sm mb-1">{nombre('ecg')}</label>
              <input type="date" max={todayISO}
                value={ex.ecg.fecha}
                onChange={(e) => setFecha('ecg', e.target.value)}
                className="w-full rounded border p-2" />
            </div>
            <div className="justify-self-end">
              <span className={chip(estados.ecg)}>
                {estados.ecg === 'vigente' ? 'Aprobado' :
                 estados.ecg === 'pendiente' ? 'Pendiente' :
                 estados.ecg === 'fuera' ? 'Fuera de vigencia' : '—'}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Resumen de validación */}
      <section className="rounded border p-4 text-sm space-y-2">
        <p className="font-medium">Validación:</p>
        {okGlobal ? (
          <div className="rounded bg-green-50 border border-green-200 p-3 text-green-800">
            Todos los exámenes requeridos están <b>presentes y vigentes</b>. Puedes continuar.
          </div>
        ) : (
          <div className="rounded bg-red-50 border border-red-200 p-3 text-red-800">
            <p className="font-medium">Faltan requisitos:</p>
            <ul className="list-disc pl-5">
              {motivos.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
        )}
      </section>

      {/* Navegación */}
      <footer className="flex items-center justify-between pt-4 border-t">
        <a href="/indicacion-consentimiento" className="text-sm underline">← Volver</a>
        <button
          type="button"
          onClick={continuar}
          className={`px-5 py-2 rounded ${okGlobal ? 'bg-black text-white' : 'bg-gray-300 text-gray-600'}`}
          title={okGlobal ? 'Continuar' : 'Puedes continuar, pero se registrarán pendientes'}
        >
          Continuar a Paso 7
        </button>
      </footer>
    </main>
  );
}
