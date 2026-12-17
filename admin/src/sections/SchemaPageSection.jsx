import { useState } from 'react';
import { PAGE_SCHEMAS } from '../cms/pageSchemas';
import { useCmsPage } from '../cms/useCmsPage';
import { getPath, setPath } from '../cms/cmsHelpers';
import { useAdmin } from '../adminContext';
import { siteUrl } from '../adminApi';
import { ImageField } from '../MediaParts';

/* the Jobs Page and Locations Page editors: built from the field layout in pageSchemas.js */
export default function SchemaPageSection({ slug }) {
  const schema = PAGE_SCHEMAS[slug];
  const { data, setData, loading, save } = useCmsPage(slug, { withDefaults: false });
  const { go, countryName } = useAdmin();
  const [saving, setSaving] = useState(false);
  if (loading || !data) return <p className="admin-empty">Loading...</p>;

  const fields = schema.cards.flatMap((c) => c.fields);
  const valueOf = (f) => {
    const v = getPath(data, f.path);
    if (f.type === 'toggle') return v === undefined ? Boolean(f.def) : (v === true || v === 'true');
    return v === undefined || v === null ? '' : v;
  };

  /* what gets saved: every toggle as true/false, numbers kept in 0–100, text trimmed */
  function buildPayload() {
    let out = data;
    fields.forEach((f) => {
      const v = valueOf(f);
      if (f.type === 'toggle') out = setPath(out, f.path, Boolean(v));
      else if (f.type === 'number') out = setPath(out, f.path, v === '' ? '' : Math.max(0, Math.min(100, Number(v))));
      else out = setPath(out, f.path, typeof v === 'string' ? v.trim() : v);
      if (f.path === 'hero.backgroundImage') {
        out = setPath(out, 'hero.backgroundType', /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(String(v)) ? 'video' : 'image');
      }
    });
    return out;
  }

  async function onSave() {
    setSaving(true);
    await save(buildPayload());
    setSaving(false);
  }

  const viewUrl = siteUrl(countryName ? `/${countryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}${schema.url}` : schema.url);

  function renderField(f) {
    const value = valueOf(f);
    const set = (v) => setData(setPath(data, f.path, v));
    if (f.type === 'toggle') {
      return (
        <label key={f.path} style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600, cursor: 'pointer', margin: 0 }}>
          <input type="checkbox" style={{ width: 'auto' }} checked={value} onChange={(e) => set(e.target.checked)} /> {f.label}
        </label>
      );
    }
    if (f.type === 'media' || f.type === 'image') {
      return (
        <div key={f.path} style={{ marginTop: 14 }}>
          <ImageField label={f.label} accept={f.type === 'media' ? 'image/*,video/*' : 'image/*'} value={value}
            onChange={(v) => setData(f.path === 'hero.backgroundImage'
              ? setPath(setPath(data, f.path, v), 'hero.backgroundType', /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(v) ? 'video' : 'image')
              : setPath(data, f.path, v))} />
        </div>
      );
    }
    if (f.type === 'textarea') {
      return (
        <div key={f.path} style={{ marginTop: 14 }}>
          {f.label && <label>{f.label}</label>}
          <textarea className="admin-textarea" style={{ minHeight: 80, width: '100%', boxSizing: 'border-box' }} placeholder={f.ph || ''} value={value} onChange={(e) => set(e.target.value)} />
        </div>
      );
    }
    if (f.type === 'code') {
      return (
        <div key={f.path}>
          <textarea className="admin-textarea" spellCheck={false} style={{ minHeight: 150, width: '100%', boxSizing: 'border-box', fontFamily: 'Consolas, monospace', fontSize: 13 }}
            placeholder="<div>…</div>" value={value} onChange={(e) => set(e.target.value)} />
        </div>
      );
    }
    return (
      <div key={f.path} style={{ marginTop: 14 }}>
        {f.label && <label>{f.label}</label>}
        <input type={f.type === 'number' ? 'number' : 'text'} min={f.type === 'number' ? 0 : undefined} max={f.type === 'number' ? 100 : undefined}
          className="admin-input" placeholder={f.ph || ''} value={value} onChange={(e) => set(e.target.value)} />
      </div>
    );
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>{schema.label}</h1>
          <p>{schema.desc}</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={() => window.location.reload()}>↻ Reload</button>
          <a className="website-button" href={viewUrl} target="_blank" rel="noreferrer">View page ↗</a>
          <button className="btn btn-primary" type="button" onClick={onSave} disabled={saving}>Save Changes</button>
        </div>
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <strong>The {slug === 'jobs' ? 'job posts' : 'locations'}</strong>
          <div className="field-help">Add, edit, hide or delete them in the {slug === 'jobs' ? 'Jobs' : 'Locations'} manager.</div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => go(schema.manage.view)}>{schema.manage.text}</button>
      </div>

      {schema.cards.map((card) => {
        const toggles = card.fields.filter((f) => f.type === 'toggle');
        const others = card.fields.filter((f) => f.type !== 'toggle');
        return (
          <div key={card.title} className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
            <h3 style={{ margin: '0 0 5px' }}>{card.title}</h3>
            {card.help ? <div className="field-help" style={{ marginBottom: 14 }}>{card.help}</div> : <div style={{ marginBottom: 10 }} />}
            {toggles.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 28px', marginBottom: 14 }}>
                {toggles.map(renderField)}
              </div>
            )}
            {others.map(renderField)}
          </div>
        );
      })}
    </section>
  );
}
