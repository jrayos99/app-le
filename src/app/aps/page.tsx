'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type SiNo = 'si' | 'no' | null;

export default function APSPage() {
  const router = useRouter();

  const [fueVistaAPS, setFueVistaAPS] = useState<SiNo>(null);
  const [fechaAPS, setFechaAPS] = useState('');
  const [cesfam, setCesfam] = useState('');
  const [tieneInterconsulta, setTieneInterconsulta] = useState<SiNo>(null);

  const faltanDatos =
    fueVistaAPS === null ||
    (fueVistaAPS === 'si' &&
      (!!fechaAPS === false || !!cesfam === false || tieneInterconsulta === null));

  const continuar = () => {
    sessionStorage.setItem('fueVistaAPS', String(fueVistaAPS));
    if (fueVistaAPS === 'si') {
      sessionStorage.setItem('fechaAPS', fechaAPS);
      sessionStorage.setItem('cesfam', cesfam);
      sessionStorage.setItem('tieneInterconsulta', String(tieneInterconsulta));
    }
    router.push('/ges');
  };

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">APS (CESFAM)</h1>
        <p className="text-sm text-gray-600">
          Indícanos si fuiste vista/visto por un médico en tu consultorio (CESFAM) por este problema.
        </p>
      </header>

      {/* Pregunta principal */}
      <section className="space-y-3">
        <p className="font-medium">¿Te vio un médico en tu CESFAM por este problema?</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setFueVistaAPS('si')}
            className={`px-4 py-2 rounded-lg border ${fueVistaAPS === 'si' ? 'bg-black text-white' : ''}`}
          >
            Sí
          </button>
          <button
            type="button"
            onClick={() => setFueVistaAPS('no')}
            className={`px-4 py-2 rounded-lg border ${fueVistaAPS === 'no' ? 'bg-black text-white' : ''}`}
          >
            No
          </button>
        </div>
      </section>

      {/* Si fue vista en APS */}
      {fueVistaAPS === 'si' && (
        <section className="space-y-4 rounded-lg border p-4">
          <div>
            <label className="block text-sm mb-1">Fecha de atención en APS</label>
            <input
              type="date"
              value={fechaAPS}
              onChange={(e) => setFechaAPS(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">CESFAM</label>
            <input
              type="text"
              placeholder="Ej: CESFAM Providencia"
              value={cesfam}
              onChange={(e) => setCesfam(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <p className="text-sm mb-2">¿Fuiste derivada/o al hospital de base con interconsulta?</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setTieneInterconsulta('si')}
                className={`px-4 py-2 rounded-lg border ${tieneInterconsulta === 'si' ? 'bg-black text-white' : ''}`}
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setTieneInterconsulta('no')}
                className={`px-4 py-2 rounded-lg border ${tieneInterconsulta === 'no' ? 'bg-black text-white' : ''}`}
              >
                No
              </button>
            </div>
          </div>

          {tieneInterconsulta === 'si' && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm">
              <p>
                Estás en la <b>primera lista de espera</b> (consulta con especialista) para ser
                evaluada/o por el especialista correspondiente a tu patología.
                <b> Aún no</b> existe <b>lista de espera quirúrgica</b>.
              </p>
              <p className="mt-2">
                Debes <b>esperar el llamado del hospital de base</b> y mantener tus datos de contacto actualizados.
              </p>
            </div>
          )}

          {tieneInterconsulta === 'no' && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm">
              <p>
                Es posible que falte algún <b>estudio</b> o <b>criterio clínico</b> para emitir la interconsulta.
                Sigue las indicaciones de tu CESFAM (exámenes, controles, derivación).
              </p>
            </div>
          )}
        </section>
      )}

      {/* Si NO fue vista en APS */}
      {fueVistaAPS === 'no' && (
        <section className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm">
          <p>
            Aún no has tenido atención en APS. Te recomendamos <b>agendar un control en tu CESFAM</b>, ya que
            esa evaluación acelera la derivación al hospital de base si corresponde.
          </p>
        </section>
      )}

      {/* Navegación */}
      <footer className="flex items-center justify-between pt-4 border-t">
        <a href="/identificacion" className="text-sm underline">← Volver</a>
        <button
          type="button"
          disabled={faltanDatos}
          onClick={continuar}
          className={`px-5 py-2 rounded-lg ${faltanDatos ? 'bg-gray-300 text-gray-600' : 'bg-black text-white'}`}
        >
          Continuar
        </button>
      </footer>
    </main>
  );
}
