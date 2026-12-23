import { createClient } from 'npm:@supabase/supabase-js@2';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

Deno.serve(async (req: Request) => {
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') || '*';
  const corsHeaders = {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  const jsonResponse = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ saved: false, emailSent: false, error: 'Method not allowed.' }, 405);
  }

  // Parse request body safely
  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ saved: false, emailSent: false, error: 'Invalid JSON request.' }, 400);
  }

  // Honeypot anti-spam check
  const website = String(payload.website ?? '').trim();
  if (website !== '') {
    return jsonResponse({
      saved: true,
      emailSent: false,
      message: 'Message received.',
    });
  }

  // Clean & validate fields
  const visitor_name = String(payload.visitor_name ?? '').trim();
  const visitor_email = String(payload.visitor_email ?? '').trim().toLowerCase();
  const subject = String(payload.subject ?? '').trim();
  const message = String(payload.message ?? '').trim();

  if (visitor_name.length < 2 || visitor_name.length > 120) {
    return jsonResponse({ saved: false, emailSent: false, error: 'Name must be between 2 and 120 characters.' }, 400);
  }
  if (!EMAIL_REGEX.test(visitor_email) || visitor_email.length > 254) {
    return jsonResponse({ saved: false, emailSent: false, error: 'Please provide a valid email address.' }, 400);
  }
  if (subject.length < 3 || subject.length > 200) {
    return jsonResponse({ saved: false, emailSent: false, error: 'Subject must be between 3 and 200 characters.' }, 400);
  }
  if (message.length < 10 || message.length > 5000) {
    return jsonResponse({ saved: false, emailSent: false, error: 'Message must be between 10 and 5000 characters.' }, 400);
  }

  // Connect to PostgreSQL with server-side service role key
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ saved: false, emailSent: false, error: 'Server database configuration missing.' }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Simple cooldown spam protection: block repeat submissions from same email within 60 seconds
  const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
  const { data: recent } = await supabase
    .from('messages')
    .select('id')
    .eq('visitor_email', visitor_email)
    .gte('created_at', oneMinuteAgo)
    .limit(1);

  if (recent && recent.length > 0) {
    return jsonResponse(
      {
        saved: false,
        emailSent: false,
        error: 'Please wait a minute before sending another message.',
      },
      429
    );
  }

  // 1. Save message to PostgreSQL
  const { error: insertError } = await supabase.from('messages').insert({
    visitor_name,
    visitor_email,
    subject,
    message,
    is_read: false,
  });

  if (insertError) {
    console.error('Failed to insert contact message:', insertError.message);
    return jsonResponse(
      { saved: false, emailSent: false, error: 'Could not save your message. Please try again.' },
      500
    );
  }

  // 2. Send email notification through Resend
  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const adminEmail = Deno.env.get('ADMIN_EMAIL');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'Portfolio Contact <onboarding@resend.dev>';

  if (!resendApiKey || !adminEmail) {
    return jsonResponse({
      saved: true,
      emailSent: false,
      message: 'Your message was saved, but email notifications are not configured yet.',
    });
  }

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [adminEmail],
        reply_to: visitor_email,
        subject: `[Portfolio] ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0a192f;">
            <h2 style="margin-bottom: 8px;">New Portfolio Message</h2>
            <p><strong>Name:</strong> ${escapeHtml(visitor_name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(visitor_email)}</p>
            <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <hr style="border: 0; border-top: 1px solid #dbe7f5; margin: 16px 0;" />
            <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
        `,
      }),
    });

    const resendData = await resendRes.json().catch(() => null);

    // Report email sent ONLY when Resend confirms acceptance with an email ID
    if (resendRes.ok && resendData?.id) {
      return jsonResponse({
        saved: true,
        emailSent: true,
        message: 'Message sent successfully! Anurag has been notified via email.',
      });
    }

    console.error('Resend rejected email:', resendRes.status, resendData);
    return jsonResponse({
      saved: true,
      emailSent: false,
      message: 'Your message was saved in the inbox, but the email notification could not be confirmed.',
    });
  } catch (err) {
    console.error('Resend request failed:', err);
    return jsonResponse({
      saved: true,
      emailSent: false,
      message: 'Your message was saved in the inbox, but the email notification failed.',
    });
  }
});