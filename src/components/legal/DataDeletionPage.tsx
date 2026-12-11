import React, { useState } from 'react';
import { Trash2, ArrowLeft, CheckCircle2, Phone, ShieldAlert } from 'lucide-react';

interface DataDeletionPageProps {
  onBackToStore: () => void;
}

export const DataDeletionPage: React.FC<DataDeletionPageProps> = ({ onBackToStore }) => {
  const [identifier, setIdentifier] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
            <Trash2 className="w-4 h-4" />
            Eliminación de Datos
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Eliminación de Datos del Usuario
          </h1>
          <p className="text-xs text-slate-500">
            <strong>TopOneNutrition</strong> · Cumplimiento de privacidad para usuarios de la plataforma y Meta Ads
          </p>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            Si has realizado un pedido o registrado tus datos en <strong>www.toponenutrition.com</strong> y deseas
            solicitar la eliminación permanente de tu información personal de nuestra plataforma, puedes hacerlo en
            cualquier momento siguiendo cualquiera de estas dos opciones:
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-700" />
              ¿Qué datos se eliminan?
            </h2>
            <ul className="list-disc pl-5 text-xs space-y-1 text-slate-600">
              <li>Nombre completo, teléfono, correo electrónico y dirección de entrega asociados a tus registros.</li>
              <li>Historial de contacto y preferencias almacenadas en nuestra base de datos comercial.</li>
              <li>El proceso de eliminación se completa en un plazo máximo de 5 días hábiles.</li>
            </ul>
          </div>
        </div>

        {submitted ? (
          <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Solicitud de eliminación registrada</span>
            </div>
            <p className="text-xs text-emerald-800">
              Hemos registrado tu solicitud para <strong>{identifier}</strong>. Si deseas confirmación inmediata, también
              puedes escribirnos por WhatsApp al <strong>+57 320 914 1873</strong> indicando tu número o correo.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-200 pt-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Correo electrónico o número de teléfono registrado *
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Ej: usuario@correo.com o 3201234567"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Motivo o detalles adicionales (opcional)
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Indica si deseas eliminar un pedido o registro específico..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Solicitar Eliminación de Datos
            </button>
          </form>
        )}

        <div className="border-t border-slate-200 pt-4 flex items-center gap-2 text-xs text-slate-600">
          <Phone className="w-4 h-4 text-emerald-600" />
          <span>Atención directa por WhatsApp: <strong>+57 320 914 1873</strong></span>
        </div>
      </div>
    </div>
  );
};
