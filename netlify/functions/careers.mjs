import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';
import { Career, connectMongo } from './_lib/db.mjs';
import { sendCareerEmail } from './_lib/email.mjs';

export default async (req, context) => {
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
      const list = await Career.find().sort({ appliedAt: -1 }).lean();
      return Response.json({ success: true, count: list.length, data: list });
    } catch (error) {
      console.error('GET /api/careers error:', error);
      return Response.json(
        { success: false, message: 'Failed to load career applications.' },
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
      const email = String(body.email || '').trim();
      const phone = String(body.phone || '').trim();
      const finalPosition = String(body.discipline || body.position || 'General Engineering').trim();
      const experience = String(body.experience || 'IS 456/800 Competency').trim();
      const portfolioUrl = body.portfolioUrl ? String(body.portfolioUrl).trim() : '';
      const resumeFileName = String(
        body.resumeFileName || (portfolioUrl ? 'Link Provided' : '')
      ).trim();
      const resumeFileSize = String(body.resumeFileSize || '').trim();
      const resumeBase64 = typeof body.resumeBase64 === 'string' ? body.resumeBase64 : '';
      const notes = String(body.notes || '').trim();
      const recipientEmail = body.recipientEmail ? String(body.recipientEmail).trim() : undefined;

      if (!name || !email || !phone) {
        return Response.json(
          { success: false, message: 'Please provide all required fields.' },
          { status: 400 }
        );
      }

      let resumeBlobKey = null;
      if (resumeBase64 && resumeFileName) {
        try {
          const match = resumeBase64.match(/^data:([^;]+);base64,(.*)$/);
          const mimeType = match ? match[1] : 'application/octet-stream';
          const rawBase64 = match ? match[2] : resumeBase64;
          const fileBytes = Buffer.from(rawBase64, 'base64');

          const isProd = context?.deploy?.context === 'production';
          const storeName = isProd ? 'stegi-resumes' : 'stegi-resumes-preview';
          const store = getStore(storeName);
          const safeName = resumeFileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
          resumeBlobKey = `applications/${randomUUID()}-${safeName}`;

          await store.set(resumeBlobKey, fileBytes, {
            metadata: {
              applicantName: name,
              applicantEmail: email,
              originalFileName: resumeFileName,
              mimeType,
              sizeBytes: fileBytes.length
            }
          });
        } catch (blobErr) {
          console.warn('Resume blob save skipped:', blobErr.message);
          resumeBlobKey = null;
        }
      }

      const portfolioValue = portfolioUrl || resumeFileName || 'Resume Attached';

      let savedItem;
      let storedInDb = false;

      if (dbStatus.connected) {
        const doc = await Career.create({
          name,
          email,
          phone,
          position: finalPosition,
          experience,
          portfolio: portfolioValue,
          resumeFileName,
          resumeFileSize,
          resumeBlobKey,
          notes
        });
        savedItem = doc.toObject();
        storedInDb = true;
      } else {
        savedItem = {
          _id: `car-${Date.now()}`,
          name,
          email,
          phone,
          position: finalPosition,
          discipline: finalPosition,
          experience,
          portfolio: portfolioValue,
          resumeFileName,
          resumeFileSize,
          resumeBlobKey,
          notes,
          status: 'Under Review',
          appliedAt: new Date().toISOString()
        };
      }

      let emailDispatched = false;
      let emailProvider = 'none';
      try {
        const mailResult = await sendCareerEmail(
          {
            name,
            email,
            phone,
            discipline: finalPosition,
            resumeFileName: resumeFileName || portfolioValue,
            resumeBase64: resumeBase64 || null
          },
          recipientEmail
        );
        emailDispatched = Boolean(mailResult && mailResult.success && !mailResult.simulated);
        emailProvider = mailResult?.provider || 'none';
      } catch (mailErr) {
        console.warn('Career email dispatch error:', mailErr.message);
      }

      return Response.json(
        {
          success: true,
          storedInDb,
          emailDispatched,
          emailProvider,
          resumeStored: Boolean(resumeBlobKey),
          message: emailDispatched
            ? 'Job application submitted successfully with resume attached and sent to HR email.'
            : storedInDb
              ? 'Job application saved successfully.'
              : 'Application received (configure MONGODB_URI to persist in database).',
          data: savedItem
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('POST /api/careers error:', error);
      return Response.json(
        { success: false, message: 'Server error processing application.' },
        { status: 500 }
      );
    }
  }

  return Response.json({ success: false, message: 'Method not allowed' }, { status: 405 });
};

export const config = {
  path: '/api/careers',
  method: ['GET', 'POST']
};
