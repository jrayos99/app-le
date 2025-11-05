'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Paso1Afiliacion() {
  const router = useRouter();
  const [afiliacion, setAfiliacion] = useState<string | null>(null);

  const handleSeleccion = (tipo: 'FONASA' | 'ISAPRE') => {
    setAfiliacion(tipo);
    if (tipo === 'FONASA') {
      router.push('/aps');
    }
  };

  return (
    <main className="mx-auto max-w-md p-6 space-y-6 text-center">
      <h1 className="text-2xl font-semibold">Afiliación al sistema de salud</h1>
      <p className="text-gray-600">
        Selecciona tu tipo de afiliación para continuar.
      </p>

      <div className="flex flex-col gap-4 mt-6">
        <button
          onClick={() => handleSeleccion('FONASA')}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg"
        >
          Estoy en FONASA
        </button>

        <button
          onClick={() => handleSeleccion('ISAPRE')}
          className="w-full bg-gray-300 hover:bg-gray-400 text-black py-3 rounded-lg"
        >
          Estoy en ISAPRE
        </button>
      </div>

      {afiliacion === 'ISAPRE' && (
        <div className="mt-8 border-t pt-4 text-sm text-red-600">
          <p>
            Esta aplicación está orientada a usuarios del sistema público (FONASA).  
            Si perteneces a una ISAPRE, debes gestionar tu atención directamente con tu prestador o aseguradora.
          </p>
        </div>
      )}
    </main>
  );
}
