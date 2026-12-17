import { useEffect, useMemo, useRef, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { LOCATION_COUNTRIES, flagFromCountry } from '../data/countries';
import { useAdmin } from '../adminContext';
import { Modal } from '../ui';
import { useToast } from '../toastContext';
import { ImageField, MediaThumb } from '../MediaParts';
import { uploadMedia } from '../adminMedia';

/* the fields that can be translated, with their labels */
const TRANS_FIELDS = [
  ['displayName', 'Title (country name)', 'input'],
  ['specialty', 'Specialty', 'input'],
  ['cardSummary', 'Card description', 'textarea'],
  ['overview', 'Overview', 'textarea'],
  ['industries', 'Industries (one per line)', 'textarea'],
  ['requirements', 'Requirements (one per line)', 'textarea'],
  ['benefits', 'Benefits (one per line)', 'textarea'],
  ['visaProcess', 'Visa & recruitment process', 'textarea'],
  ['salaryInfo', 'Salary', 'input'],
  ['address', 'Address', 'input']
];

const flagUrl = (flag, size = 80) => {
  const chars = [...String(flag || '').trim()];
  if (chars.length !== 2) return '';
  const letters = chars.map((ch) => {
    const p = ch.codePointAt(0) - 127397;
    return p >= 65 && p <= 90 ? String.fromCharCode(p) : '';
  }).join('');
  return letters.length === 2 ? `https://flagcdn.com/h${size}/${letters.toLowerCase()}.png` : '';
};

const fromLocation = (loc) => ({
  country: loc?.country || '',
  email: loc?.email || '',
  phone: loc?.phone || '',
  specialty: loc?.specialty || '',
  displayName: loc?.displayName || '',
  imageUrl: loc?.imageUrl || '',
  cardSummary: loc?.cardSummary || '',
  bannerUrl: loc?.bannerUrl || '',
  overview: loc?.overview || '',
  industries: loc?.industries || '',
  requirements: loc?.requirements || '',
  benefits: loc?.benefits || '',
  visaProcess: loc?.visaProcess || '',
  salaryInfo: loc?.salaryInfo || '',
  website: loc?.website || '',
  address: loc?.address || '',
  displayOrder: loc?.displayOrder ?? 0,
  isActive: loc ? Boolean(loc.isActive) : true
});

export default function LocationForm({ location, onClose, onSaved, onDelete }) {
  const toast = useToast();
  const { locations } = useAdmin();
  const [form, setForm] = useState(() => fromLocation(location));
  const [gallery, setGallery] = useState(() => (Array.isArray(location?.gallery) ? [...location.gallery] : []));
  const [videos, setVideos] = useState(() => (Array.isArray(location?.videos) ? [...location.videos] : []));
  const [videoLink, setVideoLink] = useState('');
  const [extras, setExtras] = useState(() => (Array.isArray(location?.extraSections)
    ? location.extraSections.map((s) => ({ title: s.title || '', body: s.body || '', media: Array.isArray(s.media) ? [...s.media] : [] }))
    : []));
  const [translations, setTranslations] = useState(() => JSON.parse(JSON.stringify(location?.translations || {})));
  const [transLangs, setTransLangs] = useState([]);
  const [activeLang, setActiveLang] = useState('');
  const [saving, setSaving] = useState(false);
  const galleryInput = useRef(null);
  const videoInput = useRef(null);
  const extraInput = useRef(null);
  const pendingExtra = useRef(-1);

  /* countries not used by another location */
  const countryOptions = useMemo(() => {
    const taken = new Set(locations.filter((l) => String(l.id) !== String(location?.id)).map((l) => String(l.country).toLowerCase()));
    return LOCATION_COUNTRIES.filter(([name]) => !taken.has(name.toLowerCase()));
  }, [locations, location]);

  useEffect(() => {
    apiGet('/languages/admin/all')
      .then((rows) => {
        const list = (rows || []).filter((l) => l.isActive && l.code !== 'en');
        setTransLangs(list);
        setActiveLang((current) => current || list[0]?.code || '');
      })
      .catch(() => setTransLangs([]));
  }, []);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const flag = flagFromCountry(form.country);
  const flagImg = form.country ? flagUrl(flag, 80) : '';

  /* translations for the active language */
  const tr = translations[activeLang] || {};
  const activeMeta = transLangs.find((l) => l.code === activeLang);
  const dir = activeMeta?.dir === 'rtl' ? 'rtl' : undefined;

  function setTrans(key, value) {
    setTranslations((all) => ({ ...all, [activeLang]: { ...(all[activeLang] || {}), [key]: value } }));
  }

  function setTransSection(index, key, value) {
    setTranslations((all) => {
      const entry = { ...(all[activeLang] || {}) };
      const sections = Array.isArray(entry.extraSections) ? [...entry.extraSections] : [];
      while (sections.length <= index) sections.push({ title: '', body: '' });
      sections[index] = { ...sections[index], [key]: value };
      entry.extraSections = sections;
      return { ...all, [activeLang]: entry };
    });
  }

  function updateExtra(index, patch) {
    setExtras((list) => list.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function removeExtra(index) {
    setExtras((list) => list.filter((_, i) => i !== index));
    setTranslations((all) => {
      const next = {};
      Object.entries(all).forEach(([code, entry]) => {
        next[code] = entry && Array.isArray(entry.extraSections)
          ? { ...entry, extraSections: entry.extraSections.filter((_, i) => i !== index) }
          : entry;
      });
      return next;
    });
  }

  async function addGalleryFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    toast('Uploading photos…');
    try {
      const urls = await uploadMedia(files);
      setGallery((g) => [...g, ...urls]);
      toast('Photos uploaded.');
    } catch (err) {
      toast(err.message || 'Could not upload photos.', 'error');
    }
  }

  async function addVideoFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    toast('Uploading videos… this can take a while for large files.');
    try {
      const urls = await uploadMedia(files);
      setVideos((v) => [...v, ...urls]);
      toast('Videos uploaded.');
    } catch (err) {
      toast(err.message || 'Could not upload videos.', 'error');
    }
  }

  function addVideoLink() {
    const value = videoLink.trim();
    if (!value) return;
    if (!/^https?:\/\//i.test(value)) {
      toast('Paste a full link starting with https://', 'error');
      return;
    }
    setVideos((v) => [...v, value]);
    setVideoLink('');
  }

  async function addExtraMedia(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    const index = pendingExtra.current;
    pendingExtra.current = -1;
    if (!files.length || index < 0) return;
    toast('Uploading…');
    try {
      const urls = await uploadMedia(files);
      setExtras((list) => list.map((s, i) => (i === index ? { ...s, media: [...s.media, ...urls] } : s)));
      toast('Uploaded.');
    } catch (err) {
      toast(err.message || 'Could not upload files.', 'error');
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const payload = {
      country: form.country.trim(),
      flagEmoji: flagFromCountry(form.country.trim()),
      email: form.email.trim(),
      phone: form.phone.trim(),
      specialty: form.specialty.trim(),
      displayName: form.displayName.trim(),
      imageUrl: form.imageUrl.trim(),
      cardSummary: form.cardSummary.trim(),
      bannerUrl: form.bannerUrl.trim(),
      overview: form.overview.trim(),
      industries: form.industries.trim(),
      requirements: form.requirements.trim(),
      benefits: form.benefits.trim(),
      visaProcess: form.visaProcess.trim(),
      salaryInfo: form.salaryInfo.trim(),
      website: form.website.trim(),
      address: form.address.trim(),
      gallery,
      videos,
      extraSections: extras.filter((s) => s.title.trim() || s.body.trim() || (s.media && s.media.length)),
      translations,
      displayOrder: Number(form.displayOrder) || 0,
      isActive: form.isActive
    };
    try {
      if (location) {
        await apiSend(`/locations/${encodeURIComponent(location.id)}`, 'PUT', payload);
      } else {
        await apiSend('/locations', 'POST', payload);
      }
      toast(location ? 'Location updated successfully.' : 'Location created successfully.');
      onSaved();
    } catch (err) {
      toast(err.message || 'Could not save location.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      title={location ? 'Edit Location' : 'New Location'}
      onClose={onClose}
      footer={
        <>
          {location && <button type="button" className="btn btn-danger" onClick={onDelete}>Delete Location</button>}
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="location-form" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Location'}</button>
        </>
      }
    >
      <form id="location-form" onSubmit={submit}>
        <div className="form-section">
          <div className="form-section-title">Location Details</div>
          <div className="form-row">
            <div>
              <label>Country</label>
              <select value={form.country} required onChange={(e) => set('country', e.target.value)}>
                <option value="">Select a country...</option>
                {countryOptions.map(([name, f]) => <option key={name} value={name}>{f} {name}</option>)}
                {form.country && !countryOptions.some(([n]) => n === form.country) && <option value={form.country}>{form.country}</option>}
              </select>
              <span className="field-help">Choose the country. Its official flag emoji is added automatically.</span>
            </div>
            <div>
              <label>Flag</label>
              <div style={{ minHeight: 46, border: '1px solid #ddd', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 14px', background: '#fff' }}>
                {flagImg ? <img src={flagImg} alt={`${form.country} flag`} style={{ width: 40, height: 28, objectFit: 'cover' }} /> : <span style={{ fontSize: 26 }}>🌐</span>}
                <span>{form.country || 'No country selected'}</span>
              </div>
            </div>
          </div>
          <div className="form-row">
            <div><label>Email</label><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
            <div><label>Phone</label><input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div><label>Specialty</label><input type="text" value={form.specialty} onChange={(e) => set('specialty', e.target.value)} /></div>
            <div><label>Display Name</label><input type="text" value={form.displayName} onChange={(e) => set('displayName', e.target.value)} /></div>
          </div>
          <ImageField label="Card Image" value={form.imageUrl} onChange={(v) => set('imageUrl', v)} />
          <div>
            <label>Card Description</label>
            <textarea className="admin-textarea" style={{ minHeight: 100, width: '100%', boxSizing: 'border-box' }} value={form.cardSummary} onChange={(e) => set('cardSummary', e.target.value)}
              placeholder="Short paragraph shown on the country card, e.g. Choose Greece with STAR GROUP for reliable recruitment..." />
          </div>
          <ImageField label="Banner Image" value={form.bannerUrl} onChange={(v) => set('bannerUrl', v)} />
        </div>

        <div className="form-section">
          <div className="form-section-title">Country Page</div>
          <div><label>Overview</label>
            <textarea className="admin-textarea" style={{ minHeight: 130, width: '100%', boxSizing: 'border-box' }} value={form.overview} onChange={(e) => set('overview', e.target.value)}
              placeholder="Describe this destination, the job market, employers, lifestyle... (leave a blank line for a new paragraph)" />
          </div>
          <div><label>Industries</label>
            <textarea className="admin-textarea" style={{ minHeight: 90, width: '100%', boxSizing: 'border-box' }} value={form.industries} onChange={(e) => set('industries', e.target.value)}
              placeholder={'One per line, e.g.\nConstruction\nHospitality\nHealthcare'} />
          </div>
          <div className="form-row">
            <div><label>Requirements</label>
              <textarea className="admin-textarea" style={{ minHeight: 110, width: '100%', boxSizing: 'border-box' }} value={form.requirements} onChange={(e) => set('requirements', e.target.value)}
                placeholder={'One per line, e.g.\nValid passport\n2+ years experience'} />
            </div>
            <div><label>Benefits</label>
              <textarea className="admin-textarea" style={{ minHeight: 110, width: '100%', boxSizing: 'border-box' }} value={form.benefits} onChange={(e) => set('benefits', e.target.value)}
                placeholder={'One per line, e.g.\nAccommodation provided\nHealth insurance'} />
            </div>
          </div>
          <div><label>Visa &amp; Recruitment Process</label>
            <textarea className="admin-textarea" style={{ minHeight: 110, width: '100%', boxSizing: 'border-box' }} value={form.visaProcess} onChange={(e) => set('visaProcess', e.target.value)}
              placeholder="Explain the steps, timeline and documents needed..." />
          </div>
          <div className="form-row">
            <div><label>Salary</label><input type="text" value={form.salaryInfo} onChange={(e) => set('salaryInfo', e.target.value)} placeholder="e.g. €900 – €1,400 / month" /></div>
            <div><label>Website</label><input type="text" value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://example.com" /></div>
          </div>
          <div><label>Address</label><input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Street, city, country" /></div>
        </div>

        <div className="form-section">
          <div className="form-section-title">Photos &amp; Videos</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            {gallery.length ? gallery.map((url, i) => <MediaThumb key={`${url}-${i}`} url={url} onRemove={() => setGallery((g) => g.filter((_, j) => j !== i))} />) : <span className="field-help">No gallery photos yet.</span>}
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => galleryInput.current.click()}>⬆ Add Photos</button>
          <input ref={galleryInput} type="file" accept="image/*" multiple hidden onChange={addGalleryFiles} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '14px 0 10px' }}>
            {videos.length ? videos.map((url, i) => <MediaThumb key={`${url}-${i}`} url={url} onRemove={() => setVideos((v) => v.filter((_, j) => j !== i))} />) : <span className="field-help">No videos yet.</span>}
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => videoInput.current.click()}>⬆ Upload Videos</button>
          <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" multiple hidden onChange={addVideoFiles} />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input type="text" value={videoLink} onChange={(e) => setVideoLink(e.target.value)} placeholder="…or paste a YouTube / Vimeo link" style={{ flex: 1 }} />
            <button type="button" className="btn btn-ghost" onClick={addVideoLink}>+ Add Link</button>
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-title">Extra Topics</div>
          {extras.map((section, index) => (
            <div key={index} style={{ border: '1px solid #e5dfdb', borderRadius: 12, padding: 12, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input type="text" value={section.title} placeholder="Topic heading (e.g. What STAR GROUP did in Greece)" style={{ flex: 1 }}
                  onChange={(e) => updateExtra(index, { title: e.target.value })} />
                <button type="button" className="btn btn-danger" onClick={() => removeExtra(index)}>Remove</button>
              </div>
              <textarea className="admin-textarea" style={{ minHeight: 110, width: '100%', boxSizing: 'border-box' }} value={section.body}
                placeholder="Body text… (leave a blank line for a new paragraph)" onChange={(e) => updateExtra(index, { body: e.target.value })} />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10, alignItems: 'center' }}>
                {section.media.map((url, mi) => (
                  <MediaThumb key={`${url}-${mi}`} url={url}
                    onRemove={() => updateExtra(index, { media: section.media.filter((_, j) => j !== mi) })} />
                ))}
                <button type="button" className="btn btn-ghost" onClick={() => { pendingExtra.current = index; extraInput.current.click(); }}>⬆ Add photos / videos</button>
              </div>
            </div>
          ))}
          <button type="button" className="btn btn-ghost" onClick={() => setExtras((list) => [...list, { title: '', body: '', media: [] }])}>+ Add Topic</button>
          <input ref={extraInput} type="file" accept="image/*,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" multiple hidden onChange={addExtraMedia} />
        </div>

        <div className="form-section">
          <div className="form-section-title">🌐 Translations of this location</div>
          <span className="field-help" style={{ display: 'block', marginBottom: 8 }}>
            Write the text above in other languages. Whatever you leave empty is shown in English. Languages come from the Languages page.
          </span>
          {!transLangs.length && <span className="field-help">Add more languages on the Languages page to translate this location.</span>}
          {transLangs.length > 0 && (
            <>
              <select value={activeLang} onChange={(e) => setActiveLang(e.target.value)} style={{ marginBottom: 12, maxWidth: 320 }}>
                {transLangs.map((l) => <option key={l.code} value={l.code}>{l.nativeName} ({l.name})</option>)}
              </select>
              {TRANS_FIELDS.map(([key, label, kind]) => (
                <div key={key} style={{ marginBottom: 10 }}>
                  <label>{label}</label>
                  {kind === 'textarea'
                    ? <textarea dir={dir} className="admin-textarea" style={{ minHeight: 80, width: '100%', boxSizing: 'border-box' }} value={tr[key] || ''} onChange={(e) => setTrans(key, e.target.value)} />
                    : <input dir={dir} type="text" value={tr[key] || ''} onChange={(e) => setTrans(key, e.target.value)} />}
                </div>
              ))}
              {extras.length > 0 && <label>Topics</label>}
              {extras.map((section, index) => {
                const t = (tr.extraSections && tr.extraSections[index]) || {};
                return (
                  <div key={index} style={{ border: '1px dashed #d8cfc9', borderRadius: 10, padding: 10, marginBottom: 10 }}>
                    <div className="field-help" style={{ marginBottom: 6 }}>Topic {index + 1}: <b>{section.title || '(no heading)'}</b></div>
                    <input dir={dir} type="text" value={t.title || ''} placeholder="Heading in this language" style={{ marginBottom: 8 }}
                      onChange={(e) => setTransSection(index, 'title', e.target.value)} />
                    <textarea dir={dir} className="admin-textarea" style={{ minHeight: 80, width: '100%', boxSizing: 'border-box' }} value={t.body || ''}
                      placeholder="Body text in this language" onChange={(e) => setTransSection(index, 'body', e.target.value)} />
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div className="form-section">
          <div className="form-row">
            <div>
              <label>Display Order</label>
              <input type="number" min={0} value={form.displayOrder} onChange={(e) => set('displayOrder', e.target.value)} />
            </div>
            <div>
              <label>Status</label>
              <select value={form.isActive ? '1' : '0'} onChange={(e) => set('isActive', e.target.value === '1')}>
                <option value="1">Active (visible on website)</option>
                <option value="0">Inactive (hidden)</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
