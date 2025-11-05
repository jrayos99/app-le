'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

type SiNo = 'si' | 'no' | null;

const PASES_PREOP = [
  'Cardiología',
  'Broncopulmonar',
  'Neurología',
  'Nefrología',
  'Endocrinología',
  'Diabetología',
  'Vascular',
  'Urológico',
  'Coloproctológico',
  'Nutricional',
] as const;
type Pase = (typeof PASES_PREOP)[number];

export default function Paso5IndicacionConsentimiento() {
  const router = useRouter();

  // Estado mínimo del paso
  const [indicadoCirugia, setIndicadoCirugia] = useState<SiNo>(null);
  const [consentimientoFirmado, setConsentimientoFirmado] = useState<SiNo>(null);
  const [fechaConsentimiento, setFechaConsentimiento] = useState('');
  const [motivosBloqueo, setMotivosBloqueo] = useState<string[]>([]);
  const [pasesPendientes, setPasesPendientes] = useState<Pase[]>([]);
  const [observaciones, setObservaciones] = useState('');

  // Si NO hay indicación o NO hay consentimiento, debe quedar claro el motivo
  useEffect(() => {
    const motivos: string[] = [];
    if (indicadoCirugia !== 'si') motivos.push('Sin indicación quirúrgica');
    if (consentimientoFirmado !== 'si') motivos.push('Consentimiento no firmado');
    setMotivosBloqueo(motivos);
  }, [indicadoCirugia, consentimientoFirmado]);

  // Botón continuar: siempre habilitado (para seguir el flujo),
  // pero advertimos cuando no se cumplen condiciones para generar lista.
  const puedeGenerarListaAhora = useMemo(() => {
    return indicadoCirugia === 'si' && consentimientoFirmado === 'si';
  }, [indicadoCirugia, consentimientoFirmado]);

  const togglePase = (p: Pase) => {
    setPasesPendientes((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const continuar = () => {
    // Persistimos en sessionStorage (MVP)
    sessionStorage.setItem('indicadoCirugia', String(indicadoCirugia));
    sessionStorage.setItem('consentimientoFirmado', String(consentimientoFirmado));
    if (fechaConsentimiento) sessionStorage.setItem('fechaConsentimiento', fechaConsentimiento);
    sessionStorage.setItem('pasesPendientes', JSON.stringify(pasesPendientes));
    if (observaciones) sessionStorage.setItem('obsPaso5', observaciones);

    // Vamos a Paso 6 (exámenes preoperatorios)
    router.push('/examenes-preop');
  };

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Paso 5 — Indicación + Consentimiento</h1>
        <p className="text-sm text-gray-600">
          Para generar la lista de espera quirúrgica se requiere <b>indicación de cirugía</b> y
          <b> consentimiento informado firmado</b>. Los exámenes y pases se validan en el paso siguiente.
        </p>
      </header>

      {/* Indicación de cirugía */}
      <section className="space-y-3">
        <p className="font-medium">¿El/la especialista indicó cirugía?</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setIndicadoCirugia('si')}
            className={`px-4 py-2 rounded-lg border ${indicadoCirugia === 'si' ? 'bg-black text-white' : ''}`}
          >
            Sí
          </button>
          <button
            type="button"
            onClick={() => setIndicadoCirugia('no')}
            className={`px-4 py-2 rounded-lg border ${indicadoCirugia === 'no' ? 'bg-black text-white' : ''}`}
          >
            No
          </button>
        </div>
        {indicadoCirugia === 'no' && (
          <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm">
            <p>
              Si no existe <b>indicación de cirugía</b>, <b>no se genera lista de espera</b>. Sigue
              controles y recomendaciones del especialista.
            </p>
          </div>
        )}
      </section>

      {/* Consentimiento informado */}
      <section className="space-y-3">
        <p className="font-medium">¿El consentimiento informado está firmado?</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setConsentimientoFirmado('si')}
            className={`px-4 py-2 rounded-lg border ${consentimientoFirmado === 'si' ? 'bg-black text-white' : ''}`}
          >
            Sí
          </button>
          <button
            type="button"
            onClick={() => setConsentimientoFirmado('no')}
            className={`px-4 py-2 rounded-lg border ${consentimientoFirmado === 'no' ? 'bg-black text-white' : ''}`}
          >
            No
          </button>
        </div>

        {consentimientoFirmado === 'si' && (
          <div className="max-w-sm">
            <label className="block text-sm mb-1">Fecha de firma</label>
            <input
              type="date"
              value={fechaConsentimiento}
              onChange={(e) => setFechaConsentimiento(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
            <p className="text-xs text-gray-500 mt-1">
              Esta fecha será considerada como <b>fecha de ingreso a lista</b> una vez que exámenes/pases estén OK.
            </p>
          </div>
        )}

        {consentimientoFirmado === 'no' && (
          <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm">
            <p>
              <b>Consentimiento no firmado:</b> acude a tu hospital de base para completar este paso.
              Sin consentimiento <b>no se puede generar lista de espera</b>.
            </p>
          </div>
        )}
      </section>

      {/* Pases clínicos pendientes */}
      <section className="space-y-3">
        <p className="font-medium">¿Hay pases clínicos preoperatorios pendientes?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PASES_PREOP.map((p) => (
            <label key={p} className="flex items-center gap-2 text-sm border rounded-lg p-2">
              <input
                type="checkbox"
                checked={pasesPendientes.includes(p)}
                onChange={() => togglePase(p)}
              />
              {p}
            </label>
          ))}
        </div>
        {pasesPendientes.length > 0 && (
          <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm">
            <p>
              Tienes <b>{pasesPendientes.length}</b> pase(s) pendiente(s). Hasta que no estén
              aprobados, <b>no se generará la lista</b>.
            </p>
          </div>
        )}
      </section>

      {/* Observaciones libres (ej. “examen X pendiente”) */}
      <section className="space-y-2">
        <label className="block text-sm">Observaciones (opcional)</label>
        <textarea
          rows={3}
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          placeholder="Ej: Falta pase cardiológico; repetir creatinina la próxima semana…"
          className="w-full rounded-lg border p-2"
        />
      </section>

      {/* Resumen y regla de negocio */}
      <section className="rounded-lg border p-4 text-sm space-y-2">
        <p className="font-medium">Regla para generar lista de espera (resumen):</p>
        <ul className="list-disc pl-5">
          <li><b>Indicación de cirugía</b> = Sí</li>
          <li><b>Consentimiento informado</b> = Sí</li>
          <li>Exámenes vigentes y Grupo/Rh correcto → se validan en el <b>Paso 6</b></li>
          <li>Pases clínicos requeridos → <b>todos aprobados</b></li>
        </ul>

        {!puedeGenerarListaAhora && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3">
            <p className="font-medium text-red-700">Aún no se puede generar lista de espera:</p>
            <ul className="list-disc pl-5 text-red-700">
              {motivosBloqueo.map((m) => <li key={m}>{m}</li>)}
              {pasesPendientes.length > 0 && <li>Pases preoperatorios pendientes</li>}
            </ul>
          </div>
        )}

        {puedeGenerarListaAhora && (
          <div className="rounded-lg bg-green-50 border border-green-200 p-3">
            <p>
              Con indicación y consentimiento listo, si en el <b>Paso 6</b> los exámenes están vigentes
              y no hay pases pendientes, el sistema marcará el caso como <b>apto para generar lista</b>.
            </p>
          </div>
        )}
      </section>

      {/* Navegación */}
      <footer className="flex items-center justify-between pt-4 border-t">
        <a href="/hospital" className="text-sm underline">← Volver</a>
        <button
          type="button"
          onClick={continuar}
          className="px-5 py-2 rounded-lg bg-black text-white"
        >
          Continuar a Paso 6 (Exámenes)
        </button>
      </footer>
    </main>
  );
}
