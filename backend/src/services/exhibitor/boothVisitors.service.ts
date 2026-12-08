import { query } from '../../config/db';

async function assertConfirmedBoothOwner(userId: string, vendorId: string) {
  const ownerRes = await query('SELECT id, status FROM event_vendors WHERE id = $1 AND user_id = $2', [
    vendorId,
    userId,
  ]);
  if (ownerRes.rows.length === 0) {
    const err: any = new Error('Booth not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }
  if (ownerRes.rows[0].status !== 'confirmed') {
    const err: any = new Error('Lead capture features are only available for confirmed booth bookings.');
    err.statusCode = 403;
    throw err;
  }
}

export async function getBoothVisitors(userId: string, vendorId: string): Promise<any[]> {
  await assertConfirmedBoothOwner(userId, vendorId);

  const res = await query(
    `SELECT id, vendor_id, visitor_name, visitor_email, visitor_phone, notes, created_at
     FROM exhibitor_booth_visitors
     WHERE vendor_id = $1
     ORDER BY created_at DESC`,
    [vendorId]
  );

  return res.rows.map((row) => ({
    id: row.id,
    vendorId: row.vendor_id,
    visitorName: row.visitor_name,
    visitorEmail: row.visitor_email,
    visitorPhone: row.visitor_phone,
    notes: row.notes,
    createdAt: row.created_at,
  }));
}

export async function addBoothVisitor(
  userId: string,
  vendorId: string,
  data: { visitorName: string; visitorEmail?: string | null; visitorPhone?: string | null; notes?: string | null }
): Promise<any> {
  await assertConfirmedBoothOwner(userId, vendorId);

  const res = await query(
    `INSERT INTO exhibitor_booth_visitors (
      vendor_id, visitor_name, visitor_email, visitor_phone, notes, created_at
     ) VALUES ($1, $2, $3, $4, $5, NOW())
     RETURNING *`,
    [
      vendorId,
      data.visitorName.trim(),
      data.visitorEmail?.trim() || null,
      data.visitorPhone?.trim() || null,
      data.notes?.trim() || null,
    ]
  );

  const row = res.rows[0];
  return {
    id: row.id,
    vendorId: row.vendor_id,
    visitorName: row.visitor_name,
    visitorEmail: row.visitor_email,
    visitorPhone: row.visitor_phone,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export async function deleteBoothVisitor(userId: string, vendorId: string, visitorId: string): Promise<void> {
  await assertConfirmedBoothOwner(userId, vendorId);

  const res = await query(
    'DELETE FROM exhibitor_booth_visitors WHERE id = $1 AND vendor_id = $2 RETURNING id',
    [visitorId, vendorId]
  );
  if (res.rows.length === 0) {
    const err: any = new Error('Visitor record not found.');
    err.statusCode = 404;
    throw err;
  }
}
