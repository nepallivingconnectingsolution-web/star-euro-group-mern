import { Bind, ListEditor, MediaRow, ExtraSectionsCard, PageHeader } from '../cms/CmsParts';
import { useCmsPage } from '../cms/useCmsPage';
import { getPath, setPath } from '../cms/cmsHelpers';
import { ImageField } from '../MediaParts';
import { useState } from 'react';

const HOME_EXTRA = [
  ['highlights.items.0.title', 'Highlight card 1 — title'],
  ['highlights.items.0.text', 'Highlight card 1 — text'],
  ['highlights.items.1.title', 'Highlight card 2 — title'],
  ['highlights.items.1.text', 'Highlight card 2 — text'],
  ['highlights.items.2.title', 'Highlight card 3 — title'],
  ['highlights.items.2.text', 'Highlight card 3 — text'],
  ['highlights.items.3.title', 'Highlight card 4 — title'],
  ['highlights.items.3.text', 'Highlight card 4 — text'],
  ['featuredJobs.title', 'Jobs section — heading'],
  ['presence.eyebrow', 'Offices section — small text'],
  ['presence.title', 'Offices section — heading'],
  ['presence.description', 'Offices section — description'],
  ['contactForm.title', 'Contact form — heading'],
  ['contactForm.note1', 'Contact form — note 1'],
  ['contactForm.note2', 'Contact form — note 2']
];

const BLOCK_TYPES = [['text', '+ Text'], ['image', '+ Image'], ['video', '+ Video']];

export default function HomeSection() {
  const { data, setData, loading, save } = useCmsPage('home');
  const [saving, setSaving] = useState(false);
  if (loading || !data) return <p className="admin-empty">Loading...</p>;

  /* a list stored at a path, with its setter */
  const list = (path) => ({ items: getPath(data, path) || [], setItems: (v) => setData(setPath(data, path, v)) });
  const bind = (path, extra = {}) => ({ data, setData, path, ...extra });

  async function onSave() {
    setSaving(true);
    await save();
    setSaving(false);
  }

  return (
    <section className="admin-view">
      <PageHeader title="Home Page" text="Edit the content shown on the public Home page. Changes appear on the website as soon as a visitor loads or refreshes the page."
        onSave={onSave} onRefresh={() => window.location.reload()} saving={saving} />

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Hero Section</h3>
        <div className="form-row">
          <Bind {...bind('hero.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('hero.title', { label: 'Title' })} />
        </div>
        <Bind {...bind('hero.description', { label: 'Description', kind: 'textarea' })} />
        <label>Hero Background</label>
        <select value={getPath(data, 'media.hero.type') === 'video' ? 'video' : 'image'} style={{ maxWidth: 360, marginBottom: 10 }}
          onChange={(e) => setData(setPath(data, 'media.hero.type', e.target.value))}>
          <option value="image">Background Image</option>
          <option value="video">Background Video</option>
        </select>
        <ImageField accept="image/*,video/*" label="Hero media" value={getPath(data, 'media.hero.url') || ''}
          onChange={(url) => setData(setPath(data, 'media.hero.url', url))} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Photo &amp; Video Slideshow</h3>
        <div className="form-row">
          <Bind {...bind('slideshow.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('slideshow.title', { label: 'Heading' })} />
        </div>
        <div className="form-row">
          <Bind {...bind('slideshow.enabled', { kind: 'check', label: 'Show the slideshow' })} />
          <Bind {...bind('slideshow.autoplay', { kind: 'check', label: 'Play automatically' })} />
          <Bind {...bind('slideshow.interval', { kind: 'number', label: 'Seconds per slide', min: 2 })} />
        </div>
        <ListEditor {...list('slideshow.items')} title={(i) => `Slide ${i + 1}`} emptyText='No slides yet. Click "+ Add Slide" to upload a photo or video.'
          addLabel="+ Add Slide" newItem={{ type: 'image', url: '', caption: '' }}
          renderRow={(item, update) => <MediaRow item={item} update={update} />} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Home Page Media</h3>
        <ImageField label="Story image" value={getPath(data, 'media.storyImage') || ''} onChange={(v) => setData(setPath(data, 'media.storyImage', v))} />
        <ImageField label="Save Time image" value={getPath(data, 'media.whyUsImage') || ''} onChange={(v) => setData(setPath(data, 'media.whyUsImage', v))} />
        <label style={{ marginTop: 10, display: 'block' }}>"What We Do" images</label>
        <ListEditor {...list('media.servicesImages')} title={(i) => `Image ${i + 1}`} emptyText="No images yet."
          addLabel="+ Add Image" newItem={{ url: '', alt: '' }}
          renderRow={(item, update) => (
            <>
              <ImageField label="Image" value={item.url || ''} onChange={(url) => update({ url })} />
              <input type="text" value={item.alt || ''} placeholder="Alt text" onChange={(e) => update({ alt: e.target.value })} />
            </>
          )} />
        <label style={{ marginTop: 14, display: 'block' }}>Call To Action Background</label>
        <select value={getPath(data, 'media.cta.type') === 'video' ? 'video' : 'image'} style={{ maxWidth: 360, marginBottom: 10 }}
          onChange={(e) => setData(setPath(data, 'media.cta.type', e.target.value))}>
          <option value="image">Background Image</option>
          <option value="video">Background Video</option>
        </select>
        <ImageField accept="image/*,video/*" label="CTA media" value={getPath(data, 'media.cta.url') || ''} onChange={(v) => setData(setPath(data, 'media.cta.url', v))} />
        <label style={{ marginTop: 14, display: 'block' }}>Extra photos / videos</label>
        <ListEditor {...list('media.gallery')} title={(i) => `Item ${i + 1}`} emptyText='No extra Home media yet. Click "+ Add Photo / Video" to add one.'
          addLabel="+ Add Photo / Video" newItem={{ type: 'image', url: '', alt: '' }}
          renderRow={(item, update) => (
            <MediaRow item={item} update={update} withCaption={false} />
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Our Story Section</h3>
        <div className="form-row">
          <Bind {...bind('story.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('story.title', { label: 'Title' })} />
        </div>
        <Bind {...bind('story.paragraph1', { label: 'Paragraph 1', kind: 'textarea' })} />
        <Bind {...bind('story.paragraph2', { label: 'Paragraph 2', kind: 'textarea' })} />
        <Bind {...bind('story.tagline', { label: 'Highlighted Tagline', placeholder: 'STAR GROUP — Connecting Talent. Creating Opportunities.' })} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Statistics</h3>
        <ListEditor {...list('stats.items')} title={(i) => `Statistic ${i + 1}`} emptyText='No statistics yet. Click "+ Add Statistic" to create one.'
          addLabel="+ Add Statistic" newItem={{ number: '', suffix: '+', label: '' }}
          renderRow={(item, update) => (
            <div className="form-row">
              <div><label>Number</label><input type="text" value={item.number || ''} onChange={(e) => update({ number: e.target.value })} /></div>
              <div><label>Suffix</label><input type="text" value={item.suffix || ''} onChange={(e) => update({ suffix: e.target.value })} /></div>
              <div><label>Label</label><input type="text" value={item.label || ''} onChange={(e) => update({ label: e.target.value })} /></div>
            </div>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>"Save Time" Section</h3>
        <div className="form-row">
          <Bind {...bind('whyUs.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('whyUs.title', { label: 'Title' })} />
        </div>
        <Bind {...bind('whyUs.description', { label: 'Description', kind: 'textarea' })} />
        <h3 style={{ margin: '18px 0 6px' }}>Checklist Points</h3>
        <div className="field-help" style={{ marginBottom: 12 }}>Add a photo or video under any point. The website shows the points as a horizontal, animated row of cards.</div>
        <ListEditor {...list('whyUs.bullets')} title={(i) => `Point ${i + 1}`} emptyText='No points yet. Click "+ Add Point" to create one.'
          addLabel="+ Add Point" newItem={{ text: '', url: '', details: '' }}
          renderRow={(item, update) => (
            <>
              <div><label>Text</label><input type="text" value={item.text || ''} onChange={(e) => update({ text: e.target.value })} /></div>
              <div style={{ marginTop: 10 }}><label>Details</label><textarea className="admin-textarea" value={item.details || ''} onChange={(e) => update({ details: e.target.value })} /></div>
              <ImageField accept="image/*,video/*" label="Photo or video" value={item.url || ''} onChange={(url) => update({ url })} />
            </>
          )} />
        <h3 style={{ margin: '26px 0 6px' }}>Section Photo &amp; Video Slideshow</h3>
        <div className="field-help" style={{ marginBottom: 12 }}>Optional. Not used when the checklist points have their own photos.</div>
        <div className="form-row">
          <Bind {...bind('whyUs.slideshow.enabled', { kind: 'check', label: 'Show the slideshow' })} />
          <Bind {...bind('whyUs.slideshow.autoplay', { kind: 'check', label: 'Play automatically' })} />
          <Bind {...bind('whyUs.slideshow.interval', { kind: 'number', label: 'Seconds per slide', min: 2 })} />
        </div>
        <ListEditor {...list('whyUs.slideshow.items')} title={(i) => `Slide ${i + 1}`} emptyText='No slides yet.'
          addLabel="+ Add Slide" newItem={{ type: 'image', url: '', caption: '' }}
          renderRow={(item, update) => <MediaRow item={item} update={update} />} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>"What We Do" Section</h3>
        <div className="form-row">
          <Bind {...bind('services.eyebrow', { label: 'Eyebrow Text' })} />
          <Bind {...bind('services.title', { label: 'Title' })} />
        </div>
        <Bind {...bind('services.description', { label: 'Description', kind: 'textarea' })} />
        <div className="field-help" style={{ marginBottom: 12 }}>The expandable accordion list on the Home page. Add, reorder or remove as many items as you like.</div>
        <ListEditor {...list('services.items')} title={(i) => `Item ${i + 1}`} emptyText='No items yet. Click "+ Add Item" to create one.'
          addLabel="+ Add Item" newItem={{ title: '', subtitle: '', description: '' }}
          renderRow={(item, update) => (
            <>
              <div className="form-row">
                <div><label>Title</label><input type="text" value={item.title || ''} onChange={(e) => update({ title: e.target.value })} /></div>
                <div><label>Subtitle</label><input type="text" value={item.subtitle || ''} onChange={(e) => update({ subtitle: e.target.value })} /></div>
              </div>
              <div style={{ marginTop: 10 }}><label>Description</label><textarea className="admin-textarea" value={item.description || ''} onChange={(e) => update({ description: e.target.value })} /></div>
            </>
          )} />
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14 }}>Call To Action Banner</h3>
        <div className="form-row">
          <Bind {...bind('cta.title', { label: 'Heading' })} />
          <Bind {...bind('cta.buttonText', { label: 'Button text' })} />
          <Bind {...bind('cta.buttonLink', { label: 'Button link' })} />
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 6 }}>Extra Content Blocks</h3>
        <div className="field-help" style={{ marginBottom: 12 }}>
          Add any number of text, photo or video blocks, in any order. They appear just above the footer. All existing Home sections stay as they are.
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          {BLOCK_TYPES.map(([type, label]) => (
            <button key={type} type="button" className="btn btn-ghost"
              onClick={() => setData(setPath(data, 'blocks', [...(data.blocks || []), type === 'text' ? { type, heading: '', body: '' } : { type, url: '', caption: '' }]))}>
              {label}
            </button>
          ))}
        </div>
        <ListEditor {...list('blocks')} title={(i) => `Block ${i + 1}`} emptyText='No extra content yet. Use "+ Text", "+ Image" or "+ Video" above to add to the page body.'
          addLabel="" newItem={{ type: 'text' }}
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
          placeholder="Extra HTML block to insert into the Home page, if needed." value={data.customHtml || ''}
          onChange={(e) => setData(setPath(data, 'customHtml', e.target.value))} />
      </div>

      <ExtraSectionsCard data={data} setData={setData} fields={HOME_EXTRA} />
    </section>
  );
}
