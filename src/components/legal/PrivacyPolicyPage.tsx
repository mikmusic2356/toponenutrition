import React from 'react';
import { ShieldCheck, ArrowLeft, Lock, Mail, Phone } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onBackToStore: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onBackToStore }) => {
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

          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            Protección de Datos · Ley 1581 de 2012
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Política de Privacidad y Tratamiento de Datos Personales
          </h1>
          <p className="text-xs text-slate-500">
            Última actualización: 10 de diciembre de 2026 · <strong>TopOneNutrition</strong> (www.toponenutrition.com)
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Responsable del Tratamiento</h2>
            <p>
              <strong>TopOneNutrition</strong> es responsable del tratamiento de los datos personales recolectados a través
              de nuestro sitio web <strong>www.toponenutrition.com</strong>, canales de atención por WhatsApp y formularios
              de pedido, en cumplimiento de la Ley Estatutaria 1581 de 2012 y el Decreto 1377 de 2013 de la República de Colombia.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Datos que Recopilamos</h2>
            <p>Al realizar una compra o solicitar información, podemos recopilar los siguientes datos:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Nombre completo.</li>
              <li>Número de teléfono / WhatsApp.</li>
              <li>Correo electrónico.</li>
              <li>Dirección de entrega, departamento, ciudad y código DANE.</li>
              <li>Información técnica de navegación mediante cookies y herramientas de análisis.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Finalidad del Tratamiento</h2>
            <p>Utilizamos tus datos exclusivamente para:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Procesar, facturar y despachar tus pedidos a través de plataformas logísticas aliadas (como MiPaquete y transportadoras autorizadas).</li>
              <li>Procesar pagos seguros mediante pasarelas certificadas (ePayco) o modalidad contraentrega.</li>
              <li>Enviar confirmaciones de pedido, guías de rastreo y brindar soporte postventa por WhatsApp o correo electrónico.</li>
              <li>Mejorar la experiencia de usuario y medir el rendimiento de nuestras campañas publicitarias.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Cookies, Meta Pixel y Microsoft Clarity</h2>
            <p>
              Este sitio utiliza cookies y tecnologías de medición como <strong>Meta Pixel (Facebook)</strong> y{' '}
              <strong>Microsoft Clarity</strong> para analizar el tráfico, comprender cómo interactúan los visitantes con
              nuestras páginas y optimizar nuestras campañas informativas y comerciales. Puedes configurar o desactivar las
              cookies en cualquier momento desde la configuración de tu navegador.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">5. Seguridad de la Información</h2>
            <p className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                Toda la transmisión de información se realiza bajo cifrado SSL/TLS. TopOneNutrition no almacena datos
                sensibles de tarjetas de crédito o débito; dichos pagos son gestionados directamente por pasarelas
                certificadas PCI-DSS.
              </span>
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">6. Derechos del Titular (ARCO)</h2>
            <p>
              Como titular de los datos personales, tienes derecho a conocer, actualizar, rectificar y solicitar la
              supresión de tu información de nuestras bases de datos, así como revocar la autorización otorgada para su
              tratamiento.
            </p>
          </section>

          <section className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h2 className="text-base font-bold text-slate-900">7. Canales de Contacto</h2>
            <p className="text-xs text-slate-600">
              Para ejercer tus derechos o resolver dudas sobre esta Política de Privacidad, contáctanos a través de:
            </p>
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
