import React from 'react';
import { FileText, ArrowLeft, ShieldCheck, Phone, Mail } from 'lucide-react';

interface TermsOfServicePageProps {
  onBackToStore: () => void;
}

export const TermsOfServicePage: React.FC<TermsOfServicePageProps> = ({ onBackToStore }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
            <FileText className="w-4 h-4" />
            Términos y Condiciones
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Condiciones del Servicio
          </h1>
          <p className="text-xs text-slate-500">
            Última actualización: 10 de diciembre de 2026 · <strong>TopOneNutrition</strong> (www.toponenutrition.com)
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Aceptación de los Términos</h2>
            <p>
              Al acceder, navegar y realizar compras en <strong>www.toponenutrition.com</strong>, aceptas cumplir con las
              presentes Condiciones del Servicio y con nuestra Política de Privacidad.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Productos y Precios</h2>
            <p>
              Todos los precios publicados están expresados en Pesos Colombianos (COP) e incluyen la información
              correspondiente a presentaciones, sabores disponibles y costos de envío aplicables antes de confirmar la compra.
              Nos reservamos el derecho de actualizar precios, promociones y disponibilidad de inventario sin previo aviso.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Pagos y Envíos</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Aceptamos pagos en línea a través de pasarelas certificadas (ePayco) y pago contraentrega según cobertura.</li>
              <li>Los despachos se realizan a nivel nacional en Colombia mediante plataformas logísticas aliadas (MiPaquete).</li>
              <li>Los tiempos estimados de entrega son de 24 a 72 horas hábiles dependiendo de la ciudad de destino.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Garantía y Devoluciones</h2>
            <p className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                Ofrecemos garantía de satisfacción y respaldo por defectos de fábrica o novedades en el transporte, siempre
                que el producto conserve su sello de seguridad original o se reporte dentro de los primeros días posteriores
                a la entrega.
              </span>
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">5. Uso Responsable de Suplementos</h2>
            <p>
              Nuestros productos son suplementos dietarios y deportivos. No sustituyen una alimentación equilibrada ni
              constituyen tratamiento médico. Consulta con un profesional de la salud si tienes condiciones médicas previas.
            </p>
          </section>

          <section className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h2 className="text-base font-bold text-slate-900">6. Contacto y Soporte</h2>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-slate-800">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                WhatsApp: +57 320 914 1873
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-600" />
                Sitio web: www.toponenutrition.com
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
