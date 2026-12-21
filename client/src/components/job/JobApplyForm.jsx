import { useState } from 'react';
import { sendApplication } from '../../services/api/publicApi';
import { useNotice } from '../../context/noticeContext';

/* the application form in the job's side panel: details and documents, sent to the server */
export default function JobApplyForm({ jobId }) {
  const [sent, setSent] = useState(false);
  const notify = useNotice();
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = 'Submitting...'; }
    try {
      await sendApplication(new FormData(form));
      form.reset();
      setSent(true);
      notify({ tone: 'success', title: 'Application submitted', message: 'Your application has been submitted successfully.' });
    } catch (error) {
      notify({ tone: 'error', message: error.message || 'There was an issue submitting your application. Please try again.' });
    } finally {
      if (button) { button.disabled = false; button.textContent = 'SUBMIT APPLICATION →'; }
    }
  };

  return (
    <>
      <form id="apply-form" onSubmit={submit}>
        <input type="hidden" name="jobId" value={jobId || ''} />
        <div className="form-group"><label>Full Name</label><input type="text" name="fullName" required /></div>
        <div className="form-group"><label>Phone / WhatsApp</label><input type="tel" name="phone" required /></div>
        <div className="form-group"><label>Email</label><input type="email" name="email" required /></div>
        <div className="form-group"><label>Passport Number</label><input type="text" name="passport" required /></div>
        <div className="form-group"><label>CV (PDF/DOC)</label><input type="file" name="cv" accept=".pdf,.doc,.docx" required /></div>
        <div className="form-group"><label>Experience Certificate</label><input type="file" name="experienceCertificate" accept=".pdf,.doc,.docx,image/*" /></div>
        <div className="form-group"><label>Photo</label><input type="file" name="photo" accept="image/*" /></div>
        <div className="form-group"><label>Working Video (if required)</label><input type="file" name="workingVideo" accept="video/*" /></div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>SUBMIT APPLICATION →</button>
      </form>
      <div className="form-success" id="apply-success" style={sent ? { display: 'block' } : undefined}>
        Thank you — your application has been received. Our team will be in touch if shortlisted.
      </div>
    </>
  );
}
