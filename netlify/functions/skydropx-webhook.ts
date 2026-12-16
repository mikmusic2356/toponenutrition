import { createClient } from '@libsql/client/web';

const mapSkydropxStatus = (rawStatus: string): 'en_preparacion' | 'enviado' | 'entregado' | 'cancelado' | null => {
  const s = (rawStatus || '').toLowerCase().trim();
  if (!s) return null;

  if (['delivered', 'delivered_to_branch', 'entregado', 'completed'].includes(s)) {
    return 'entregado';
  }
  if (['cancelled', 'canceled', 'returned', 'in_return', 'exception', 'rejected', 'error', 'devuelto', 'cancelado', 'rechazado'].includes(s)) {
    return 'cancelado';
  }
  if (['in_transit', 'picked_up', 'last_mile', 'out_for_delivery', 'delivery_attempt', 'shipped', 'en_transito', 'recogido', 'on_the_way'].includes(s)) {
    return 'enviado';
  }
  if (['pending', 'created', 'label_created', 'en_preparacion'].includes(s)) {
    return 'en_preparacion';
  }
  return null;
};

export const handler = async (event: { httpMethod: string; body: string | null }) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const payload = event.body ? JSON.parse(event.body) : {};
    const attrs = payload?.data?.attributes || payload?.attributes || payload;

    const rawStatus = attrs?.status || payload?.status || '';
    const orderId =
      attrs?.reference ||
      payload?.reference ||
      attrs?.order_id ||
      payload?.order_id ||
      '';

    const mappedStatus = mapSkydropxStatus(rawStatus);

    if (!orderId || !mappedStatus) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          received: true,
          updated: false,
          reason: 'No matching orderId or status',
          rawStatus,
          orderId,
        }),
      };
    }

    const dbUrl = process.env.TURSO_DATABASE_URL || process.env.VITE_TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN || process.env.VITE_TURSO_AUTH_TOKEN;

    if (!dbUrl || !authToken) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Missing Turso DB environment variables' }),
      };
    }

    const turso = createClient({ url: dbUrl, authToken });

    const res = await turso.execute({
      sql: 'SELECT data_json FROM orders WHERE id = ?',
      args: [String(orderId)],
    });

    if (res.rows && res.rows.length > 0) {
      const order = JSON.parse(res.rows[0].data_json as string);
      order.status = mappedStatus;
      await turso.execute({
        sql: 'UPDATE orders SET status = ?, data_json = ? WHERE id = ?',
        args: [mappedStatus, JSON.stringify(order), String(orderId)],
      });
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        received: true,
        updated: true,
        orderId,
        status: mappedStatus,
      }),
    };
  } catch (err) {
    console.error('Error en skydropx-webhook:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};
