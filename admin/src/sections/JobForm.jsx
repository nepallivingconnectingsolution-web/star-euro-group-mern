import { useMemo, useRef, useState } from 'react';
import { apiSend, apiUpload } from '../adminApi';
import { LOCATION_COUNTRIES } from '../data/countries';
import { Modal } from '../ui';
import { useToast } from '../toastContext';
import { useAdmin } from '../adminContext';
import CountryCombobox from '../CountryCombobox';

const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES = /\.(jpe?g|png|webp)$/i;

const EMPTY = {
  title: '', country: '', flagEmoji: '', vacancies: 1, salary: '€', hours: '', extras: '',
  experience: '', documents: '', employerInfo: '', deadline: 'Open until filled', status: 'draft'
};

/* the job's fields as the form holds them; the API receives the cleaned version */
function fromJob(job) {
  if (!job) return { ...EMPTY };
  return {
    title: job.title || '',
    country: job.country || '',
    flagEmoji: job.flagEmoji || '',
    vacancies: job.vacancies || 1,
    salary: job.salary || '',
    hours: job.hours || '',
    extras: job.extras || '',
    experience: job.experience || '',
    documents: job.documents || '',
    employerInfo: job.employerInfo || '',
    deadline: job.deadline || '',
    status: job.status || 'draft'
  };
}

function cleanSalary(raw) {
  const value = String(raw || '').trim();
  if (!value || value === '€') return '';
  return /^\d/.test(value) ? `€${value}` : value;
}

export default function JobForm({ job, onClose, onSaved, onDelete }) {
  const toast = useToast();
  const { locations } = useAdmin();
  const [form, setForm] = useState(() => fromJob(job));
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(job?.imageUrl || '');
  const [pendingFile, setPendingFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInput = useRef(null);
  const folderInput = useRef(null);

  /* the country list: the built-in list, plus the saved locations (which win on name) */
  const countryOptions = useMemo(() => {
    const byName = new Map();
    LOCATION_COUNTRIES.forEach(([country, flag]) => byName.set(country.toLowerCase(), { country, flagEmoji: flag }));
    locations.forEach((loc) => byName.set(String(loc.country).toLowerCase(), loc));
    return [...byName.values()].sort((a, b) => a.country.localeCompare(b.country));
  }, [locations]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function chooseImage(file) {
    if (!file) return;
    if (file.size > MAX_IMAGE) {
      toast('Image is too large. Maximum size is 5 MB.', 'error');
      return;
    }
    setPendingFile(file);
    setRemoveImage(false);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }

  function chooseFromFolder(event) {
    const files = Array.from(event.target.files || []).filter((f) => IMAGE_TYPES.test(f.name));
    const file = files[0];
    if (!file) {
      toast('No JPG, PNG or WEBP image was found in that folder.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE) {
      toast('The selected image is larger than 5 MB.', 'error');
      return;
    }
    setPendingFile(file);
    setRemoveImage(false);
    setFileName(files.length > 1 ? `${file.name} (first image from folder)` : file.name);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    setPendingFile(null);
    setRemoveImage(true);
    setFileName('');
    setPreview('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.country) {
      toast('Choose a country from the list.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      country: form.country.trim(),
      flagEmoji: form.flagEmoji.trim(),
      vacancies: Number(form.vacancies) || 1,
      salary: cleanSalary(form.salary),
      hours: form.hours.trim(),
      extras: form.extras.trim(),
      experience: form.experience.trim(),
      documents: form.documents.trim(),
      employerInfo: form.employerInfo.trim(),
      deadline: form.deadline.trim(),
      status: form.status
    };
    try {
      const saved = job
        ? await apiSend(`/jobs/${encodeURIComponent(job.id)}`, 'PUT', payload)
        : await apiSend('/jobs', 'POST', payload);
      const jobId = saved?.id || job?.id;
      try {
        if (pendingFile && jobId) {
          const data = new FormData();
          data.append('image', pendingFile);
          await apiUpload(`/jobs/${encodeURIComponent(jobId)}/image`, data);
        } else if (removeImage && jobId) {
          await apiSend(`/jobs/${encodeURIComponent(jobId)}/image`, 'DELETE');
        }
      } catch (imageErr) {
        toast(imageErr.message || 'Job saved, but the photo could not be updated.', 'error');
      }
      toast(job ? 'Job updated successfully.' : 'Job created successfully.');
      onSaved();
    } catch (err) {
      toast(err.message || 'Could not save job.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      title={job ? 'Edit Job' : 'Create New Job'}
      onClose={onClose}
      footer={
        <>
          {job && (
            <button type="button" className="btn btn-danger" onClick={onDelete}>
              Delete Job
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="job-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Job'}
          </button>
        </>
      }
    >
      <form id="job-form" onSubmit={submit}>
        <div className="form-section">
          <div className="form-section-title">Basic Information</div>
          <div className="form-row">
            <div>
              <label>Job Title</label>
              <input type="text" value={form.title} onChange={set('title')} placeholder="ARC Welder" required />
            </div>
            <div>
              <label>Country</label>
              <CountryCombobox
                options={countryOptions}
                value={form.country}
                required
                onChange={(country, flagEmoji) => setForm((f) => ({ ...f, country, flagEmoji: flagEmoji || f.flagEmoji }))}
              />
              <span className="field-help">Managed under Locations in the sidebar.</span>
            </div>
          </div>
          <div className="form-row">
            <div>
              <label>Country Flag</label>
              <input type="text" value={form.flagEmoji} onChange={set('flagEmoji')} placeholder="🇬🇷" />
            </div>
            <div>
              <label>Number of Vacancies</label>
              <input type="number" min={1} value={form.vacancies} onChange={set('vacancies')} />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-title">Job Photo</div>
          <div className="job-image-uploader">
            <div className="job-image-preview" style={{ backgroundImage: preview ? `url('${preview}')` : 'none' }}>
              {!preview && <span>No photo yet</span>}
            </div>
            <div className="job-image-actions">
              <button type="button" className="btn btn-ghost btn-small" onClick={() => fileInput.current.click()}>Upload from file</button>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => folderInput.current.click()}>Upload from folder</button>
              <input ref={fileInput} type="file" hidden accept="image/png, image/jpeg, image/webp"
                onChange={(e) => { chooseImage(e.target.files?.[0]); e.target.value = ''; }} />
              <input ref={folderInput} type="file" hidden accept="image/png, image/jpeg, image/webp" webkitdirectory="" directory="" multiple
                onChange={(e) => { chooseFromFolder(e); e.target.value = ''; }} />
              {preview && <button type="button" className="btn btn-ghost btn-small" onClick={removePhoto}>Remove Photo</button>}
              <span className="job-image-filename">{fileName}</span>
            </div>
          </div>
          <span className="field-help">JPG, PNG or WEBP, up to 5&nbsp;MB. This photo shows on the job listing and job detail page.</span>
        </div>

        <div className="form-section">
          <div className="form-section-title">Job Offer</div>
          <div className="form-row">
            <div>
              <label>Salary</label>
              <input type="text" value={form.salary} onChange={set('salary')} placeholder="€1,000+" />
            </div>
            <div>
              <label>Working Hours</label>
              <input type="text" value={form.hours} onChange={set('hours')} placeholder="8 hours/day" />
            </div>
          </div>
          <div className="full">
            <label>Benefits / Extras</label>
            <input type="text" value={form.extras} onChange={set('extras')} placeholder="Accommodation • Food • Transportation" />
            <span className="field-help">Separate multiple benefits with •</span>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-title">Requirements</div>
          <div className="full">
            <label>Experience Required</label>
            <input type="text" value={form.experience} onChange={set('experience')} placeholder="2+ years experience" />
          </div>
          <div className="full">
            <label>Documents Required</label>
            <input type="text" value={form.documents} onChange={set('documents')} placeholder="Passport • Experience Certificate" />
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-title">Employer</div>
          <div className="full">
            <label>Employer Information</label>
            <textarea rows={4} value={form.employerInfo} onChange={set('employerInfo')}
              placeholder="Company information, employer details, workplace information..." />
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-title">Publishing</div>
          <div className="form-row">
            <div>
              <label>Application Deadline</label>
              <input type="text" value={form.deadline} onChange={set('deadline')} placeholder="Open until filled" />
            </div>
            <div>
              <label>Job Status</label>
              <select value={form.status} onChange={set('status')}>
                <option value="published">Published — visible on website</option>
                <option value="draft">Draft — hidden from website</option>
                <option value="closed">Closed — no longer accepting</option>
                <option value="archived">Archived — stored internally</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
