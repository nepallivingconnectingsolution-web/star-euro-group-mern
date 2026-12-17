import { useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { useAdmin } from '../adminContext';
import { Bind, ListEditor, PageHeader } from '../cms/CmsParts';
import { useCmsPage } from '../cms/useCmsPage';
import { getPath, setPath } from '../cms/cmsHelpers';
import { ImageField } from '../MediaParts';
import { useToast } from '../toastContext';

/* icons offered for contact details and milestones */
const ICONS = [
  ['', 'No icon'], ['hourglass', 'Hourglass (start / founding)'], ['chart', 'Growth chart'], ['handshake', 'Handshake (clients)'],
  ['award', 'Award / certificate'], ['users', 'Team / people'], ['globe', 'Globe / international'], ['building', 'Company / office'], ['shield', 'Approved / licensed']
];
const INFO_ICONS = [['auto', 'Automatic'], ...ICONS.slice(1)];

const VISIBILITY = [['hero', 'Top banner'], ['intro', 'Intro / story section'], ['form', 'Contact form'], ['phone', 'Phone field in form'], ['info', 'Contact details list']];

export default function ContactPageSection() {
  const toast = useToast();
  const { country } = useAdmin();
  const { data, setData, loading } = useCmsPage('contact');
  const [saving, setSaving] = useState(false);
  if (loading || !data) return <p className="admin-empty">Loading...</p>;

  const list = (path) => ({ items: getPath(data, path) || [], setItems: (v) => setData(setPath(data, path, v)) });
  const bind = (path, extra = {}) => ({ data, setData, path, ...extra });

  /* saves the page, then keeps Page Settings in step (hero image, phone, WhatsApp, footer, social links) */
  async function onSave() {
    setSaving(true);
    const payload = {
      ...data,
      global: { ...(data.global || {}), whatsapp: String(getPath(data, 'global.whatsapp') || '').replace(/\D/g, '') }
    };
    try {
      await apiSend('/content/contact', 'PUT', { content: JSON.stringify(payload) }, { country });
    } catch (err) {
      toast(err.message || 'Could not save Contact page content.', 'error');
      setSaving(false);
      return;
    }
    try {
      const settingsResponse = await apiGet('/content/settings');
      let extras = settingsResponse?.settings?.pageExtras || {};
      if (typeof extras === 'string') {
        try { extras = JSON.parse(extras); } catch { extras = {}; }
      }
      extras = extras && typeof extras === 'object' ? extras : {};
      extras.global = { ...(extras.global || {}), ...payload.global, ...payload.social };
      extras.pages = { ...(extras.pages || {}) };
      extras.pages.contact = { ...(extras.pages.contact || {}) };
      extras.pages.contact.hero = { type: 'image', url: payload.hero?.backgroundImage || '' };
      await apiSend('/content/settings', 'PUT', { settings: { pageExtras: JSON.stringify(extras) } });
      toast('Contact page saved. Public website updated.');
    } catch (err) {
      console.warn('Contact Page saved, but Page Settings sync failed:', err);
      toast('Contact page saved, but Page Settings could not be updated.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-view">
      <PageHeader title="Contact Page" text="Edit the Contact page: the banner, the form, the contact details and the company links."
        onSave={onSave} onRefresh={() => window.location.reload()} saving={saving} />

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Top Banner</h3>
        <div className="form-row">
          <Bind {...bind('hero.breadcrumb', { label: 'Breadcrumb' })} />
          <Bind {...bind('hero.eyebrow', { label: 'Eyebrow Text' })} />
        </div>
        <Bind {...bind('hero.title', { label: 'Title' })} />
        <Bind {...bind('hero.description', { label: 'Description', kind: 'textarea' })} />
        <ImageField label="Background image" value={getPath(data, 'hero.backgroundImage') || ''} onChange={(v) => setData(setPath(data, 'hero.backgroundImage', v))} />
        <Bind {...bind('hero.backgroundPosition', { label: 'Background position', placeholder: 'center center' })} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Intro</h3>
        <div className="form-row">
          <Bind {...bind('intro.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('intro.title', { label: 'Title' })} />
        </div>
        <Bind {...bind('intro.description', { label: 'Description', kind: 'textarea' })} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Timeline</h3>
        <label>Show the timeline</label>
        <select value={getPath(data, 'timeline.enabled') === false ? 'false' : 'true'} style={{ maxWidth: 240, marginBottom: 12 }}
          onChange={(e) => setData(setPath(data, 'timeline.enabled', e.target.value === 'true'))}>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
        <ListEditor {...list('timeline.items')} title={(i) => `Milestone ${i + 1}`} emptyText="No milestones yet." addLabel="+ Add Milestone"
          newItem={{ year: '', text: '', icon: '', image: '' }}
          renderRow={(item, update) => (
            <>
              <div className="form-row">
                <div><label>Year / Date</label><input type="text" value={item.year || ''} placeholder="2026" onChange={(e) => update({ year: e.target.value })} /></div>
                <div><label>Icon</label>
                  <select value={item.icon || ''} onChange={(e) => update({ icon: e.target.value })}>
                    {ICONS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 10 }}><label>Milestone Text</label><textarea className="admin-textarea" value={item.text || ''} onChange={(e) => update({ text: e.target.value })} /></div>
              <ImageField label="Image" value={item.image || ''} onChange={(image) => update({ image })} />
            </>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Contact Form</h3>
        <div className="form-row">
          <Bind {...bind('form.title', { label: 'Heading' })} />
          <Bind {...bind('form.buttonText', { label: 'Button text' })} />
        </div>
        <div className="form-row">
          <Bind {...bind('form.namePlaceholder', { label: 'Name placeholder' })} />
          <Bind {...bind('form.emailPlaceholder', { label: 'Email placeholder' })} />
        </div>
        <div className="form-row">
          <Bind {...bind('form.phonePlaceholder', { label: 'Phone placeholder' })} />
          <Bind {...bind('form.messagePlaceholder', { label: 'Message placeholder' })} />
        </div>
        <Bind {...bind('form.successMessage', { label: 'Message after sending' })} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Contact Details</h3>
        <Bind {...bind('info.title', { label: 'Heading' })} />
        <ListEditor {...list('info.items')} title={(i) => `Detail ${i + 1}`} emptyText='No contact details yet. Click "+ Add Detail" to create one.' addLabel="+ Add Detail"
          newItem={{ label: '', value: '', icon: 'auto' }}
          renderRow={(item, update) => (
            <div className="form-row">
              <div><label>Label</label><input type="text" value={item.label || ''} onChange={(e) => update({ label: e.target.value })} /></div>
              <div><label>Value</label><input type="text" value={item.value || ''} onChange={(e) => update({ value: e.target.value })} /></div>
              <div><label>Icon</label>
                <select value={item.icon || 'auto'} onChange={(e) => update({ icon: e.target.value })}>
                  {INFO_ICONS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </div>
            </div>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Company Links &amp; Brochure</h3>
        <div className="form-row">
          <Bind {...bind('social.linkedin', { label: 'LinkedIn' })} />
          <Bind {...bind('social.facebook', { label: 'Facebook' })} />
          <Bind {...bind('social.youtube', { label: 'YouTube' })} />
          <Bind {...bind('social.instagram', { label: 'Instagram' })} />
          <Bind {...bind('social.tiktok', { label: 'TikTok' })} />
        </div>
        <div className="form-row">
          <Bind {...bind('brochure.label', { label: 'Brochure label' })} />
          <Bind {...bind('brochure.url', { label: 'Brochure link' })} />
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Website-wide Contact Values</h3>
        <div className="form-row">
          <Bind {...bind('global.phone', { label: 'Phone' })} />
          <Bind {...bind('global.whatsapp', { label: 'WhatsApp (digits only)' })} />
          <Bind {...bind('global.email', { label: 'Email' })} />
        </div>
        <Bind {...bind('global.address', { label: 'Address' })} />
        <Bind {...bind('global.footerText', { label: 'Footer text', kind: 'textarea' })} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Show on the page</h3>
        <div style={{ display: 'grid', gap: 10 }}>
          {VISIBILITY.map(([key, label]) => (
            <Bind key={key} {...bind(`visibility.${key}`, { kind: 'check', label })} />
          ))}
        </div>
      </div>

      <div className="panel-card panel-card-pad">
        <h3 style={{ marginBottom: 14 }}>Custom HTML (optional)</h3>
        <textarea className="admin-textarea" spellCheck={false} style={{ minHeight: 140, fontFamily: 'Consolas, monospace', fontSize: 13, width: '100%', boxSizing: 'border-box' }}
          value={data.customHtml || ''} onChange={(e) => setData(setPath(data, 'customHtml', e.target.value))} />
      </div>
    </section>
  );
}
