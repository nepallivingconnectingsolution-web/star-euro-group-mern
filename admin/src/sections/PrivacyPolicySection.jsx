import { useEffect, useState } from 'react';
import { apiGet, apiSend, siteUrl } from '../adminApi';
import { useAdmin } from '../adminContext';
import { moved } from '../cms/cmsHelpers';
import { ImageField } from '../MediaParts';
import { useToast } from '../toastContext';

const formatToday = () => `Last updated: ${new Date().toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})}`;

const DEFAULT_POLICY = {
  eyebrow: 'PRIVACY POLICY',
  title: 'Privacy Policy',
  updated: formatToday(),
  heroImage: '',
  note: 'STAR GROUP is committed to protecting the privacy and personal data of every candidate, employer, and visitor.',
  sections: [
    {
      heading: '1. Who We Are',
      body: 'STAR GROUP is an international recruitment agency connecting skilled professionals with employers across Europe and the Middle East.'
    },
    {
      heading: '2. Information We Collect',
      body: 'We collect information you provide directly when applying for jobs or contacting us:\n- Full name, email address, phone number, and country\n- CV, resume, certificates, photos, and working videos\n- Messages and employer recruitment enquiries'
    },
    {
      heading: '3. How We Use Your Information',
      body: 'Your personal data is used strictly to:\n- Match candidates with suitable employment opportunities\n- Communicate regarding applications, interviews, and visa processes\n- Respond to employer and partner enquiries'
    },
    {
      heading: '4. Data Retention & Security',
      body: 'We store candidate and enquiry records securely and retain them only for as long as necessary to fulfill recruitment purposes or comply with legal obligations.'
    },
    {
      heading: '5. Your Rights',
      body: 'You may request access to, correction of, or deletion of your personal data at any time by contacting our team through the Contact page.'
    }
  ]
};

const slugOf = (name) => String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const draftKey = (country) => `sg_privacy_draft_${country || 'master'}`;

function readDraft(country) {
  try {
    const raw = sessionStorage.getItem(draftKey(country));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeDraft(country, value) {
  try {
    sessionStorage.setItem(draftKey(country), JSON.stringify(value));
  } catch { /* ignore */ }
}

function clearDraft(country) {
  try {
    sessionStorage.removeItem(draftKey(country));
  } catch { /* ignore */ }
}

export default function PrivacyPolicySection() {
  const toast = useToast();
  const { country, countryName } = useAdmin();
  const [data, setData] = useState(() => {
    const draft = readDraft(country);
    return draft && Array.isArray(draft.sections) ? draft : null;
  });
  const [dirty, setDirty] = useState(() => {
    const draft = readDraft(country);
    return Boolean(draft && Array.isArray(draft.sections));
  });
  const [saving, setSaving] = useState(false);

  function loadFromServer() {
    apiGet('/content/privacy-policy', { country })
      .then((res) => {
        const legacy = (res && res.legacyContent) || {};
        if (Object.keys(legacy).length) {
          setData({
            eyebrow: legacy.eyebrow ?? DEFAULT_POLICY.eyebrow,
            title: legacy.title ?? DEFAULT_POLICY.title,
            updated: legacy.updated || formatToday(),
            heroImage: legacy.heroImage ?? '',
            note: legacy.note ?? '',
            sections: Array.isArray(legacy.sections) ? legacy.sections : DEFAULT_POLICY.sections
          });
        } else {
          setData({ ...DEFAULT_POLICY, sections: DEFAULT_POLICY.sections.map((s) => ({ ...s })) });
        }
        setDirty(false);
      })
      .catch((err) => toast(err.message || 'Could not load Privacy Policy.', 'error'));
  }

  useEffect(() => {
    const draft = readDraft(country);
    if (!draft || !Array.isArray(draft.sections)) loadFromServer();
  }, [country]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return <p className="admin-empty">Loading...</p>;

  const updateData = (updater) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeDraft(country, next);
      return next;
    });
    setDirty(true);
  };

  const setField = (key, value) => updateData((d) => ({ ...d, [key]: value }));
  const setSection = (index, key, value) => updateData((d) => ({
    ...d,
    sections: d.sections.map((s, i) => (i === index ? { ...s, [key]: value } : s))
  }));
  const addSection = () => updateData((d) => ({
    ...d,
    sections: [...d.sections, { heading: `${d.sections.length + 1}. New Section`, body: '' }]
  }));
  const removeSection = (index) => updateData((d) => ({
    ...d,
    sections: d.sections.filter((_, i) => i !== index)
  }));
  const moveSection = (index, dir) => updateData((d) => ({
    ...d,
    sections: moved(d.sections, index, dir)
  }));

  async function save() {
    setSaving(true);
    try {
      const payload = { ...data, updated: formatToday() };
      await apiSend('/content/privacy-policy', 'PUT', { legacyContent: payload }, { country });
      clearDraft(country);
      setData(payload);
      setDirty(false);
      toast('Privacy Policy saved. Changes are live on the website.');
    } catch (err) {
      toast(err.message || 'Could not save Privacy Policy.', 'error');
    } finally {
      setSaving(false);
    }
  }

  const viewPath = countryName ? `/${slugOf(countryName)}/privacy-policy` : '/privacy-policy';

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Privacy Policy</h1>
          <p>
            Customize the Privacy Policy page for {countryName ? <strong>{countryName}</strong> : <strong>the Master Website</strong>}.
            {dirty && <span style={{ marginLeft: 8, color: '#a15c07', fontWeight: 600 }}>• Unsaved draft</span>}
          </p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={() => { clearDraft(country); loadFromServer(); }}>↻ Reload</button>
          <a className="website-button" href={siteUrl(viewPath)} target="_blank" rel="noreferrer">View Page ↗</a>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => updateData({ ...DEFAULT_POLICY, sections: DEFAULT_POLICY.sections.map((s) => ({ ...s })) })}
          >
            Reset Template
          </button>
          <button className="btn btn-primary" type="button" onClick={save} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 12 }}>Page Header</h3>
        <div className="form-row">
          <div>
            <label>Breadcrumb Label</label>
            <input type="text" value={data.eyebrow || ''} onChange={(e) => setField('eyebrow', e.target.value)} placeholder="PRIVACY POLICY" />
          </div>
          <div>
            <label>Page Title</label>
            <input type="text" value={data.title || ''} onChange={(e) => setField('title', e.target.value)} placeholder="Privacy Policy" />
          </div>
          <div>
            <label>Last Updated (Auto-updated on Save)</label>
            <input type="text" value={data.updated || formatToday()} readOnly style={{ background: '#f5f2ee', color: '#6b6460' }} />
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <ImageField
            label="Header Background Image (optional)"
            value={data.heroImage || ''}
            onChange={(val) => setField('heroImage', val)}
            help="Leave empty to use the default burgundy legal header."
          />
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 12 }}>Summary Highlight Note</h3>
        <textarea
          className="admin-textarea"
          value={data.note || ''}
          onChange={(e) => setField('note', e.target.value)}
          placeholder="Optional highlighted callout box shown at the top of the policy..."
        />
      </div>

      <div className="panel-card panel-card-pad">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ margin: 0 }}>Policy Sections ({data.sections.length})</h3>
            <span style={{ fontSize: 12, color: '#6b6460' }}>
              Each section automatically appears in the sticky Table of Contents. Start lines with <code>- </code> for bullet points.
            </span>
          </div>
          <button type="button" className="btn btn-primary btn-small" onClick={addSection}>+ Add Section</button>
        </div>

        {data.sections.map((sec, index) => (
          <div
            key={index}
            style={{
              padding: 16,
              border: '1px solid #e7e1dc',
              borderRadius: 12,
              background: '#fcfaf8',
              marginBottom: 12
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 13, color: '#7a2634' }}>Section {index + 1}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-ghost btn-small" disabled={index === 0} onClick={() => moveSection(index, -1)}>↑ Up</button>
                <button type="button" className="btn btn-ghost btn-small" disabled={index === data.sections.length - 1} onClick={() => moveSection(index, 1)}>↓ Down</button>
                <button type="button" className="btn btn-danger btn-small" onClick={() => removeSection(index)}>Delete</button>
              </div>
            </div>
            <div style={{ marginBottom: 10 }}>
              <label>Section Heading</label>
              <input
                type="text"
                value={sec.heading || ''}
                onChange={(e) => setSection(index, 'heading', e.target.value)}
                placeholder="e.g. 1. Who We Are"
              />
            </div>
            <div>
              <label>Section Content</label>
              <textarea
                className="admin-textarea"
                style={{ minHeight: 110 }}
                value={sec.body || ''}
                onChange={(e) => setSection(index, 'body', e.target.value)}
                placeholder="Write paragraphs here. Start a line with '- ' for a bullet list item."
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
