import { useEffect, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { useAdmin } from '../adminContext';
import { getPath, setPath, moved } from '../cms/cmsHelpers';
import { ImageField } from '../MediaParts';
import { useToast } from '../toastContext';

const TABS = [['global', '🌐 Global (all pages)'], ['home', 'Home'], ['about', 'About Us'], ['services', 'Services'], ['contact', 'Contact'], ['locations', 'Locations']];
const GLOBAL_TEXT = [
  ['phone', 'Phone number', '+974 5555 5555'], ['whatsapp', 'WhatsApp number (digits only)', '97455555555'],
  ['email', 'Main email', 'info@...'], ['address', 'Address', 'Doha, Qatar'],
  ['employerEmail', 'Employer email', ''], ['candidateEmail', 'Candidate email', ''],
  ['linkedin', 'LinkedIn', 'https://'], ['facebook', 'Facebook', 'https://'],
  ['instagram', 'Instagram', 'https://'], ['youtube', 'YouTube', 'https://'], ['tiktok', 'TikTok', 'https://']
];

/* Page Settings: banner backgrounds, maps, contact details, socials and extra blocks, per page */
export default function PageSettingsSection() {
  const toast = useToast();
  const { country } = useAdmin();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('global');
  const [saving, setSaving] = useState(false);

  function load() {
    apiGet('/content/settings', { country })
      .then((res) => {
        let extras = res?.settings?.pageExtras;
        if (typeof extras === 'string') {
          try { extras = JSON.parse(extras); } catch { extras = null; }
        }
        const base = extras && typeof extras === 'object' ? extras : {};
        setData({ ...base, global: base.global || {}, pages: base.pages || {} });
      })
      .catch((err) => toast(err.message || 'Could not load settings.', 'error'));
  }

  useEffect(load, [country]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return <p className="admin-empty">Loading...</p>;

  const g = data.global;
  const setG = (key, value) => setData(setPath(data, `global.${key}`, value));
  const page = data.pages[tab] || {};
  const setP = (path, value) => setData(setPath(data, `pages.${tab}.${path}`, value));
  const blocks = page.blocks || [];

  async function save() {
    setSaving(true);
    try {
      await apiSend('/content/settings', 'PUT', { settings: { pageExtras: JSON.stringify(data) } }, { country });
      toast('Saved. Changes are live on the website.');
    } catch (err) {
      toast(err.message || 'Could not save.', 'error');
    } finally {
      setSaving(false);
    }
  }

  function addBlock(type) {
    setP('blocks', [...blocks, type === 'text' ? { type, heading: '', body: '' } : { type, url: '', caption: '' }]);
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Page Settings</h1>
          <p>Control banner backgrounds (image/video), maps, phone, email, socials and extra content on every page.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Reload</button>
          <button className="btn btn-primary" type="button" onClick={save} disabled={saving}>Save Changes</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {TABS.map(([key, label]) => (
          <button key={key} type="button" className={`btn ${tab === key ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {tab === 'global' && (
        <>
          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Website Logo</h3>
            <ImageField
              label={country ? 'Country Logo (leave empty to use the master website logo)' : 'Master Website Logo'}
              value={g.logo || ''}
              onChange={(val) => setG('logo', val)}
              help="Shown in the header, footer, and chat widget. Upload a PNG, SVG, or WebP image."
            />
          </div>

          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Contact details (footer &amp; floating buttons)</h3>
            <div className="form-row">
              {GLOBAL_TEXT.slice(0, 4).map(([k, label, ph]) => (
                <div key={k}><label>{label}</label><input type="text" value={g[k] || ''} placeholder={ph} onChange={(e) => setG(k, e.target.value)} /></div>
              ))}
            </div>
            <div style={{ marginTop: 10 }}>
              <label>Footer text</label>
              <textarea className="admin-textarea" value={g.footerText || ''} onChange={(e) => setG('footerText', e.target.value)} />
            </div>
          </div>

          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Email addresses</h3>
            <div className="form-row">
              {GLOBAL_TEXT.slice(4, 6).map(([k, label, ph]) => (
                <div key={k}><label>{label}</label><input type="text" value={g[k] || ''} placeholder={ph} onChange={(e) => setG(k, e.target.value)} /></div>
              ))}
            </div>
          </div>

          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Social links (leave empty to hide the icon)</h3>
            <div className="form-row">
              {GLOBAL_TEXT.slice(6).map(([k, label, ph]) => (
                <div key={k}><label>{label}</label><input type="text" value={g[k] || ''} placeholder={ph} onChange={(e) => setG(k, e.target.value)} /></div>
              ))}
            </div>
          </div>

          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Bottom banner (About, Services, Jobs, Locations)</h3>
            <label>Line under the heading</label>
            <input type="text" value={g.ctaText || ''} onChange={(e) => setG('ctaText', e.target.value)} />
            <div style={{ marginTop: 10 }}>
              <ImageField label="Picture" value={g.ctaImage || ''} onChange={(v) => setG('ctaImage', v)} />
            </div>
          </div>

          <div className="panel-card panel-card-pad">
            <h3 style={{ marginBottom: 12 }}>Footer map — “Find Us” (shows on every page)</h3>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600, marginBottom: 12 }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={g.mapEnabled !== false} onChange={(e) => setG('mapEnabled', e.target.checked)} /> Show map in footer
            </label>
            <div className="form-row">
              <div><label>Heading</label><input type="text" value={g.mapTitle || ''} placeholder="Find Us" onChange={(e) => setG('mapTitle', e.target.value)} /></div>
              <div><label>Height (px)</label><input type="text" value={g.mapHeight || ''} placeholder="280" onChange={(e) => setG('mapHeight', Number(e.target.value) || '')} /></div>
            </div>
            <div style={{ marginTop: 10 }}>
              <label>Address, Google embed link, or full &lt;iframe&gt; code</label>
              <textarea className="admin-textarea" value={g.mapEmbed || ''} onChange={(e) => setG('mapEmbed', e.target.value)} />
            </div>
            <div style={{ marginTop: 10 }}>
              <label>“Open in Google Maps” link</label>
              <input type="text" value={g.mapLink || ''} placeholder="https://maps.app.goo.gl/..." onChange={(e) => setG('mapLink', e.target.value)} />
            </div>
            <div className="field-help" style={{ marginTop: 8 }}>
              Without an address the map is hidden. A country with an empty address uses the master website’s map.
            </div>
          </div>
        </>
      )}

      {tab !== 'global' && (
        <>
          {tab !== 'home' && (
            <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 12 }}>Top banner background</h3>
              <label>Type</label>
              <select value={getPath(page, 'hero.type') === 'video' ? 'video' : 'image'} style={{ marginBottom: 10, maxWidth: 240 }}
                onChange={(e) => setP('hero.type', e.target.value)}>
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
              <ImageField accept="image/*,video/mp4,video/webm,video/quicktime" label="Background file" value={getPath(page, 'hero.url') || ''} onChange={(v) => setP('hero.url', v)} />
            </div>
          )}

          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Extra Google Map section (on this page)</h3>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600, marginBottom: 12 }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={Boolean(getPath(page, 'map.enabled'))} onChange={(e) => setP('map.enabled', e.target.checked)} /> Show map section
            </label>
            <div className="form-row">
              <div><label>Heading</label><input type="text" value={getPath(page, 'map.title') || ''} placeholder="Find Us" onChange={(e) => setP('map.title', e.target.value)} /></div>
              <div><label>Height (px)</label><input type="text" value={getPath(page, 'map.height') || ''} placeholder="420" onChange={(e) => setP('map.height', Number(e.target.value) || 420)} /></div>
            </div>
            <div style={{ marginTop: 10 }}>
              <label>Address, Google embed link, or &lt;iframe&gt; code</label>
              <textarea className="admin-textarea" value={getPath(page, 'map.embed') || ''} onChange={(e) => setP('map.embed', e.target.value)} />
            </div>
            <div style={{ marginTop: 10 }}>
              <label>“Open in Google Maps” link (optional)</label>
              <input type="text" value={getPath(page, 'map.link') || ''} placeholder="https://maps.app.goo.gl/..." onChange={(e) => setP('map.link', e.target.value)} />
            </div>
          </div>

          <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3>Extra content blocks</h3>
              <span style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => addBlock('text')}>+ Text</button>
                <button type="button" className="btn btn-ghost" onClick={() => addBlock('image')}>+ Image</button>
                <button type="button" className="btn btn-ghost" onClick={() => addBlock('video')}>+ Video</button>
              </span>
            </div>
            {!blocks.length && <div className="field-help">No blocks yet. Add text, photos or videos — they appear at the bottom of the page.</div>}
            {blocks.map((b, i) => (
              <div key={i} className="panel-card panel-card-pad" style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong>{(b.type || 'text').toUpperCase()} block {i + 1}</strong>
                  <span style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-ghost" onClick={() => setP('blocks', moved(blocks, i, 'up'))}>↑</button>
                    <button type="button" className="btn btn-ghost" onClick={() => setP('blocks', moved(blocks, i, 'down'))}>↓</button>
                    <button type="button" className="btn btn-danger" onClick={() => setP('blocks', blocks.filter((_, j) => j !== i))}>Remove</button>
                  </span>
                </div>
                {(b.type || 'text') === 'text' ? (
                  <>
                    <div><label>Heading</label><input type="text" value={b.heading || ''} onChange={(e) => setP('blocks', blocks.map((x, j) => (j === i ? { ...x, heading: e.target.value } : x)))} /></div>
                    <div style={{ marginTop: 10 }}><label>Text</label><textarea className="admin-textarea" value={b.body || ''} onChange={(e) => setP('blocks', blocks.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))} /></div>
                  </>
                ) : (
                  <>
                    <ImageField accept={b.type === 'video' ? 'video/*' : 'image/*'} label={b.type === 'video' ? 'Video' : 'Image'} value={b.url || ''}
                      onChange={(url) => setP('blocks', blocks.map((x, j) => (j === i ? { ...x, url } : x)))} />
                    <div style={{ marginTop: 10 }}><label>Caption (optional)</label><input type="text" value={b.caption || ''} onChange={(e) => setP('blocks', blocks.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} /></div>
                  </>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
