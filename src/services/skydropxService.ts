import colombiaLocationsData from '../data/colombiaLocations.json';

export interface CityLocation {
  name: string;
  dane: string;
}

export const COLOMBIA_LOCATIONS: Record<string, CityLocation[]> = colombiaLocationsData;
export const DEPARTMENTS_LIST: string[] = Object.keys(COLOMBIA_LOCATIONS).sort();

// Credenciales de Producción Skydropx Colombia
const SKYDROPX_CLIENT_ID = 'nD1DmD8_LD-DCP0N6JKopMWP7YbdYZQmsgDzL6gBlIc';
const SKYDROPX_CLIENT_SECRET = 'Haf8FvZ_Bb4_w2NgwvJ0zbqrS6gxJrbZ0BaaPrJGHCY';
const SKYDROPX_API_BASE = 'https://api.skydropx.com.co/api';

export interface CreateShipmentParams {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  customerCity: string;
  customerDepartment?: string;
  customerDaneCode?: string;
  productName: string;
  declaredValue: number;
  quantity: number;
  isCOD: boolean;
  notes?: string;
}

export interface SkydropxResponse {
  success: boolean;
  shipmentId?: string;
  message: string;
  raw?: unknown;
}

/**
 * Obtiene un Access Token OAuth2 desde Skydropx usando Client Credentials
 */
async function getSkydropxAccessToken(): Promise<string | null> {
  try {
    const res = await fetch(`${SKYDROPX_API_BASE}/v1/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'client_credentials',
        client_id: SKYDROPX_CLIENT_ID,
        client_secret: SKYDROPX_CLIENT_SECRET,
      }),
    });

    if (!res.ok) {
      console.warn('Skydropx OAuth token response not OK:', res.status);
      return null;
    }

    const data = await res.json();
    return data?.access_token || null;
  } catch (err) {
    console.warn('Error obteniendo token OAuth de Skydropx:', err);
    return null;
  }
}

/**
 * Crea un envío (shipment) en Skydropx Colombia con los datos reales del pedido.
 */
export const createSendingGuide = async (
  params: CreateShipmentParams
): Promise<SkydropxResponse> => {
  try {
    const cleanPhone = params.customerPhone.replace(/\D/g, '').slice(-10) || '3209141873';
    const destCity = (params.customerCity || 'BOGOTÁ D.C.').trim();
    const destDept = (params.customerDepartment || 'BOGOTÁ D.C.').trim();

    const token = await getSkydropxAccessToken();
    const authHeader = token
      ? `Bearer ${token}`
      : `Token token=${SKYDROPX_CLIENT_ID}`;

    const payload = {
      address_from: {
        province: 'BOGOTÁ D.C.',
        city: 'BOGOTÁ D.C.',
        name: 'TopOne Nutrition',
        zip: '110111',
        country: 'CO',
        address1: 'Calle 100 # 15 - 20',
        company: 'TopOneNutrition',
        phone: '3209141873',
        email: 'despachos@toponenutrition.com',
      },
      address_to: {
        province: destDept,
        city: destCity,
        name: params.customerName,
        zip: params.customerDaneCode || '11001000',
        country: 'CO',
        address1: params.customerAddress,
        phone: cleanPhone,
        email: params.customerEmail || 'cliente@toponenutrition.com',
        reference: params.notes || `Orden ${params.orderId}`,
      },
      parcels: [
        {
          weight: Math.max(1, params.quantity),
          distance_unit: 'CM',
          mass_unit: 'KG',
          height: 20,
          width: 20,
          length: 20,
          description: `Orden ${params.orderId} - ${params.productName}`,
          declared_value: params.declaredValue,
        },
      ],
      consignment_note_class_code: '53131600',
      consignment_note_packaging_code: '1H1',
      reference: params.orderId,
      cash_on_delivery: params.isCOD ? params.declaredValue : 0,
    };

    const response = await fetch(`${SKYDROPX_API_BASE}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      const shipmentId = data?.data?.id || data?.id || params.orderId;
      return {
        success: true,
        shipmentId: String(shipmentId),
        message: 'Envío registrado en Skydropx Colombia exitosamente',
        raw: data,
      };
    }

    return {
      success: false,
      message: data?.message || data?.error || `Error Skydropx (${response.status})`,
      raw: data,
    };
  } catch (error) {
    console.error('Error conectando con Skydropx:', error);
    return {
      success: false,
      message: 'No se pudo conectar con Skydropx desde el navegador',
    };
  }
};
