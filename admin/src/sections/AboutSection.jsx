import { useState } from 'react';
import { Bind, ListEditor, MediaRow, ExtraSectionsCard, PageHeader } from '../cms/CmsParts';
import { useCmsPage } from '../cms/useCmsPage';
import { getPath, setPath } from '../cms/cmsHelpers';
import { ImageField } from '../MediaParts';

const ABOUT_EXTRA = [
  ['cta.title', 'Bottom banner — heading'],
  ['cta.buttonText', 'Bottom banner — button text'],
  ['cta.buttonUrl', 'Bottom banner — button link']
];

export default function AboutSection() {
  const { data, setData, loading, save } = useCmsPage('about');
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
      <PageHeader title="About Us" text="Edit the About Us page: the hero, the story, values, gallery and extra blocks."
        onSave={onSave} onRefresh={() => window.location.reload()} saving={saving} />

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Hero</h3>
        <div className="form-row">
          <Bind {...bind('hero.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('hero.title', { label: 'Title' })} />
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Our Story</h3>
        <div className="form-row">
          <Bind {...bind('story.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('story.title', { label: 'Title' })} />
        </div>
        <Bind {...bind('story.paragraph1', { label: 'Paragraph 1', kind: 'textarea' })} />
        <Bind {...bind('story.paragraph2', { label: 'Paragraph 2', kind: 'textarea' })} />
        <Bind {...bind('story.paragraph3', { label: 'Paragraph 3', kind: 'textarea' })} />
        <ImageField label="Story image" value={getPath(data, 'story.image') || ''} onChange={(v) => setData(setPath(data, 'story.image', v))} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Values</h3>
        <div className="form-row">
          <Bind {...bind('values.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('values.title', { label: 'Title' })} />
        </div>
        <ListEditor {...list('values.items')} title={(i) => `Value ${i + 1}`} emptyText="No values yet." addLabel="+ Add Value"
          newItem={{ icon: '✓', title: '', description: '', image: '' }}
          renderRow={(item, update) => (
            <>
              <div className="form-row">
                <div><label>Icon</label><input type="text" value={item.icon || ''} onChange={(e) => update({ icon: e.target.value })} /></div>
                <div><label>Title</label><input type="text" value={item.title || ''} onChange={(e) => update({ title: e.target.value })} /></div>
              </div>
              <div style={{ marginTop: 10 }}><label>Description</label><textarea className="admin-textarea" value={item.description || ''} onChange={(e) => update({ description: e.target.value })} /></div>
              <ImageField label="Image" value={item.image || ''} onChange={(image) => update({ image })} />
            </>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Gallery</h3>
        <div className="form-row">
          <Bind {...bind('gallery.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('gallery.title', { label: 'Title' })} />
        </div>
        <div className="form-row">
          <Bind {...bind('gallery.enabled', { kind: 'check', label: 'Show the gallery' })} />
          <Bind {...bind('gallery.autoplay', { kind: 'check', label: 'Play automatically' })} />
        </div>
        <ListEditor {...list('gallery.items')} title={(i) => `Item ${i + 1}`} emptyText="No gallery items yet." addLabel="+ Add Item"
          newItem={{ type: 'image', url: '', caption: '' }}
          renderRow={(item, update) => <MediaRow item={item} update={update} />} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 6 }}>Extra Content Blocks</h3>
        <div className="field-help" style={{ marginBottom: 12 }}>Text, photo or video blocks placed in the page body, in the order shown.</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          {[['text', '+ Text'], ['image', '+ Image'], ['video', '+ Video']].map(([type, label]) => (
            <button key={type} type="button" className="btn btn-ghost"
              onClick={() => setData(setPath(data, 'blocks', [...(data.blocks || []), type === 'text' ? { type, heading: '', body: '' } : { type, url: '', caption: '' }]))}>
              {label}
            </button>
          ))}
        </div>
        <ListEditor {...list('blocks')} title={(i) => `Block ${i + 1}`} emptyText="No extra content yet." addLabel="" newItem={{ type: 'text' }}
          renderRow={(item, update) => item.type === 'text'
            ? (<>
              <div><label>Heading</label><input type="text" value={item.heading || ''} onChange={(e) => update({ heading: e.target.value })} /></div>
              <div style={{ marginTop: 10 }}><label>Text</label><textarea className="admin-textarea" value={item.body || ''} onChange={(e) => update({ body: e.target.value })} /></div>
            </>)
            : <MediaRow item={item} update={update} />} />
      </div>

      <div className="panel-card panel-card-pad">
        <h3 style={{ marginBottom: 14 }}>Custom HTML (optional)</h3>
        <textarea className="admin-textarea" spellCheck={false} style={{ minHeight: 140, fontFamily: 'Consolas, monospace', fontSize: 13, width: '100%', boxSizing: 'border-box' }}
          value={data.customHtml || ''} onChange={(e) => setData(setPath(data, 'customHtml', e.target.value))} />
      </div>

      <ExtraSectionsCard data={data} setData={setData} fields={ABOUT_EXTRA} />
    </section>
  );
}
