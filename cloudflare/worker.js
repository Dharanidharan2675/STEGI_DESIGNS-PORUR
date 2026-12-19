const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed'];
const VALID_PROJECT_CATEGORIES = ['elevation', 'residential', 'construction'];

const DEFAULT_SETTINGS = {
  id: 1,
  companyName: 'STEGI',
  phone: '+91 90251 36398',
  phoneDial: '+919025136398',
  whatsapp: '919025136398',
  email: 'stegi.designs@gmail.com',
  instagram: 'https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01',
  instagramHandle: '@stegi_designs',
  serviceCoverage:
    'Providing architectural design, 3D elevations, plan approvals, and construction services. Digital architectural services available worldwide.'
};

function log(level, event, details = {}) {
  const line = JSON.stringify({ level, event, ts: new Date().toISOString(), ...details });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
}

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

function formatProject(row) {
  return {
    id: row.id,
    _id: String(row.id),
    title: row.title,
    category: row.category,
    scale: row.scale,
    description: row.description,
    image: row.image,
    featured: Boolean(row.featured),
    createdAt: row.created_at
  };
}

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

async function sendEmail(env, { to, subject, text, replyTo, attachments = [] }) {
  const target = to || env.EMAIL_RECIPIENT || 'stegi.designs@gmail.com';

  if (env.RESEND_API_KEY) {
    const payload = {
      from: env.RESEND_FROM || 'STEGI Portal <onboarding@resend.dev>',
      to: [target],
      subject,
      text
    };
    if (replyTo && EMAIL_REGEX.test(replyTo)) payload.reply_to = replyTo;
    if (attachments.length > 0) {
      payload.attachments = attachments.map((a) => ({
        filename: a.filename,
        content: a.content
      }));
    }
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${env.RESEND_API_KEY}`
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error(`Resend HTTP ${res.status}`);
    }
    return { emailDispatched: true, emailProvider: 'resend' };
  }

  if (env.BREVO_API_KEY) {
    const payload = {
      sender: { name: 'STEGI Portal', email: env.BREVO_SENDER_EMAIL || target },
      to: [{ email: target }],
      subject,
      textContent: text
    };
    if (replyTo && EMAIL_REGEX.test(replyTo)) payload.replyTo = { email: replyTo };
    if (attachments.length > 0) {
      payload.attachment = attachments.map((a) => ({
        name: a.filename,
        content: a.content
      }));
    }
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'api-key': env.BREVO_API_KEY
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error(`Brevo HTTP ${res.status}`);
    }
    return { emailDispatched: true, emailProvider: 'brevo' };
  }

  return { emailDispatched: false, emailProvider: 'none' };
}

async function handleHealth(request, env) {
  if (request.method === 'HEAD') return new Response(null, { status: 200 });
  if (request.method !== 'GET') return json({ success: false, message: 'Method not allowed' }, 405);

  let database = { connected: false, mode: 'D1 not bound' };
  if (env.DB) {
    try {
      await env.DB.prepare('SELECT 1 AS ok').first();
      database = { connected: true, mode: 'Cloudflare D1 (SQLite)' };
    } catch (err) {
      log('error', 'd1_health_error', { error: err?.message });
      database = { connected: false, mode: 'D1 query failed' };
    }
  }

  return json({
    status: 'online',
    appName: 'STEGI Architecture & Construction API',
    runtime: 'Cloudflare Workers',
    timestamp: new Date().toISOString(),
    database
  });
}

async function handleEnquiries(request, env) {
  if (request.method === 'GET') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable', data: [] }, 503);
    const { results } = await env.DB.prepare(
      `SELECT id, name, phone, email, service, plot_size, budget, message, status, created_at
       FROM enquiries ORDER BY id DESC`
    ).all();
    const data = (results || []).map(formatEnquiry);
    return json({ success: true, count: data.length, data });
  }

  if (request.method === 'POST') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable' }, 503);
    const body = await request.json().catch(() => null);
    if (!body) return json({ success: false, message: 'Invalid JSON payload.' }, 400);

    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const service = String(body.service || 'General Project Consultation').trim();
    const plotSize = String(body.plotSize || 'Not specified').trim();
    const budget = String(body.budget || 'Prefer to discuss').trim();
    const message = String(body.message || '').trim();
    const status = VALID_ENQUIRY_STATUSES.includes(body.status) ? body.status : 'New';
    const recipientEmail = body.recipientEmail ? String(body.recipientEmail).trim() : undefined;

    if (!name || !phone) {
      return json(
        { success: false, message: 'Please provide required fields (Name and Phone).' },
        400
      );
    }

    const row = await env.DB.prepare(
      `INSERT INTO enquiries (name, phone, email, service, plot_size, budget, message, status)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
       RETURNING id, name, phone, email, service, plot_size, budget, message, status, created_at`
    )
      .bind(name, phone, email, service, plotSize, budget, message, status)
      .first();

    const savedItem = formatEnquiry(row);
    let emailResult = { emailDispatched: false, emailProvider: 'none' };
    try {
      emailResult = await sendEmail(env, {
        to: recipientEmail,
        subject: `[STEGI Project Enquiry] ${service} - ${name}`,
        replyTo: email,
        text: `New Project Enquiry at STEGI Designs & Construction\n\nName: ${name}\nPhone: ${phone}\nEmail: ${email || 'N/A'}\nService: ${service}\nPlot Size: ${plotSize}\nBudget: ${budget}\n\nDetails:\n${message || 'None'}\n\nTimestamp: ${savedItem.createdAt}`
      });
    } catch (err) {
      log('warn', 'enquiry_email_error', { error: err?.message });
    }

    return json(
      {
        success: true,
        ...emailResult,
        message: emailResult.emailDispatched
          ? 'Enquiry submitted successfully and forwarded to email.'
          : 'Enquiry saved successfully.',
        data: savedItem
      },
      201
    );
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
}

async function handleCareers(request, env) {
  if (request.method === 'GET') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable', data: [] }, 503);
    const { results } = await env.DB.prepare(
      `SELECT id, name, email, phone, position, experience, portfolio,
              resume_file_name, resume_file_size, notes, status, applied_at
       FROM careers ORDER BY id DESC`
    ).all();
    const data = (results || []).map(formatCareer);
    return json({ success: true, count: data.length, data });
  }

  if (request.method === 'POST') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable' }, 503);
    const body = await request.json().catch(() => null);
    if (!body) return json({ success: false, message: 'Invalid JSON payload.' }, 400);

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const position = String(body.discipline || body.position || 'General Engineering').trim();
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
      return json({ success: false, message: 'Please provide all required fields.' }, 400);
    }

    const portfolio = portfolioUrl || resumeFileName || 'Resume Attached';

    const row = await env.DB.prepare(
      `INSERT INTO careers (
        name, email, phone, position, experience, portfolio,
        resume_file_name, resume_file_size, notes
      )
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
      RETURNING id, name, email, phone, position, experience, portfolio,
                resume_file_name, resume_file_size, notes, status, applied_at`
    )
      .bind(name, email, phone, position, experience, portfolio, resumeFileName, resumeFileSize, notes)
      .first();

    const savedItem = formatCareer(row);
    const attachments = [];
    if (resumeBase64 && resumeFileName) {
      const rawBase64 = resumeBase64.replace(/^data:[^;]+;base64,/, '');
      attachments.push({ filename: resumeFileName, content: rawBase64 });
    }

    let emailResult = { emailDispatched: false, emailProvider: 'none' };
    try {
      emailResult = await sendEmail(env, {
        to: recipientEmail,
        subject: `[STEGI Career Application] ${position} - ${name}`,
        replyTo: email,
        text: `New Career Application at STEGI Designs & Construction\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nDiscipline: ${position}\nFile: ${resumeFileName || portfolio}\n\nTimestamp: ${savedItem.appliedAt}`,
        attachments
      });
    } catch (err) {
      log('warn', 'career_email_error', { error: err?.message });
    }

    return json(
      {
        success: true,
        ...emailResult,
        message: emailResult.emailDispatched
          ? 'Job application submitted successfully and forwarded to HR email.'
          : 'Job application saved successfully.',
        data: savedItem
      },
      201
    );
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
}

async function handleProjects(request, env, url) {
  if (request.method === 'GET') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable', data: [] }, 503);
    const category = url.searchParams.get('category');
    const stmt =
      category && category !== 'all' && VALID_PROJECT_CATEGORIES.includes(category)
        ? env.DB.prepare(
            `SELECT id, title, category, scale, description, image, featured, created_at
             FROM projects WHERE category = ?1 ORDER BY id DESC`
          ).bind(category)
        : env.DB.prepare(
            `SELECT id, title, category, scale, description, image, featured, created_at
             FROM projects ORDER BY id DESC`
          );

    const { results } = await stmt.all();
    const data = (results || []).map(formatProject);
    return json({ success: true, count: data.length, data });
  }

  if (request.method === 'POST') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable' }, 503);
    const body = await request.json().catch(() => null);
    if (!body) return json({ success: false, message: 'Invalid JSON payload.' }, 400);

    const title = String(body.title || '').trim();
    const category = String(body.category || '').trim();
    const scale = String(body.scale || '').trim();
    const description = String(body.description || '').trim();
    const image = String(body.image || '').trim();
    const featured = body.featured ? 1 : 0;

    if (!title || !VALID_PROJECT_CATEGORIES.includes(category) || !scale || !description || !image) {
      return json(
        {
          success: false,
          message:
            'Required fields: title, category (elevation|residential|construction), scale, description, image.'
        },
        400
      );
    }

    const row = await env.DB.prepare(
      `INSERT INTO projects (title, category, scale, description, image, featured)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       RETURNING id, title, category, scale, description, image, featured, created_at`
    )
      .bind(title, category, scale, description, image, featured)
      .first();

    return json({ success: true, data: formatProject(row) }, 201);
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
}

async function handleSettings(request, env) {
  if (request.method === 'GET') {
    if (!env.DB) return json({ success: true, source: 'default', data: DEFAULT_SETTINGS });
    const row = await env.DB.prepare('SELECT * FROM settings WHERE id = 1').first();
    return json({ success: true, data: row ? formatSettings(row) : DEFAULT_SETTINGS });
  }

  if (request.method === 'PUT') {
    if (!env.DB) return json({ success: false, message: 'Database unavailable' }, 503);
    const body = await request.json().catch(() => null);
    if (!body) return json({ success: false, message: 'Invalid JSON payload.' }, 400);

    await env.DB.prepare('INSERT OR IGNORE INTO settings (id) VALUES (1)').run();
    const current = await env.DB.prepare('SELECT * FROM settings WHERE id = 1').first();

    const updated = await env.DB.prepare(
      `UPDATE settings
       SET company_name = ?1,
           phone = ?2,
           phone_dial = ?3,
           whatsapp = ?4,
           email = ?5,
           instagram = ?6,
           instagram_handle = ?7,
           service_coverage = ?8,
           updated_at = datetime('now')
       WHERE id = 1
       RETURNING *`
    )
      .bind(
        String(body.companyName ?? current.company_name).trim(),
        String(body.phone ?? current.phone).trim(),
        String(body.phoneDial ?? current.phone_dial).trim(),
        String(body.whatsapp ?? current.whatsapp).trim(),
        String(body.email ?? current.email).trim(),
        String(body.instagram ?? current.instagram).trim(),
        String(body.instagramHandle ?? current.instagram_handle).trim(),
        String(body.serviceCoverage ?? current.service_coverage).trim()
      )
      .first();

    return json({ success: true, data: formatSettings(updated) });
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/health') return await handleHealth(request, env);
        if (url.pathname === '/api/enquiries') return await handleEnquiries(request, env);
        if (url.pathname === '/api/careers') return await handleCareers(request, env);
        if (url.pathname === '/api/projects') return await handleProjects(request, env, url);
        if (url.pathname === '/api/settings') return await handleSettings(request, env);
        return json({ success: false, message: 'API route not found' }, 404);
      } catch (err) {
        log('error', 'api_unhandled_error', { path: url.pathname, error: err?.message });
        return json({ success: false, message: 'Internal server error' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
