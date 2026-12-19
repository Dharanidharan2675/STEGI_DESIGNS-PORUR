import { getDb } from './_lib/db.mjs';

const VALID_CATEGORIES = ['elevation', 'residential', 'construction'];

function formatProject(row) {
  return {
    id: row.id,
    _id: String(row.id),
    title: row.title,
    category: row.category,
    scale: row.scale,
    description: row.description,
    image: row.image,
    featured: row.featured,
    createdAt: row.created_at
  };
}

export default async (req) => {
  const db = getDb();

  if (req.method === 'GET') {
    try {
      const url = new URL(req.url);
      const category = url.searchParams.get('category');

      const rows =
        category && category !== 'all' && VALID_CATEGORIES.includes(category)
          ? await db.sql`
              SELECT id, title, category, scale, description, image, featured, created_at
              FROM projects
              WHERE category = ${category}
              ORDER BY created_at DESC, id DESC
            `
          : await db.sql`
              SELECT id, title, category, scale, description, image, featured, created_at
              FROM projects
              ORDER BY created_at DESC, id DESC
            `;

      const data = rows.map(formatProject);
      return Response.json({ success: true, count: data.length, data });
    } catch (error) {
      console.error('GET /api/projects error:', error);
      return Response.json(
        { success: false, message: 'Failed to load projects.' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'POST') {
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
            message: 'Required fields: title, category (elevation|residential|construction), scale, description, image.'
          },
          { status: 400 }
        );
      }

      const [row] = await db.sql`
        INSERT INTO projects (title, category, scale, description, image, featured)
        VALUES (${title}, ${category}, ${scale}, ${description}, ${image}, ${featured})
        RETURNING id, title, category, scale, description, image, featured, created_at
      `;

      return Response.json({ success: true, data: formatProject(row) }, { status: 201 });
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
