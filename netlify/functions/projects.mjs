import { Project, INITIAL_PROJECTS, connectMongo } from './_lib/db.mjs';

const VALID_CATEGORIES = ['elevation', 'residential', 'construction'];

export default async (req) => {
  const dbStatus = await connectMongo();

  if (req.method === 'GET') {
    try {
      const url = new URL(req.url);
      const category = url.searchParams.get('category');

      if (dbStatus.connected) {
        const filter =
          category && category !== 'all' && VALID_CATEGORIES.includes(category)
            ? { category }
            : {};
        let list = await Project.find(filter).sort({ createdAt: -1 }).lean();
        if (list.length === 0 && !category) {
          await Project.insertMany(
            INITIAL_PROJECTS.map(({ _id, ...rest }) => rest)
          );
          list = await Project.find().sort({ createdAt: -1 }).lean();
        }
        return Response.json({ success: true, count: list.length, data: list });
      }

      const filtered =
        category && category !== 'all' && VALID_CATEGORIES.includes(category)
          ? INITIAL_PROJECTS.filter((p) => p.category === category)
          : INITIAL_PROJECTS;
      return Response.json({
        success: true,
        source: 'default',
        count: filtered.length,
        data: filtered
      });
    } catch (error) {
      console.error('GET /api/projects error:', error);
      return Response.json(
        { success: false, message: 'Failed to load projects.' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'POST') {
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

      const title = String(body.title || '').trim();
      const category = String(body.category || '').trim();
      const scale = String(body.scale || '').trim();
      const description = String(body.description || '').trim();
      const image = String(body.image || '').trim();
      const featured = Boolean(body.featured);

      if (!title || !VALID_CATEGORIES.includes(category) || !scale || !description || !image) {
        return Response.json(
          {
            success: false,
            message:
              'Required fields: title, category (elevation|residential|construction), scale, description, image.'
          },
          { status: 400 }
        );
      }

      const doc = await Project.create({
        title,
        category,
        scale,
        description,
        image,
        featured
      });

      return Response.json({ success: true, data: doc.toObject() }, { status: 201 });
    } catch (error) {
      console.error('POST /api/projects error:', error);
      return Response.json(
        { success: false, message: 'Server error creating project.' },
        { status: 500 }
      );
    }
  }

  return Response.json({ success: false, message: 'Method not allowed' }, { status: 405 });
};

export const config = {
  path: '/api/projects',
  method: ['GET', 'POST']
};
