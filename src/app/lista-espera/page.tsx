'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type Maybe<T> = T | null;

export default function Paso7ListaEspera() {
  const router = useRouter();

  // Estado local poblado desde sessionStorage
  const [indicadoCirugia, setIndicadoCirugia] = useState<Maybe<string>>(null);
  const [consentimientoFirmado, setConsentimientoFirmado] = useState<Maybe<string>>(null);
  const [fechaConsentimiento, setFechaConsentimiento] = useState<Maybe<string>>(null);

  const [examenesOk, setExamenesOk] = useState<boolean>(false);
  const [motivosExamen, setMotivosExamen] = useState<string[]>([]);

  const [contactada, setContactada] = useState<Maybe<string>>(null);
  const [vistaEspecialista, setVistaEspecialista] = useState<Maybe<string>>(null);
  const [hospitalBase, setHospitalBase] = useState<Maybe<string>>(null);
  const [especialidad, setEspecialidad] = useState<Maybe<string>>(null);
  const [fechaAtencion, setFechaAtencion] = useState<Maybe<string>>(null);

  const [esGES, setEsGES] = useState<Maybe<string>>(null);

  useEffect(() => {
    setIndicadoCirugia(sessionStorage.getItem('indicadoCirugia'));
    setConsentimientoFirmado(sessionStorage.getItem('consentimientoFirmado'));
    setFechaConsentimiento(sessionStorage.getItem('fechaConsentimiento'));

    setExamenesOk(sessionStorage.getItem('examenesOk') === 'true');
    try {
      const m = JSON.parse(sessionStorage.getItem('motivosExamen') || '[]');
      setMotivosExamen(Array.isArray(m) ? m : []);
    } catch {
      setMotivosExamen([]);
    }

    setContactada(sessionStorage.getItem('hospital_contactada'));
    setVistaEspecialista(sessionStorage.getItem('vista_especialista'));
    setHospitalBase(sessionStorage.getItem('hospital_base'));
    setEspecialidad(sessionStorage.getItem('especialidad'));
    setFechaAtencion(sessionStorage.getItem('fecha_atencion_especialista'));

    setEsGES(sessionStorage.getItem('esGES')); // "true" | "false" | null
  }, []);

  // Elegibilidad para "lista activa"
  const listaActiva = useMemo(() => {
    return (
      indicadoCirugia === 'si' &&
      consentimientoFirmado === 'si' &&
      examenesOk === true
    );
  }, [indicadoCirugia, consentimientoFirmado, examenesOk]);

  const rama = esGES === 'true' ? 'GES' : 'No GES';

  const faltantes = useMemo(() => {
    const out: string[] = [];
    if (indicadoCirugia !== 'si') out.push('Sin indicación quirúrgica');
    if (consentimientoFirmado !== 'si') out.push('Consentimiento informado no firmado');
    if (!examenesOk) out.push(...motivosExamen);
    return out;
  }, [indicadoCirugia, consentimientoFirmado, examenesOk, motivosExamen]);

  const fechaIngreso = listaActiva ? (fechaConsentimiento ?? '—') : '—';

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Paso 7 — Lista de espera</h1>
        <p className="text-sm text-gray-600">
          Resultado según tus datos. La fecha de ingreso a lista corresponde al <b>día de firma del consentimiento</b>.
        </p>
      </header>

      {/* Tarjeta 1: Estado de Lista */}
      <section className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Estado de Lista ({rama})</h2>
          <span
            className={`text-xs px-2 py-1 rounded border ${
              listaActiva
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-yellow-50 border-yellow-200 text-yellow-700'
            }`}
          >
            {listaActiva ? 'Lista de espera activa' : 'Pendiente de ingreso'}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="rounded bg-gray-50 p-3">
            <p><b>Hospital de base:</b> {hospitalBase || '—'}</p>
            <p><b>Especialidad:</b> {especialidad || '—'}</p>
            <p><b>Atención por especialista:</b> {vistaEspecialista === 'si' ? 'Sí' : vistaEspecialista === 'no' ? 'No' : '—'}</p>
            <p><b>Fecha de atención:</b> {fechaAtencion || '—'}</p>
          </div>
          <div className="rounded bg-gray-50 p-3">
            <p><b>Indicación quirúrgica:</b> {indicadoCirugia === 'si' ? 'Sí' : 'No'}</p>
            <p><b>Consentimiento firmado:</b> {consentimientoFirmado === 'si' ? 'Sí' : 'No'}</p>
            <p><b>Exámenes vigentes:</b> {examenesOk ? 'Sí' : 'Con pendientes'}</p>
            <p><b>Fecha de ingreso a lista:</b> {fechaIngreso}</p>
          </div>
        </div>

        {!listaActiva && faltantes.length > 0 && (
          <div className="rounded bg-red-50 border border-red-200 p-3 text-sm">
            <p className="font-medium text-red-800">Faltan requisitos antes de ingresar a lista:</p>
            <ul className="list-disc pl-5 text-red-800">
              {faltantes.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
        )}
      </section>

      {/* Tarjeta 2: Orientación final */}
      <section className="rounded-lg border p-4 space-y-3 text-sm">
        <h2 className="text-lg font-semibold">Orientación</h2>
        {listaActiva ? (
          <>
            <p>
              Estás <b>inscrita/o en lista de espera quirúrgica</b>. La <b>fecha de ingreso</b> es
              <b> {fechaIngreso}</b>. La <b>fecha de cirugía</b> debes consultarla directamente con tu
              <b> hospital de base</b>.
            </p>
            <ul className="list-disc pl-5">
              <li>Mantén <b>teléfono</b> y <b>correo electrónico</b> actualizados.</li>
              <li>Contacta a tu hospital por sus <b>canales oficiales</b> (teléfono, correo, ventanilla o plataforma).</li>
              <li>Si es posible, acércate al <b>área prequirúrgica</b> para actualizar datos y resolver dudas.</li>
            </ul>
          </>
        ) : (
          <>
            <p>
              Aún <b>no puedes ingresar</b> a lista. Revisa y completa lo pendiente y luego vuelve a esta pantalla.
            </p>
            <ul className="list-disc pl-5">
              <li>Si falta <b>consentimiento</b>, firma en tu hospital de base.</li>
              <li>Si faltan <b>exámenes</b> o están <b>vencidos</b>, realiza los requeridos (recuerda que
                <b> Grupo/Rh</b> debe ser tomado en el <b>hospital de base</b>).
              </li>
              <li>Si no te ha <b>contactado</b> el hospital o no te ha visto el <b>especialista</b>, comunícate por sus
                <b> canales oficiales</b> y mantén tus <b>datos actualizados</b>.
              </li>
            </ul>
          </>
        )}
      </section>

      {/* Acciones */}
      <footer className="flex items-center justify-between pt-4 border-t">
        <button
          className="text-sm underline"
          onClick={() => router.push('/examenes-preop')}
        >
          ← Volver a Paso 6
        </button>

        <div className="flex gap-2">
          <button
            className="px-4 py-2 rounded border"
            onClick={() => router.push('/hospital')}
          >
            Editar datos de hospital
          </button>
          <button
            className="px-4 py-2 rounded bg-black text-white"
            onClick={() => router.push('/identificacion')}
            title="Reiniciar flujo"
          >
            Empezar de nuevo
          </button>
        </div>
      </footer>
    </main>
  );
}
