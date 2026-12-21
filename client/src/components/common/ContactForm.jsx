import { useState } from 'react';
import { sendContact } from '../../services/api/publicApi';
import { useNotice } from '../../context/noticeContext';

const EMPTY = { fullName: '', email: '', company: '', role: 'Employer', message: '' };

/* the "Contact us for recruiting services" form, shared by the home and contact pages */
export default function ContactForm({ title, note1, note2, country = '' }) {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const notify = useNotice();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await sendContact({ ...form, country });
      setForm(EMPTY);
      setSent(true);
    } catch (error) {
      notify({ tone: 'error', message: error.message || 'There was an issue sending your message. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="gt-wrap">
      {title && <h2 className="gt-heading">{title}</h2>}
      <form className="gt-form" onSubmit={submit}>
        <label className="gt-field">
          <span>Full Name</span>
          <input type="text" name="fullName" value={form.fullName} onChange={change} required />
        </label>
        <label className="gt-field">
          <span>Email address</span>
          <input type="email" name="email" value={form.email} onChange={change} required />
        </label>
        <label className="gt-field">
          <span>Company</span>
          <input type="text" name="company" value={form.company} onChange={change} />
        </label>
        <div className="gt-field">
          <span>Which best describes you?</span>
          <div className="gt-radios">
            <label><input type="radio" name="role" value="Employer" checked={form.role === 'Employer'} onChange={change} /> Employer</label>
            <label><input type="radio" name="role" value="Candidate" checked={form.role === 'Candidate'} onChange={change} /> Candidate</label>
          </div>
        </div>
        <label className="gt-field">
          <span>How can we help?</span>
          <textarea name="message" rows="6" value={form.message} onChange={change} required />
        </label>
        {note1 && <p className="gt-note">{note1}</p>}
        {note2 && <p className="gt-note">{note2}</p>}
        <button type="submit" className="gt-btn" disabled={sending}>
          {sending ? 'Sending...' : 'Get in Touch'}
        </button>
        {sent && <div className="gt-success" style={{ display: 'block' }}>Thank you — your message has been received. Our team will be in touch shortly.</div>}
      </form>
    </div>
  );
}
