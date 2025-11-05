'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type SiNo = 'si' | 'no' | null;

export default function HospitalPaso4() {
  const router = useRouter();

  // Estado principal
  const [contactada, setContactada] = useState<SiNo>(null);
  const [vistaEspecialista, setVistaEspecialista] = useState<SiNo>(null);

  // Datos si hubo atención por especialista
  const [hospital, setHospital] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [fechaAtencion, setFechaAtencion] = useState('');
  const [nCita, setNCita] = useState(''); // opcional

  const requiereDatosAtencion = contactada === 'si' && vistaEspecialista === 'si';
  const faltanDatosAtencion =
    requiereDatosAtencion &&
    (!hospital || !especialidad || !fechaAtencion);

  const continuar = () => {
    // Persistimos para los pasos siguientes (MVP)
    sessionStorage.setItem('hospital_contactada', String(contactada));
    sessionStorage.setItem('vista_especialista', String(vistaEspecialista));

    if (requiereDatosAtencion) {
      sessionStorage.setItem('hospital_base', hospital);
      sessionStorage.setItem('especialidad', especialidad);
      sessionStorage.setItem('fecha_atencion_especialista', fechaAtencion);
      if (nCita) sessionStorage.setItem('n_cita', nCita);
    }

    // Siguiente paso
    router.push('/indicacion-consentimiento');
  };

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Hospital de base (Paso 4)</h1>
        <p className="text-sm text-gray-600">
          Indica si tu hospital de base te contactó y si fuiste vista/o por el
          especialista correspondiente a tu patología.
        </p>
      </header>

      {/* Pregunta 1: Contacto del hospital */}
      <section className="space-y-3">
        <p className="font-medium">¿Tu hospital de base te contactó?</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setContactada('si')}
            className={`px-4 py-2 rounded-lg border ${contactada === 'si' ? 'bg-black text-white' : ''}`}
          >
            Sí
          </button>
          <button
            type="button"
            onClick={() => setContactada('no')}
            className={`px-4 py-2 rounded-lg border ${contactada === 'no' ? 'bg-black text-white' : ''}`}
          >
            No
          </button>
        </div>
      </section>

      {/* Pregunta 2: Vista por especialista */}
      {contactada !== null && (
        <section className="space-y-3">
          <p className="font-medium">¿Fuiste vista/o por el especialista?</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setVistaEspecialista('si')}
              className={`px-4 py-2 rounded-lg border ${vistaEspecialista === 'si' ? 'bg-black text-white' : ''}`}
            >
              Sí
            </button>
            <button
              type="button"
              onClick={() => setVistaEspecialista('no')}
              className={`px-4 py-2 rounded-lg border ${vistaEspecialista === 'no' ? 'bg-black text-white' : ''}`}
            >
              No
            </button>
          </div>
        </section>
      )}

      {/* Si hubo atención por especialista, pedir datos mínimos */}
      {contactada === 'si' && vistaEspecialista === 'si' && (
        <section className="space-y-4 rounded-lg border p-4">
          <div>
            <label className="block text-sm mb-1">Hospital de base</label>
            <input
              type="text"
              placeholder="Ej: Hospital del Salvador"
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Especialidad</label>
            <input
              type="text"
              placeholder="Ej: Cirugía General"
              value={especialidad}
              onChange={(e) => setEspecialidad(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Fecha de atención</label>
            <input
              type="date"
              value={fechaAtencion}
              onChange={(e) => setFechaAtencion(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">N° de cita / interconsulta (opcional)</label>
            <input
              type="text"
              placeholder="Ej: 123456"
              value={nCita}
              onChange={(e) => setNCita(e.target.value)}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm">
            <p>
              Perfecto. Con estos datos podrás pasar al <b>Paso 5</b> (indicación de cirugía y
              consentimiento informado).
            </p>
          </div>
        </section>
      )}

      {/* Orientación cuando NO fue contactada/o o NO fue vista/o */}
      {(contactada === 'no' || vistaEspecialista === 'no') && (
        <section className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm space-y-2">
          <p>
            Aún no has sido <b>contactada/o</b> por el hospital de base o no has sido
            <b> vista/o por especialista</b>. Este paso es necesario antes de que exista indicación
            quirúrgica y lista de espera.
          </p>
          <ul className="list-disc pl-5">
            <li>
              <b>Mantén tus datos de contacto actualizados</b> (teléfono y correo).
            </li>
            <li>
              Comunícate por los <b>canales oficiales del hospital</b> (teléfono, correo, ventanilla
              o plataforma) para consultar tu citación.
            </li>
            <li>
              Si puedes, <b>acércate personalmente al área prequirúrgica</b> del hospital para
              actualizar datos y resolver dudas.
            </li>
          </ul>
        </section>
      )}

      {/* Navegación */}
      <footer className="flex items-center justify-between pt-4 border-t">
        <a href="/ges" className="text-sm underline">← Volver</a>
        <button
          type="button"
          onClick={continuar}
          disabled={faltanDatosAtencion}
          className={`px-5 py-2 rounded-lg ${faltanDatosAtencion ? 'bg-gray-300 text-gray-600' : 'bg-black text-white'}`}
          title={faltanDatosAtencion ? 'Completa hospital, especialidad y fecha' : 'Continuar'}
        >
          Continuar
        </button>
      </footer>
    </main>
  );
}
