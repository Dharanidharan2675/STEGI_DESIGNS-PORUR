import { getDb } from './_lib/db.mjs';
import { sendEnquiryEmail } from './_lib/email.mjs';

const VALID_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed'];

function formatEnquiry(row) {
  return {
    id: row.id,
    _id: String(row.id),
    name: row.name,
    phone: row.phone,
    email: row.email,
    service: row.service,
    plotSize: row.plot_size,
    budget: row.budget,
    message: row.message,
    status: row.status,
    createdAt: row.created_at
  };
}

export default async (req) => {
  const db = getDb();

  if (req.method === 'GET') {
    try {
      const rows = await db.sql`
        SELECT id, name, phone, email, service, plot_size, budget, message, status, created_at
        FROM enquiries
        ORDER BY created_at DESC
      `;
      const data = rows.map(formatEnquiry);
      return Response.json({ success: true, count: data.length, data });
    } catch (error) {
      console.error('GET /api/enquiries error:', error);
      return Response.json(
        { success: false, message: 'Failed to load enquiries.' },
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

      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const email = String(body.email || '').trim();
      const service = String(body.service || 'General Project Consultation').trim();
      const plotSize = String(body.plotSize || 'Not specified').trim();
      const budget = String(body.budget || 'Prefer to discuss').trim();
      const message = String(body.message || '').trim();
      const status = VALID_STATUSES.includes(body.status) ? body.status : 'New';
      const recipientEmail = body.recipientEmail ? String(body.recipientEmail).trim() : undefined;

      if (!name || !phone) {
        return Response.json(
          { success: false, message: 'Please provide required fields (Name and Phone).' },
          { status: 400 }
        );
      }

      const [row] = await db.sql`
        INSERT INTO enquiries (name, phone, email, service, plot_size, budget, message, status)
        VALUES (${name}, ${phone}, ${email}, ${service}, ${plotSize}, ${budget}, ${message}, ${status})
        RETURNING id, name, phone, email, service, plot_size, budget, message, status, created_at
      `;

      const savedItem = formatEnquiry(row);

      let emailDispatched = false;
      let emailProvider = 'none';
      try {
        const mailResult = await sendEnquiryEmail(savedItem, recipientEmail);
        emailDispatched = Boolean(mailResult && mailResult.success && !mailResult.simulated);
        emailProvider = mailResult?.provider || 'none';
      } catch (mailErr) {
        console.warn('Enquiry email dispatch error:', mailErr.message);
      }

      return Response.json(
        {
          success: true,
          emailDispatched,
          emailProvider,
          message: emailDispatched
            ? 'Enquiry submitted successfully and forwarded to email.'
            : 'Enquiry saved successfully.',
          data: savedItem
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('POST /api/enquiries error:', error);
      return Response.json(
        { success: false, message: 'Server error processing enquiry.' },
        { status: 500 }
      );
    }
  }

  return Response.json({ success: false, message: 'Method not allowed' }, { status: 405 });
};

export const config = {
  path: '/api/enquiries',
  method: ['GET', 'POST']
};
