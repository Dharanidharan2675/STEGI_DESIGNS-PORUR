import { getDb } from './_lib/db.mjs';

function formatSettings(row) {
  return {
    id: row.id,
    companyName: row.company_name,
    phone: row.phone,
    phoneDial: row.phone_dial,
    whatsapp: row.whatsapp,
    email: row.email,
    instagram: row.instagram,
    instagramHandle: row.instagram_handle,
    serviceCoverage: row.service_coverage,
    updatedAt: row.updated_at
  };
}

export default async (req) => {
  const db = getDb();

  if (req.method === 'GET') {
    try {
      let [row] = await db.sql`SELECT * FROM settings WHERE id = 1`;
      if (!row) {
        [row] = await db.sql`
          INSERT INTO settings (id) VALUES (1)
          ON CONFLICT (id) DO UPDATE SET updated_at = settings.updated_at
          RETURNING *
        `;
      }
      return Response.json({ success: true, data: formatSettings(row) });
    } catch (error) {
      console.error('GET /api/settings error:', error);
      return Response.json(
        { success: false, message: 'Failed to load studio settings.' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = await req.json().catch(() => null);
      if (!body) {
        return Response.json({ success: false, message: 'Invalid JSON payload.' }, { status: 400 });
      }

      let [current] = await db.sql`SELECT * FROM settings WHERE id = 1`;
      if (!current) {
        [current] = await db.sql`INSERT INTO settings (id) VALUES (1) RETURNING *`;
      }

      const companyName = String(body.companyName ?? current.company_name).trim();
      const phone = String(body.phone ?? current.phone).trim();
      const phoneDial = String(body.phoneDial ?? current.phone_dial).trim();
      const whatsapp = String(body.whatsapp ?? current.whatsapp).trim();
      const email = String(body.email ?? current.email).trim();
      const instagram = String(body.instagram ?? current.instagram).trim();
      const instagramHandle = String(body.instagramHandle ?? current.instagram_handle).trim();
      const serviceCoverage = String(body.serviceCoverage ?? current.service_coverage).trim();

      const [updated] = await db.sql`
        UPDATE settings
        SET company_name = ${companyName},
            phone = ${phone},
            phone_dial = ${phoneDial},
            whatsapp = ${whatsapp},
            email = ${email},
            instagram = ${instagram},
            instagram_handle = ${instagramHandle},
            service_coverage = ${serviceCoverage},
            updated_at = NOW()
        WHERE id = 1
        RETURNING *
      `;

      return Response.json({ success: true, data: formatSettings(updated) });
    } catch (error) {
      console.error('PUT /api/settings error:', error);
      return Response.json(
        { success: false, message: 'Failed to update studio settings.' },
        { status: 500 }
      );
    }
  }

  return Response.json({ success: false, message: 'Method not allowed' }, { status: 405 });
};

export const config = {
  path: '/api/settings',
  method: ['GET', 'PUT']
};
