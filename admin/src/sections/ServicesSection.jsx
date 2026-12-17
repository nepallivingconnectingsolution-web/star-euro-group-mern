import { useState } from 'react';
import { Bind, ListEditor, ExtraSectionsCard, PageHeader } from '../cms/CmsParts';
import { useCmsPage } from '../cms/useCmsPage';
import { getPath, setPath } from '../cms/cmsHelpers';
import { ImageField } from '../MediaParts';

const SERVICES_EXTRA = [
  ['cta.title', 'Bottom banner — heading'],
  ['cta.buttonText', 'Bottom banner — button text'],
  ['cta.buttonUrl', 'Bottom banner — button link']
];

export default function ServicesSection() {
  const { data, setData, loading, save } = useCmsPage('services');
  const [saving, setSaving] = useState(false);
  if (loading || !data) return <p className="admin-empty">Loading...</p>;

  const list = (path) => ({ items: getPath(data, path) || [], setItems: (v) => setData(setPath(data, path, v)) });
  const bind = (path, extra = {}) => ({ data, setData, path, ...extra });

  async function onSave() {
    setSaving(true);
    await save();
    setSaving(false);
  }

  return (
    <section className="admin-view">
      <PageHeader title="Services" text="Edit the Services page: the service list, the industries and extra content."
        onSave={onSave} onRefresh={() => window.location.reload()} saving={saving} />

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Hero</h3>
        <div className="form-row">
          <Bind {...bind('hero.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('hero.title', { label: 'Title' })} />
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Services</h3>
        <ListEditor {...list('items')} title={(i) => `Service ${i + 1}`} emptyText="No services yet." addLabel="+ Add Service"
          newItem={{ title: '', icon: '', short: '', image: '' }}
          renderRow={(item, update) => (
            <>
              <div className="form-row">
                <div><label>Title</label><input type="text" value={item.title || ''} onChange={(e) => update({ title: e.target.value })} /></div>
                <div><label>Number / Icon</label><input type="text" value={item.icon || ''} placeholder="01" onChange={(e) => update({ icon: e.target.value })} /></div>
              </div>
              <div style={{ marginTop: 10 }}><label>Short description</label><textarea className="admin-textarea" value={item.short || ''} onChange={(e) => update({ short: e.target.value })} /></div>
              <ImageField label="Image" value={item.image || ''} onChange={(image) => update({ image })} />
            </>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Industries</h3>
        <div className="form-row">
          <Bind {...bind('industries.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('industries.title', { label: 'Title' })} />
        </div>
        <ListEditor {...list('industries.items')} title={(i) => `Industry ${i + 1}`} emptyText="No industries yet." addLabel="+ Add Industry"
          newItem={{ title: '', description: '', image: '' }}
          renderRow={(item, update) => (
            <>
              <div><label>Title</label><input type="text" value={item.title || ''} onChange={(e) => update({ title: e.target.value })} /></div>
              <div style={{ marginTop: 10 }}><label>Description</label><textarea className="admin-textarea" value={item.description || ''} onChange={(e) => update({ description: e.target.value })} /></div>
              <ImageField label="Image" value={item.image || ''} onChange={(image) => update({ image })} />
            </>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Custom HTML (optional)</h3>
        <textarea className="admin-textarea" spellCheck={false} style={{ minHeight: 140, fontFamily: 'Consolas, monospace', fontSize: 13, width: '100%', boxSizing: 'border-box' }}
          value={data.customHtml || ''} onChange={(e) => setData(setPath(data, 'customHtml', e.target.value))} />
      </div>

      <ExtraSectionsCard data={data} setData={setData} fields={SERVICES_EXTRA} />
    </section>
  );
}
