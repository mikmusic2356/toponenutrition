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
    const payload = event.body ? JSON.parse(event.body) : {};
    const token = await getSkydropxAccessToken();
    const authHeader = token ? `Bearer ${token}` : `Token token=${SKYDROPX_CLIENT_ID}`;

    const response = await fetch(`${SKYDROPX_API_BASE}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    return {
      statusCode: response.status,
      body: JSON.stringify({
        success: response.ok,
        shipmentId: data?.data?.id || data?.id || payload?.reference,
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
