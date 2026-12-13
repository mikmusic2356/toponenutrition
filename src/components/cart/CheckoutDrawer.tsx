import React, { useState } from 'react';
import { CartItem, CustomerOrder } from '../../types/product';
import { SupplementVisual } from '../common/SupplementVisual';
import {
  X, Trash2, Plus, Minus, ShieldCheck, Truck, Check, Smartphone,
  CreditCard, Package, ArrowRight, MessageCircle, FileText, Mail, Banknote
} from 'lucide-react';
import { formatCOP } from '../../lib/currency';
import { openEpaycoCheckout } from '../../services/epaycoService';
import { createSendingGuide, COLOMBIA_LOCATIONS, DEPARTMENTS_LIST } from '../../services/mipaqueteService';

interface CheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onCompleteOrder: (order: CustomerOrder) => void;
}

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCompleteOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'epayco' | 'cod' | 'card' | 'bizum' | 'whatsapp'>('epayco');

  // Customer form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [department, setDepartment] = useState('BOGOTÁ D.C.');
  const [city, setCity] = useState('BOGOTÁ D.C.');
  const [daneCode, setDaneCode] = useState('11001000');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [isProcessingEpayco, setIsProcessingEpayco] = useState(false);

  // Form touched states for validation messages
  const [touchedPhone, setTouchedPhone] = useState(false);
  const [touchedEmail, setTouchedEmail] = useState(false);

  // Phone validation: numbers and spaces only, between 7 and 10 digits
  const cleanPhoneDigits = phone.replace(/\D/g, '');
  const hasPhoneLetters = /[a-zA-Z]/.test(phone);
  const isPhoneInvalid = phone.trim() !== '' && (hasPhoneLetters || cleanPhoneDigits.length < 7 || cleanPhoneDigits.length > 10);
  const phoneErrorMessage = hasPhoneLetters
    ? 'El número de teléfono no debe contener letras. Ingrésalo correctamente.'
    : cleanPhoneDigits.length < 7 && phone.trim() !== ''
    ? 'Ingresa un número de celular o teléfono válido (mínimo 7 a 10 dígitos).'
    : '';

  // Email validation: must contain @ with something before and after
  const isEmailInvalid = email.trim() !== '' && !/^[^\s@]+@[^\s@]+/.test(email.trim());
  const emailErrorMessage = isEmailInvalid ? 'Ingresa un correo válido que incluya "@" (ejemplo: usuario@correo.com)' : '';

  // Available cities for currently selected department
  const availableCities = COLOMBIA_LOCATIONS[department] || [];

  const handleDepartmentChange = (newDept: string) => {
    setDepartment(newDept);
    const cities = COLOMBIA_LOCATIONS[newDept] || [];
    if (cities.length > 0) {
      setCity(cities[0].name);
      setDaneCode(cities[0].dane);
    } else {
      setCity('');
      setDaneCode('');
    }
  };

  const handleCityChange = (newCityName: string) => {
    setCity(newCityName);
    const match = availableCities.find((c) => c.name === newCityName);
    if (match) {
      setDaneCode(match.dane);
    }
  };

  if (!isOpen) return null;

  const getCartItemImage = (item: CartItem): string | undefined => {
    const isTank = item.product.slug === 'tank-stronger-mass-gainer' || item.product.id === 'prod_tank_01';
    if (isTank) {
      const idOrSize = `${item.bundle.id || ''} ${item.selectedSize || ''} ${item.bundle.name || ''}`;
      if (idOrSize.includes('2lbs') || idOrSize.includes('2 LBS')) {
        return '/images/landing/TANK-Vainilla-coco-2lbss-2025.png';
      }
      if (idOrSize.includes('3lbs') || idOrSize.includes('3 LBS')) {
        return '/images/landing/TANK-VAINILLA-3-lbs-2025.png';
      }
      if (idOrSize.includes('7lbs') || idOrSize.includes('7 LBS')) {
        return '/images/landing/tank-7libras-mas-shaker.jpg';
      }
    }

    const isCreatina = item.product.slug === 'creatina-monohidrato' || item.product.id === 'prod_creatina_01';
    if (isCreatina) {
      if (item.bundle.id === 'creatina_duo' || item.bundle.units === 2) {
        return '/images/landing/DUO Creatina DELTA PROMO.jpeg';
      }
      if (item.bundle.id === 'creatina_x3' || item.bundle.units === 3) {
        return '/images/landing/Bodegon DELTA x 3 UND SIN SABOR.jpeg';
      }
      const flv = item.selectedFlavor || '';
      if (flv.includes('Maracuyá')) return '/images/landing/creatina-unidad-maracuya.png';
      if (flv.includes('Uva')) return '/images/landing/creatina-unidad-uva.png';
      if (flv.includes('Frutos Rojos')) return '/images/landing/creatina-unidad-frutos-rojos.png';
      return '/images/landing/creatina-unidad-sin-sabor.png';
    }

    return item.product.customImageUrl;
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.bundle.price * item.quantity, 0);

  // Regla de envío:
  // - Para creatina: 1 unidad sola paga $10.000 COP de envío; combos de 2 o 3 unidades: GRATIS.
  // - Para TANK: 2 LBS sola paga $10.000 COP de envío; presentaciones de 3 LBS y 7 LBS (o 2+ ítems): GRATIS.
  const totalUnits = cartItems.reduce((acc, item) => acc + (item.bundle.units || 1) * item.quantity, 0);
  const isSingleUnitCreatina = cartItems.length === 1 && totalUnits === 1 && (cartItems[0].product.slug === 'creatina-monohidrato' || cartItems[0].product.id === 'prod_creatina_01');
  const isSingleTank2lbs = cartItems.length === 1 && cartItems[0].quantity === 1 && (cartItems[0].bundle.id === 'tank_2lbs' || cartItems[0].selectedSize?.includes('2 LBS') || cartItems[0].bundle.name?.includes('2 LBS'));
  const isFreeShipping = (!isSingleUnitCreatina && !isSingleTank2lbs) || totalUnits >= 2;
  const shippingCost = isFreeShipping ? 0 : 10000;
  const total = subtotal + shippingCost;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedPhone(true);
    setTouchedEmail(true);

    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      alert('Por favor completa tu nombre, teléfono, dirección y ciudad para el despacho.');
      return;
    }

    if (hasPhoneLetters || cleanPhoneDigits.length < 7) {
      alert('Por favor corrige tu número de teléfono antes de continuar. No debe contener letras.');
      return;
    }

    if (isEmailInvalid) {
      alert('Por favor ingresa un correo electrónico válido con el símbolo "@".');
      return;
    }

    const orderId = `TOP1-${Math.floor(100000 + Math.random() * 900000)}`;

    const destinationCityFull = `${city} (${department})`;

    const newOrder: CustomerOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'en_preparacion',
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: destinationCityFull,
        postalCode: daneCode || postalCode.trim() || 'N/A',
        notes: notes.trim() || undefined,
      },
      items: [...cartItems],
      subtotal,
      shippingCost,
      total,
      paymentMethod,
    };

    // If COD (Contraentrega) or Online, create automated shipment in MiPaquete
    createSendingGuide({
      orderId,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim() || `${phone.trim()}@toponenutrition.com`,
      customerAddress: address.trim(),
      customerCity: city.trim(),
      destinyDaneCode: daneCode,
      totalAmount: total,
      productDescription: cartItems.map((i) => `${i.product.name} (${i.bundle.name})`).join(', '),
      isCod: paymentMethod === 'cod',
    }).then((guideRes) => {
      if (guideRes.success && guideRes.trackingNumber) {
        console.log('Guía MiPaquete generada exitosamente:', guideRes.trackingNumber);
      }
    }).catch(console.error);

    // If ePayco payment selected:
    if (paymentMethod === 'epayco') {
      setIsProcessingEpayco(true);
      const productSummary = cartItems
        .map((i) => `${i.product.name} (${i.bundle.name} - ${i.selectedFlavor}) x${i.quantity}`)
        .join(', ');

      const firstProductName = cartItems[0]?.product.name || 'Suplementos TopOne Nutrition';

      const opened = await openEpaycoCheckout({
        orderId,
        name: firstProductName,
        description: productSummary,
        amount: total,
        customerName: name.trim(),
        customerEmail: email.trim() || `${phone.trim()}@toponenutrition.com`,
        customerPhone: phone.trim(),
        customerAddress: address.trim(),
        customerCity: city.trim(),
        currency: 'cop',
        onClose: () => {
          // Si el usuario cierra el modal o cancela antes de pagar
          console.log('ePayco modal cerrado');
        },
      });

      setIsProcessingEpayco(false);

      if (opened) {
        // Guardamos el pedido en estado pendiente/en preparacion
        onCompleteOrder(newOrder);
      }
      return;
    }

    // If WhatsApp payment selected, open WhatsApp directly with formatted invoice
    if (paymentMethod === 'whatsapp') {
      const summaryText = cartItems
        .map(
          (item) =>
            `• ${item.product.name} (${item.bundle.name}, ${item.selectedFlavor}, ${item.selectedSize}) x${item.quantity} = ${formatCOP(
              item.bundle.price * item.quantity
            )}`
        )
        .join('%0A');

      const message = `¡Hola TopOneNutrition! Deseo confirmar mi pedido:%0A%0A*Pedido:* ${orderId}%0A*Cliente:* ${name}%0A*Tel:* ${phone}%0A*Dirección:* ${address}, ${city} (${department})%0A${
        notes ? `*Notas de entrega:* ${notes}%0A` : ''
      }%0A*Productos:*%0A${summaryText}%0A%0A*Total:* ${formatCOP(total)}`;

      window.open(`https://wa.me/573209141873?text=${message}`, '_blank');
    }

    onCompleteOrder(newOrder);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between">
        
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-normal tracking-wide text-slate-900 font-gunplay uppercase">
              {step === 'cart' ? 'Tu Pedido TopOne' : 'Completar Datos de Envío'}
            </h3>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
              {cartItems.reduce((acc, i) => acc + i.quantity, 0)} {cartItems.length === 1 ? 'ítem' : 'ítems'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter / Info */}
        <div className="bg-slate-50 px-5 py-2.5 border-b border-slate-200 text-xs">
          {shippingCost === 0 ? (
            <div className="flex items-center gap-1.5 text-red-600 font-black">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              <span>¡Felicidades! Tienes ENVÍO 100% GRATIS a toda Colombia</span>
            </div>
          ) : (
            <div className="flex items-center justify-between text-slate-700 font-medium">
              <span className="text-[11px]">Envío: <strong>$10.000 COP</strong> (1 unidad)</span>
              <span className="text-[11px] font-black text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                ¡Lleva 2 o más y obtén Envío GRATIS!
              </span>
            </div>
          )}
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-700">Tu carrito está vacío</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Selecciona tu suplemento favorito y elige el pack de ahorro para comenzar tu pedido.
              </p>
              <button
                onClick={onClose}
                className="mt-4 py-2 px-4 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Volver a la tienda
              </button>
            </div>
          ) : step === 'cart' ? (
            /* CART ITEM LIST WITH PRODUCT IMAGES */
            <div className="space-y-3.5">
              {cartItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center gap-3.5 relative shadow-xs"
                >
                  {/* PRODUCT IMAGE IN CART */}
                  <div className="w-16 h-20 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-xs relative">
                    {getCartItemImage(item) ? (
                      <img
                        src={getCartItemImage(item)}
                        alt={`${item.product.name} - ${item.bundle.name}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center scale-[0.6] origin-center">
                        <SupplementVisual product={item.product} size="sm" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div className="truncate pr-1">
                        <h4 className="text-xs font-normal text-slate-900 font-gunplay uppercase tracking-wide truncate">
                          {item.product.name}
                        </h4>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          <span className="font-semibold text-slate-700">{item.bundle.name}</span> · {item.selectedSize}
                        </div>
                        <div className="text-[11px] text-[#4c6976] font-medium mt-0.5 bg-slate-100/80 px-2 py-0.5 rounded inline-block">
                          🎯 {item.selectedFlavor}
                        </div>
                        {item.bundle.freeGift && (
                          <div className="text-[10px] text-emerald-700 font-medium mt-0.5 truncate">
                            🎁 Regalo: {item.bundle.freeGift}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => onRemoveItem(idx)}
                        className="text-slate-400 hover:text-red-600 p-1 shrink-0 transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-slate-300 rounded bg-white">
                        <button
                          onClick={() => onUpdateQuantity(idx, item.quantity - 1)}
                          className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                          className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line Price */}
                      <div className="text-right">
                        <div className="text-sm font-mono font-black text-slate-900 tabular-nums">
                          {formatCOP(item.bundle.price * item.quantity)}
                        </div>
                        {item.bundle.originalPrice && (
                          <div className="text-[10px] text-slate-400 line-through font-mono tabular-nums">
                            {formatCOP(item.bundle.originalPrice * item.quantity)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* CHECKOUT SHIPPING & PAYMENT FORM */
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              
              {/* Mini Item summary preview in checkout */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2 overflow-hidden">
                    {cartItems.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-white border-2 border-white overflow-hidden shadow-xs flex items-center justify-center">
                        {item.product.customImageUrl && item.product.customImageUrl.trim() !== '' ? (
                          <img src={item.product.customImageUrl} alt="" className="w-full h-full object-contain" />
                        ) : (
                          <div className="scale-[0.4] origin-center">
                            <SupplementVisual product={item.product} size="sm" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-slate-700">
                    {cartItems.reduce((acc, i) => acc + i.quantity, 0)} productos en tu pedido
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="text-xs text-[#659208] hover:underline font-bold"
                >
                  Ver ítems
                </button>
              </div>

              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                1. Datos de Entrega a Domicilio
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Roberto Gómez"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7cb20b]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teléfono Móvil (Avisos de reparto) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onBlur={() => setTouchedPhone(true)}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (!touchedPhone) setTouchedPhone(true);
                    }}
                    placeholder="Ej. 312 345 6789"
                    className={`w-full text-xs p-2.5 rounded-lg border transition-colors focus:outline-none focus:ring-2 ${
                      touchedPhone && isPhoneInvalid
                        ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-400'
                        : 'border-slate-300 focus:ring-[#7cb20b]'
                    }`}
                  />
                  {touchedPhone && isPhoneInvalid && (
                    <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
                      <span>⚠</span> {phoneErrorMessage}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo Electrónico (Para tu factura ePayco)
                  </label>
                  <input
                    type="text"
                    value={email}
                    onBlur={() => setTouchedEmail(true)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (!touchedEmail) setTouchedEmail(true);
                    }}
                    placeholder="tucorreo@ejemplo.com"
                    className={`w-full text-xs p-2.5 rounded-lg border transition-colors focus:outline-none focus:ring-2 ${
                      touchedEmail && isEmailInvalid
                        ? 'border-red-500 bg-red-50/40 text-red-900 focus:ring-red-400'
                        : 'border-slate-300 focus:ring-[#7cb20b]'
                    }`}
                  />
                  {touchedEmail && isEmailInvalid && (
                    <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
                      <span>⚠</span> {emailErrorMessage}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dirección de Envío Completa *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Calle, número, conjunto, apto o casa"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7cb20b]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Departamento *
                  </label>
                  <select
                    required
                    value={department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#7cb20b] font-medium text-slate-800"
                  >
                    {DEPARTMENTS_LIST.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ciudad / Municipio *
                  </label>
                  <select
                    required
                    value={city}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#7cb20b] font-medium text-slate-800"
                  >
                    {availableCities.map((c) => (
                      <option key={`${c.dane}_${c.name}`} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notas para el repartidor (Opcional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Dejar en portería o llamar al timbre 2B"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7cb20b]"
                />
              </div>

              <div className="pt-2">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  2. Método de Pago Seguro
                </div>

                <div className="space-y-2">
                  {/* Option 1: ePayco (Recomendado) */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                      paymentMethod === 'epayco'
                        ? 'border-[#7cb20b] bg-[#7cb20b]/5 font-semibold ring-1 ring-[#7cb20b]/40'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'epayco'}
                        onChange={() => setPaymentMethod('epayco')}
                        className="text-[#7cb20b] focus:ring-[#7cb20b]"
                      />
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      <div>
                        <span>ePayco (Tarjetas, PSE, Nequi, Daviplata, Bancolombia)</span>
                        <div className="text-[10px] text-slate-500 font-normal">Pasarela de pagos en línea 100% segura</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      En línea
                    </span>
                  </label>

                  {/* Option 2: Contraentrega (Pago al Recibir) */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#7cb20b] bg-[#7cb20b]/5 font-semibold ring-1 ring-[#7cb20b]/40'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="text-[#7cb20b] focus:ring-[#7cb20b]"
                      />
                      <Banknote className="w-4 h-4 text-[#7cb20b]" />
                      <div>
                        <span>Pago Contra Entrega (Pagas al recibir en casa)</span>
                        <div className="text-[10px] text-slate-500 font-normal">Pagas en efectivo a la transportadora cuando llegue tu pedido</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-900 font-mono font-bold bg-[#7cb20b]/20 px-2 py-0.5 rounded border border-[#7cb20b]/40">
                      Contraentrega
                    </span>
                  </label>

                  {/* Option 3: WhatsApp Direct */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                      paymentMethod === 'whatsapp'
                        ? 'border-emerald-600 bg-emerald-50 font-semibold ring-1 ring-emerald-500/40'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'whatsapp'}
                        onChange={() => setPaymentMethod('whatsapp')}
                        className="text-emerald-600 focus:ring-emerald-600"
                      />
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <div>
                        <span>Transferencia bancaria directa / WhatsApp</span>
                        <div className="text-[10px] text-slate-500 font-normal">Coordina tu transferencia Nequi / Bancolombia con un asesor</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-800 font-mono font-bold">Chat</span>
                  </label>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer with Animated Buy Button */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal productos:</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {formatCOP(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Gastos de envío:</span>
                <span className="font-mono tabular-nums">
                  {shippingCost === 0 ? (
                    <strong className="text-emerald-700">GRATIS</strong>
                  ) : (
                    formatCOP(shippingCost)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                <span>Total a Pagar:</span>
                <span className="font-mono text-base font-black text-slate-950 tabular-nums">
                  {formatCOP(total)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="btn-buy-animated w-full py-3.5 rounded-lg bg-[#7cb20b] hover:bg-[#6fa00a] text-slate-950 font-black text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Tramitar Pedido</span>
                <span className="font-mono tabular-nums">({formatCOP(total)})</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="py-3 px-4 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Volver
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isProcessingEpayco}
                  className="btn-buy-animated flex-1 py-3.5 rounded-lg bg-[#7cb20b] hover:bg-[#6fa00a] text-slate-950 font-black text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
                >
                  {isProcessingEpayco ? (
                    <span>Abriendo ePayco...</span>
                  ) : paymentMethod === 'epayco' ? (
                    <>
                      <span>Pagar con ePayco</span>
                      <span className="font-mono tabular-nums">({formatCOP(total)})</span>
                    </>
                  ) : paymentMethod === 'cod' ? (
                    <>
                      <span>Confirmar Pedido Contraentrega</span>
                      <span className="font-mono tabular-nums">({formatCOP(total)})</span>
                    </>
                  ) : (
                    <>
                      <span>Confirmar Pedido por WhatsApp</span>
                      <span className="font-mono tabular-nums">({formatCOP(total)})</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Garantía 30 días · Pago protegido con cifrado SSL</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
