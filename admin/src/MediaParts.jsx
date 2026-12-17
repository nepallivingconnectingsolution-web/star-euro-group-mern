/* Shared media controls: upload fields, thumbnails and the file picker used by several forms */
import { useRef, useState } from 'react';
import { uploadMedia } from './adminMedia';
import { useToast } from './toastContext';

const isVideoUrl = (url) => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(String(url || '')) || /youtube\.com|youtu\.be|vimeo\.com/i.test(String(url || ''));
const isExternalVideo = (url) => /youtube\.com|youtu\.be|vimeo\.com/i.test(String(url || ''));

/* a single picture or video URL with upload and remove */
export function ImageField({ label, value, onChange, help, accept = 'image/*' }) {
  const toast = useToast();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  async function pick(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const [url] = await uploadMedia([file]);
      if (!url) throw new Error('Upload failed.');
      onChange(url);
      toast('File uploaded.');
    } catch (err) {
      toast(err.message || 'Could not upload file.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="img-upload-field" style={{ marginBottom: 10 }}>
      <label>{label}</label>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ width: 120, height: 80, borderRadius: 8, border: '1px solid #ddd', overflow: 'hidden', background: '#faf8f5' }}>
          {busy && <span className="img-upload-placeholder">Uploading…</span>}
          {!busy && value && <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          {!busy && !value && <span className="img-upload-placeholder">No image</span>}
        </div>
        <button type="button" className="btn btn-ghost btn-small" onClick={() => input.current.click()} disabled={busy}>Upload</button>
        {value && <button type="button" className="btn btn-ghost btn-small" onClick={() => onChange('')}>Remove</button>}
        <input ref={input} type="file" hidden accept={accept} onChange={pick} />
      </div>
      {help && <span className="field-help">{help}</span>}
    </div>
  );
}

/* a thumbnail for a gallery picture, uploaded video or a video link */
export function MediaThumb({ url, onRemove }) {
  const external = isExternalVideo(url);
  const video = isVideoUrl(url);
  return (
    <div style={{ position: 'relative', width: 96, height: 72, borderRadius: 8, overflow: 'hidden', border: '1px solid #ddd' }}>
      {video && external && (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#222', color: '#fff', fontSize: 11, padding: 4, textAlign: 'center' }}>▶ Link</div>
      )}
      {video && !external && <video src={url} muted preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      {!video && <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      <button type="button" title="Remove" onClick={onRemove}
        style={{ position: 'absolute', top: 3, right: 3, width: 22, height: 22, border: 0, borderRadius: '50%', background: 'rgba(0,0,0,.7)', color: '#fff', cursor: 'pointer', lineHeight: 1 }}>×</button>
    </div>
  );
}
