'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type OpcionGES = 'si' | 'no' | 'nose' | null;
type SiNo = 'si' | 'no' | null;

export default function GESPage() {
  const router = useRouter();
  const [opcionGES, setOpcionGES] = useState<OpcionGES>(null);
  const [gesInscrito, setGesInscrito] = useState<SiNo>(null); // solo si opcionGES = 'si' o 'nose'

  const continuar = () => {
    // Guardamos selección para los pasos siguientes (MVP)
    sessionStorage.setItem('esGES', String(opcionGES === 'si' || opcionGES === 'nose'));
    if (opcionGES === 'si' || opcionGES === 'nose') {
      sessionStorage.setItem('gesInscrito', String(gesInscrito));
    } else {
      sessionStorage.removeItem('gesInscrito');
    }
    router.push('/hospital'); // Paso 4
  };

  const deshabilitarContinuar =
    opcionGES === null ||
    ((opcionGES === 'si' || opcionGES === 'nose') && gesInscrito === null);

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Patología GES</h1>
        <p className="text-sm text-gray-600">
          Indica si tu problema de salud está cubierto por GES.
        </p>
      </header>

      {/* Selector principal */}
      <section className="space-y-3">
        <p className="font-medium">¿Tu problema de salud está cubierto por GES?</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setOpcionGES('si')}
            className={`px-4 py-2 rounded-lg border ${opcionGES === 'si' ? 'bg-black text-white' : ''}`}
          >
            Sí / Creo que sí
          </button>
          <button
            type="button"
            onClick={() => setOpcionGES('nose')}
            className={`px-4 py-2 rounded-lg border ${opcionGES === 'nose' ? 'bg-black text-white' : ''}`}
          >
            No sé
          </button>
          <button
            type="button"
            onClick={() => setOpcionGES('no')}
            className={`px-4 py-2 rounded-lg border ${opcionGES === 'no' ? 'bg-black text-white' : ''}`}
          >
            No / No corresponde
          </button>
        </div>
      </section>

      {/* Rama GES (sí o no sé) */}
      {(opcionGES === 'si' || opcionGES === 'nose') && (
        <section className="space-y-4 rounded-lg border p-4">
          <p className="text-sm">
            Si la patología está en el <b>catálogo GES</b>, corresponde verificar si estás
            <b> inscrita/o en GES</b>. Si ya estás inscrita/o, seguirás por la <b>rama GES</b>.
            Si no lo estás, te orientaremos para realizar la <b>inscripción</b> y activar garantías.
          </p>

          <div>
            <p className="text-sm mb-2">¿Estás inscrita/o en GES por esta patología?</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setGesInscrito('si')}
                className={`px-4 py-2 rounded-lg border ${gesInscrito === 'si' ? 'bg-black text-white' : ''}`}
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setGesInscrito('no')}
                className={`px-4 py-2 rounded-lg border ${gesInscrito === 'no' ? 'bg-black text-white' : ''}`}
              >
                No / No estoy segura/o
              </button>
            </div>
          </div>

          {/* Mensajes de orientación */}
          {gesInscrito === 'si' && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm">
              <p>
                Perfecto. Continuarás por la <b>lista de espera GES</b> según tu hospital de base.
              </p>
            </div>
          )}

          {gesInscrito === 'no' && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm">
              <p>
                Te orientaremos para <b>inscribirte en GES</b> si corresponde (a través de tu CESFAM u hospital de base).
              </p>
            </div>
          )}
        </section>
      )}

      {/* Rama No GES */}
      {opcionGES === 'no' && (
        <section className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm">
          <p>
            Continuarás por la <b>lista de espera No GES</b>. En el paso siguiente validaremos tu
            contacto con el hospital de base.
          </p>
        </section>
      )}

      {/* Navegación */}
      <footer className="flex items-center justify-between pt-4 border-t">
        <a href="/aps" className="text-sm underline">← Volver</a>
        <button
          type="button"
          disabled={deshabilitarContinuar}
          onClick={continuar}
          className={`px-5 py-2 rounded-lg ${deshabilitarContinuar ? 'bg-gray-300 text-gray-600' : 'bg-black text-white'}`}
        >
          Continuar
        </button>
      </footer>
    </main>
  );
}
