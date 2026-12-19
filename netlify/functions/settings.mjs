import { Settings, DEFAULT_SETTINGS, connectMongo } from './_lib/db.mjs';

export default async (req) => {
  const dbStatus = await connectMongo();

  if (req.method === 'GET') {
    try {
      if (dbStatus.connected) {
        let settings = await Settings.findOne().lean();
        if (!settings) {
          const created = await Settings.create(DEFAULT_SETTINGS);
          settings = created.toObject();
        }
        return Response.json({ success: true, data: settings });
      }
      return Response.json({
        success: true,
        source: 'default',
        data: DEFAULT_SETTINGS
      });
    } catch (error) {
      console.error('GET /api/settings error:', error);
      return Response.json(
        { success: false, message: 'Failed to load studio settings.' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'PUT') {
    if (!dbStatus.connected) {
      return Response.json(
        {
          success: false,
          message: 'Database not connected. Configure MONGODB_URI in Netlify environment variables.'
        },
        { status: 503 }
      );
    }

    try {
      const body = await req.json().catch(() => null);
      if (!body) {
        return Response.json({ success: false, message: 'Invalid JSON payload.' }, { status: 400 });
      }

      const update = {
        updatedAt: new Date()
      };
      const allowedFields = [
        'companyName',
        'phone',
        'phoneDial',
        'whatsapp',
        'email',
        'instagram',
        'instagramHandle',
        'serviceCoverage'
      ];
      for (const field of allowedFields) {
        if (body[field] !== undefined) {
          update[field] = String(body[field]).trim();
        }
      }

      const updated = await Settings.findOneAndUpdate({}, update, {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }).lean();

      return Response.json({ success: true, data: updated });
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
