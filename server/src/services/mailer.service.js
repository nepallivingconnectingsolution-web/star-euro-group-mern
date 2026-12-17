/*
 * Mailer with the same .sendMail() shape as nodemailer.
 *
 * Render's free tier blocks outbound SMTP (ports 25/465/587), so Gmail SMTP
 * cannot work there. Pick ONE provider via environment variables:
 *
 *   1. BREVO_API_KEY   -> Brevo HTTPS API (free 300/day, verify a sender email)
 *   2. RESEND_API_KEY  -> Resend HTTPS API
 *   3. SMTP_HOST/USER/PASSWORD -> plain SMTP (local dev or paid Render)
 *
 * MAIL_FROM (or SMTP_FROM / SMTP_USER) is the sender address. For Brevo it
 * must be a verified sender.
 */
const axios = require('axios');
const nodemailer = require('nodemailer');
const config = require('../config/environment');

const REQUEST_TIMEOUT_MS = 15000;

function parseAddress(value = '') {
  const text = String(value).trim();
  const match = text.match(/^"?([^"<]*?)"?\s*<([^>]+)>$/);

  if (match) {
    return { name: match[1].trim() || undefined, email: match[2].trim() };
  }

  return { email: text };
}

function defaultFrom() {
  return config.mailFrom || process.env.SMTP_FROM || config.smtp.user || '';
}

async function postJson(url, headers, body) {
  try {
    const res = await axios.post(url, body, {
      headers: { 'Content-Type': 'application/json', ...headers },
      timeout: REQUEST_TIMEOUT_MS,
    });
    return res.data && typeof res.data === 'object' ? res.data : {};
  } catch (err) {
    if (err.response) {
      // keep the provider's reply in the message: explainMailError reads it
      const detail = typeof err.response.data === 'string'
        ? err.response.data
        : JSON.stringify(err.response.data || {});
      throw new Error(`Email API responded ${err.response.status}: ${detail}`);
    }
    throw err;
  }
}

function brevoTransport() {
  return {
    async sendMail(opts) {
      const from = parseAddress(opts.from || defaultFrom());
      if (!from.email) {
        throw new Error('Missing sender email (MAIL_FROM).');
      }
      const payload = {
        sender: from,
        to: [].concat(opts.to).map((addr) => parseAddress(addr)),
        subject: opts.subject,
        htmlContent: opts.html || `<pre>${opts.text || ''}</pre>`,
        textContent: opts.text,
      };

      if (opts.replyTo) {
        payload.replyTo = parseAddress(opts.replyTo);
      }

      return postJson(
        'https://api.brevo.com/v3/smtp/email',
        { 'api-key': config.brevoApiKey, Accept: 'application/json' },
        payload
      );
    },
  };
}

function resendTransport() {
  return {
    async sendMail(opts) {
      const payload = {
        from: opts.from || defaultFrom(),
        to: [].concat(opts.to),
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
      };

      if (opts.replyTo) {
        payload.reply_to = opts.replyTo;
      }

      return postJson(
        'https://api.resend.com/emails',
        { Authorization: `Bearer ${config.resendApiKey}` },
        payload
      );
    },
  };
}

function smtpTransport() {
  const port = Number(config.smtp.port || 587);
  // Port 465 uses implicit TLS; 587/25 use STARTTLS (secure must be false).
  const secure =
    port === 465
      ? true
      : port === 587 || port === 25
        ? false
        : String(config.smtp.secure).toLowerCase() === 'true';

  return nodemailer.createTransport({
    host: config.smtp.host,
    port,
    secure,
    auth: { user: config.smtp.user, pass: config.smtp.password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

/* Returns a transport, or null when no email provider is configured. */
function getTransporter() {
  if (config.brevoApiKey) return brevoTransport();
  if (config.resendApiKey) return resendTransport();

  if (config.smtp.host && config.smtp.user && config.smtp.password) {
    return smtpTransport();
  }

  return null;
}

/* the sender shown to the recipient: "STAR GROUP" <address> */
function senderAs(name) {
  const { email } = parseAddress(defaultFrom());
  return email ? `"${name}" <${email}>` : undefined;
}

/* the address the admin's mail goes to */
const adminAddress = () => config.mailTo || config.smtp.user || config.adminEmail;

/* sends through the configured provider; rejects when none is configured */
function sendMailSafe(options) {
  const transporter = getTransporter();

  if (!transporter) {
    return Promise.reject(
      new Error(
        'No email provider configured (set BREVO_API_KEY, RESEND_API_KEY or SMTP_*).'
      )
    );
  }

  return transporter.sendMail(options);
}

/* what the admin should do when an email could not be sent */
function explainMailError(error) {
  const text = String((error && error.message) || error);
  if (/No email provider/i.test(text)) return 'Email is not set up: add BREVO_API_KEY, MAIL_FROM and MAIL_TO on the server.';
  if (/unrecogni[sz]ed IP|authori[sz]ed.?ips/i.test(text)) return 'Brevo blocked the server. In Brevo: Security > Authorized IPs, turn off the blocking.';
  if (/key not found|responded 401|invalid api key/i.test(text)) return 'The email API key (BREVO_API_KEY) is wrong.';
  if (/sender/i.test(text)) return 'The address in MAIL_FROM is missing or not verified in Brevo.';
  if (/timeout|timed out|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(text)) return 'The email server cannot be reached. Render free blocks SMTP: use BREVO_API_KEY.';
  if (/EAUTH|Invalid login|535/i.test(text + ((error && error.code) || ''))) return 'The email user name or password (SMTP_USER / SMTP_PASSWORD) is wrong.';
  return 'The email could not be sent. See the server log for the reason.';
}

module.exports = {
  getTransporter, parseAddress, senderAs, adminAddress, sendMailSafe, explainMailError
};
