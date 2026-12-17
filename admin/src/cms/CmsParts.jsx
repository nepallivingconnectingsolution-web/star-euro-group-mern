import { getPath, setPath, moved } from './cmsHelpers';
import { ImageField } from '../MediaParts';

/* a bound text input, textarea or checkbox for one path of the page data */
export function Bind({ data, setData, path, kind = 'input', label, help, ...rest }) {
  const value = getPath(data, path);
  const onChange = (e) => setData(setPath(data, path, kind === 'check' ? e.target.checked : e.target.value));
  return (
    <div style={{ marginBottom: 14 }}>
      {label && kind !== 'check' && <label>{label}</label>}
      {kind === 'textarea' && <textarea className="admin-textarea" style={{ minHeight: 90, width: '100%', boxSizing: 'border-box' }} value={value ?? ''} onChange={onChange} {...rest} />}
      {kind === 'input' && <input type="text" className="admin-input" value={value ?? ''} onChange={onChange} {...rest} />}
      {kind === 'number' && <input type="number" className="admin-input" value={value ?? ''} onChange={onChange} {...rest} />}
      {kind === 'check' && <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600, margin: 0 }}>
        <input type="checkbox" style={{ width: 'auto' }} checked={Boolean(value)} onChange={onChange} {...rest} /> {label}
      </label>}
      {help && <span className="field-help">{help}</span>}
    </div>
  );
}

/* a card that holds an editable list: each row has move up, move down and remove */
export function ListEditor({ items, setItems, title, emptyText, addLabel, newItem, renderRow }) {
  return (
    <div>
      {!items.length && <div className="field-help">{emptyText}</div>}
      {items.map((item, index) => (
        <div key={index} className="panel-card panel-card-pad" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <strong>{title(index)}</strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setItems(moved(items, index, 'up'))}>↑</button>
              <button type="button" className="btn btn-ghost" onClick={() => setItems(moved(items, index, 'down'))}>↓</button>
              <button type="button" className="btn btn-danger" onClick={() => setItems(items.filter((_, i) => i !== index))}>Remove</button>
            </div>
          </div>
          {renderRow(item, (patch) => setItems(items.map((x, i) => (i === index ? { ...x, ...patch } : x))), index)}
        </div>
      ))}
      {addLabel && <button type="button" className="btn btn-ghost" onClick={() => setItems([...items, { ...newItem }])}>{addLabel}</button>}
    </div>
  );
}

/* a photo or video for a slide, gallery item or block: type, URL with upload, and a caption */
export function MediaRow({ item, update, withCaption = true, captionLabel = 'Caption' }) {
  const video = item.type === 'video';
  return (
    <div>
      <div className="form-row">
        <div>
          <label>Type</label>
          <select value={video ? 'video' : 'image'} onChange={(e) => update({ type: e.target.value })}>
            <option value="image">Photo</option>
            <option value="video">Video</option>
          </select>
        </div>
        {withCaption && <div><label>{captionLabel}</label><input type="text" value={item.caption || ''} onChange={(e) => update({ caption: e.target.value })} /></div>}
      </div>
      <ImageField accept="image/*,video/*" label={video ? 'Video file or link' : 'Photo'} value={item.url || ''} onChange={(url) => update({ url, type: /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) ? 'video' : item.type })} />
    </div>
  );
}

/* the "More sections" card: extra texts that sit alongside the page's own fields. An empty field is hidden on the site. */
export function ExtraSectionsCard({ data, setData, fields }) {
  return (
    <div className="panel-card panel-card-pad" style={{ marginTop: 18 }}>
      <h3 style={{ marginBottom: 6 }}>More sections</h3>
      <div className="field-help" style={{ marginBottom: 14 }}>An empty field is hidden on the website.</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
        {fields.map(([path, label]) => (
          <div key={path}>
            <label>{label}</label>
            <input type="text" className="admin-input" value={getPath(data, path) ?? ''}
              onChange={(e) => setData(setPath(data, path, e.target.value))} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* the standard page header and Save button */
export function PageHeader({ title, text, onSave, onRefresh, saving }) {
  return (
    <div className="admin-topbar">
      <div className="page-heading">
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <div className="top-actions">
        <button className="refresh-button" type="button" onClick={onRefresh}>↻ Refresh</button>
        <button className="btn btn-primary" type="button" onClick={onSave} disabled={saving}>Save</button>
      </div>
    </div>
  );
}

