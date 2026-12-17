/*
|--------------------------------------------------------------------------
| CONTACT ENQUIRIES — business logic and e-mails
|--------------------------------------------------------------------------
*/
const { Contact, now } = require('../models');
const { nextId } = require('./counter.service');
const mailer = require('./mailer.service');
const { escapeHtml } = require('../utils/text');
const { CONTACT_STATUSES } = require('../constants');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* validates the form and returns the cleaned values, or { error } */
function cleanForm(body = {}) {
  const { fullName, email, company, role, message, country } = body;

  if (!fullName || !email || !message) {
    return { error: 'Full name, email and message are required.' };
  }

  const clean = {
    fullName: String(fullName).trim(),
    email: String(email).trim(),
    company: company ? String(company).trim() : null,
    role: role ? String(role).trim() : null,
    message: String(message).trim(),
    country: country ? String(country).trim() : null
  };

  if (!EMAIL_PATTERN.test(clean.email)) {
    return { error: 'Please provide a valid email address.' };
  }
  if (!clean.fullName || !clean.message) {
    return { error: 'Please provide your name and message.' };
  }
  return { clean };
}

/* the e-mail the admin receives for a new enquiry */
function adminNotification(c) {
  return {
    subject: `New Contact Enquiry — ${c.fullName}`,
    text: `
  New contact enquiry received from the STAR GROUP website.

  Name: ${c.fullName}
  Email: ${c.email}
  Company: ${c.company || 'Not provided'}
  Role: ${c.role || 'Not provided'}
  Country: ${c.country || 'Not specified'}

  Message:
  ${c.message}
        `,
    html: `
          <div
            style="
              font-family:Arial,sans-serif;
              line-height:1.6;
              color:#222;
            "
          >
            <h2 style="color:#8e1f35;">
              New STAR GROUP Contact Enquiry
            </h2>

            <p>
              A new enquiry has been submitted
              through the STAR GROUP website.
            </p>

            <hr>

            <p>
              <strong>Name:</strong><br>
              ${escapeHtml(c.fullName)}
            </p>

            <p>
              <strong>Email:</strong><br>
              ${escapeHtml(c.email)}
            </p>

            <p>
              <strong>Company:</strong><br>
              ${escapeHtml(c.company || 'Not provided')}
            </p>

            <p>
              <strong>Role:</strong><br>
              ${escapeHtml(c.role || 'Not provided')}
            </p>

            <p>
              <strong>Country:</strong><br>
              ${escapeHtml(c.country || 'Not specified')}
            </p>

            <p>
              <strong>Message:</strong><br>
              ${escapeHtml(c.message).replace(/\n/g, '<br>')}
            </p>

            <hr>

            <p
              style="
                font-size:12px;
                color:#777;
              "
            >
              This message was submitted through
              the STAR GROUP website contact form.
            </p>
          </div>
        `
  };
}

/* the reply the visitor receives */
function replyEmail(contact, message) {
  return `
            <div
              style="
                font-family:Arial,sans-serif;
                line-height:1.7;
                color:#222;
              "
            >

              <h2
                style="
                  color:#8e1f35;
                  margin-bottom:8px;
                "
              >
                STAR GROUP
              </h2>

              <p>
                Dear
                ${escapeHtml(contact.fullName || 'Customer')},
              </p>

              <div>
                ${escapeHtml(message).replace(/\n/g, '<br>')}
              </div>

              <hr
                style="
                  border:0;
                  border-top:1px solid #eee;
                  margin:28px 0;
                "
              >

              <p
                style="
                  font-size:12px;
                  color:#777;
                "
              >
                This reply was sent by
                STAR GROUP Administration.
              </p>

            </div>
          `;
}

/* saves a new enquiry and e-mails the admin. The visitor is never told the e-mail failed. */
async function create(body) {
  const { clean, error } = cleanForm(body);
  if (error) return { error };

  const contact = await Contact.create({
    id: await nextId('contacts'),
    fullName: clean.fullName,
    email: clean.email,
    company: clean.company,
    role: clean.role,
    message: clean.message,
    country: clean.country
  });

  mailer.sendMailSafe({
    from: mailer.senderAs('STAR GROUP Website'),
    to: mailer.adminAddress(),
    replyTo: clean.email,
    ...adminNotification(clean)
  }).catch((mailError) => {
    console.error('CONTACT EMAIL ERROR (enquiry saved):', mailError.message);
  });

  return { id: contact.id };
}

async function list() {
  return Contact.find().sort({ createdAt: -1 }).lean();
}

async function findOne(idNumber) {
  return Contact.findOne({ id: idNumber }).lean();
}

/* returns true when the status was changed; false when the enquiry does not exist */
async function setStatus(idNumber, status) {
  if (!CONTACT_STATUSES.has(status)) return { error: 'Invalid enquiry status.' };
  const result = await Contact.updateOne({ id: idNumber }, { $set: { status, updatedAt: now() } });
  return { found: result.matchedCount > 0 };
}

/*
 * Sends the admin's reply. Returns { notFound } | { mailError } | { ok: true }.
 * Once the e-mail is out, a failure to mark the enquiry must not look like "not sent".
 */
async function reply(idNumber, subject, message) {
  const contact = await findOne(idNumber);
  if (!contact) return { notFound: true };

  try {
    await mailer.sendMailSafe({
      from: mailer.senderAs('STAR GROUP'),
      to: contact.email,
      replyTo: mailer.adminAddress(),
      subject,
      text: message,
      html: replyEmail(contact, message)
    });
  } catch (mailError) {
    console.error('CONTACT REPLY EMAIL ERROR:', mailError.message);
    return { mailError };
  }

  await Contact.updateOne({ id: contact.id }, { $set: { status: 'replied', updatedAt: now() } })
    .catch((error) => console.error('CONTACT REPLY STATUS ERROR:', error.message));

  return { ok: true };
}

async function remove(idNumber) {
  const result = await Contact.deleteOne({ id: idNumber });
  return result.deletedCount > 0;
}

module.exports = { create, list, findOne, setStatus, reply, remove, cleanForm };
