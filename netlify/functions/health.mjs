import { connectMongo } from './_lib/db.mjs';

export default async (req) => {
  if (req.method === 'HEAD') {
    return new Response(null, { status: 200 });
  }

  const database = await connectMongo();

  return Response.json(
    {
      status: 'online',
      appName: 'STEGI Architecture & Construction API',
      runtime: 'Netlify Functions',
      timestamp: new Date().toISOString(),
      database
    },
    { status: 200 }
  );
};

export const config = {
  path: '/api/health',
  method: ['GET', 'HEAD']
};
