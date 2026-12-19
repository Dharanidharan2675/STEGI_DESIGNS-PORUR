import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';
import { getDb } from './_lib/db.mjs';
import { sendCareerEmail } from './_lib/email.mjs';

function formatCareer(row) {
  return {
    id: row.id,
    _id: String(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    position: row.position,
    discipline: row.position,
    experience: row.experience,
    portfolio: row.portfolio,
    resumeFileName: row.resume_file_name,
    resumeFileSize: row.resume_file_size,
    notes: row.notes,
    status: row.status,
    appliedAt: row.applied_at
  };
}

export default async (req, context) => {
  const db = getDb();

  if (req.method === 'GET') {
    try {
      const rows = await db.sql`
        SELECT id, name, email, phone, position, experience, portfolio,
               resume_file_name, resume_file_size, notes, status, applied_at
        FROM careers
        ORDER BY applied_at DESC
      `;
      const data = rows.map(formatCareer);
      return Response.json({ success: true, count: data.length, data });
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

      // Persist resume file privately in Netlify Blobs when provided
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

      const [row] = await db.sql`
        INSERT INTO careers (
          name, email, phone, position, experience, portfolio,
          resume_file_name, resume_file_size, resume_blob_key, notes
        )
        VALUES (
          ${name}, ${email}, ${phone}, ${finalPosition}, ${experience}, ${portfolioValue},
          ${resumeFileName}, ${resumeFileSize}, ${resumeBlobKey}, ${notes}
        )
        RETURNING id, name, email, phone, position, experience, portfolio,
                  resume_file_name, resume_file_size, notes, status, applied_at
      `;

      const savedItem = formatCareer(row);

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
          emailDispatched,
          emailProvider,
          resumeStored: Boolean(resumeBlobKey),
          message: emailDispatched
            ? 'Job application submitted successfully with resume attached and sent to HR email.'
            : 'Job application saved successfully.',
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
