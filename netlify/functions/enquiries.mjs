import { Enquiry, connectMongo } from './_lib/db.mjs';
import { sendEnquiryEmail } from './_lib/email.mjs';

const VALID_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed'];

export default async (req) => {
  const dbStatus = await connectMongo();

  if (req.method === 'GET') {
    if (!dbStatus.connected) {
      return Response.json(
        {
          success: false,
          database: dbStatus.mode,
          message: 'Database not connected. Configure MONGODB_URI in Netlify environment variables.',
          data: []
        },
        { status: 503 }
      );
    }

    try {
      const list = await Enquiry.find().sort({ createdAt: -1 }).lean();
      return Response.json({ success: true, count: list.length, data: list });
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

      let savedItem;
      let storedInDb = false;

      if (dbStatus.connected) {
        const doc = await Enquiry.create({
          name,
          phone,
          email,
          service,
          plotSize,
          budget,
          message,
          status
        });
        savedItem = doc.toObject();
        storedInDb = true;
      } else {
        savedItem = {
          _id: `enq-${Date.now()}`,
          name,
          phone,
          email,
          service,
          plotSize,
          budget,
          message,
          status,
          createdAt: new Date().toISOString()
        };
      }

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
          storedInDb,
          emailDispatched,
          emailProvider,
          message: emailDispatched
            ? 'Enquiry submitted successfully and forwarded to email.'
            : storedInDb
              ? 'Enquiry saved successfully.'
              : 'Enquiry received (configure MONGODB_URI to persist in database).',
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
