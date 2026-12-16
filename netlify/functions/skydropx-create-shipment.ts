const SKYDROPX_CLIENT_ID = 'nD1DmD8_LD-DCP0N6JKopMWP7YbdYZQmsgDzL6gBlIc';
const SKYDROPX_CLIENT_SECRET = 'Haf8FvZ_Bb4_w2NgwvJ0zbqrS6gxJrbZ0BaaPrJGHCY';
const SKYDROPX_API_BASE = 'https://pro.skydropx.com.co/api/v1';

async function getSkydropxAccessToken(): Promise<string | null> {
  try {
    const res = await fetch(`${SKYDROPX_API_BASE}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'client_credentials',
        client_id: SKYDROPX_CLIENT_ID,
        client_secret: SKYDROPX_CLIENT_SECRET,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.access_token || null;
  } catch {
    return null;
  }
}

export const handler = async (event: { httpMethod: string; body: string | null }) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const rawPayload = event.body ? JSON.parse(event.body) : {};
    const token = await getSkydropxAccessToken();
    const authHeader = token ? `Bearer ${token}` : `Token token=${SKYDROPX_CLIENT_ID}`;

    const addressFrom = rawPayload.address_from || {};
    const addressTo = rawPayload.address_to || {};
    const rawParcels = Array.isArray(rawPayload.parcels) ? rawPayload.parcels : [];
    const declaredVal = Number(rawParcels[0]?.declared_value || rawPayload.declared_value || 69000);

    const parcels = rawParcels.map((p: Record<string, unknown>) => ({
      weight: Number(p.weight || 1),
      distance_unit: 'CM',
      mass_unit: 'KG',
      height: Number(p.height || 20),
      width: Number(p.width || 20),
      length: Number(p.length || 20),
      package_type: '4G',
      package_content: String(p.description || 'Suplementos deportivos TopOne'),
      declared_value: Number(p.declared_value || declaredVal),
    }));

    // 1. Cotizar para obtener rate_id automáticamente
    let rateId: string | undefined;
    try {
      const quoteRes = await fetch(`${SKYDROPX_API_BASE}/quotations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify({
          quotation: {
            address_from: {
              country_code: 'CO',
              postal_code: addressFrom.zip || '110111',
              area_level1: addressFrom.province || 'BOGOTÁ D.C.',
              area_level2: addressFrom.city || 'BOGOTÁ D.C.',
            },
            address_to: {
              country_code: 'CO',
              postal_code: addressTo.zip || '11001000',
              area_level1: addressTo.province || 'BOGOTÁ D.C.',
              area_level2: addressTo.city || 'BOGOTÁ D.C.',
            },
            parcels,
          },
        }),
      });
      if (quoteRes.ok) {
        const quoteData = await quoteRes.json();
        const rates = quoteData?.rates || quoteData?.data?.rates || [];
        const validRates = Array.isArray(rates) ? rates.filter((r: { id?: string; amount?: number }) => r?.id) : [];
        validRates.sort((a: { amount?: number }, b: { amount?: number }) => Number(a.amount || 0) - Number(b.amount || 0));
        rateId = validRates[0]?.id;
      }
    } catch (qErr) {
      console.warn('Error cotizando en Skydropx:', qErr);
    }

    // 2. Crear el envío en Skydropx con el formato { shipment: { ... } }
    const shipmentPayload = {
      shipment: {
        address_from: {
          ...addressFrom,
          country_code: 'CO',
          postal_code: addressFrom.zip || '110111',
          area_level1: addressFrom.province || 'BOGOTÁ D.C.',
          area_level2: addressFrom.city || 'BOGOTÁ D.C.',
          street1: addressFrom.address1 || 'Calle 100 # 15 - 20',
        },
        address_to: {
          ...addressTo,
          country_code: 'CO',
          postal_code: addressTo.zip || '11001000',
          area_level1: addressTo.province || 'BOGOTÁ D.C.',
          area_level2: addressTo.city || 'BOGOTÁ D.C.',
          street1: addressTo.address1 || 'Dirección cliente',
        },
        parcels,
        declared_value: declaredVal,
        ...(rateId ? { rate_id: rateId } : {}),
        reference: rawPayload.reference,
      },
    };

    const response = await fetch(`${SKYDROPX_API_BASE}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(shipmentPayload),
    });

    const data = await response.json().catch(() => ({}));

    return {
      statusCode: response.status,
      body: JSON.stringify({
        success: response.ok,
        shipmentId: data?.data?.id || data?.id || rawPayload?.reference,
        data,
      }),
    };
  } catch (err) {
    console.error('Error en skydropx-create-shipment:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: 'Error conectando con Skydropx' }),
    };
  }
};
