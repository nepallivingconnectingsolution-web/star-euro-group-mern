import { useEffect, useRef, useState } from 'react';
import { apiGet, apiSend, apiUpload } from '../adminApi';
import { useToast } from '../toastContext';
import { useConfirm } from '../confirmContext';

const isImage = (f) => /^image\//.test(f.mimeType || '') || /\.(jpe?g|png|webp|gif|svg)$/i.test(f.name);

/* Media Library: every uploaded file, with upload from files or a folder, and delete */
export default function MediaSection() {
  const toast = useToast();
  const askConfirm = useConfirm();
  const [files, setFiles] = useState([]);
  const fileInput = useRef(null);
  const folderInput = useRef(null);

  function load() {
    apiGet('/media', { noCache: true })
      .then((d) => setFiles(d.files || []))
      .catch((err) => toast(err.message || 'Unable to load media library.', 'error'));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function upload(list) {
    const selected = Array.from(list || []).slice(0, 100);
    if (!selected.length) return;
    const data = new FormData();
    selected.forEach((f) => data.append('files', f));
    try {
      const res = await apiUpload('/media/upload', data);
      toast(res.message || 'Files uploaded successfully.');
      load();
    } catch (err) {
      toast(err.message || 'Upload failed.', 'error');
    }
  }

  async function remove(name) {
    if (!(await askConfirm({ title: 'Delete file?', message: 'This file will be removed from the media library.', confirmLabel: 'Delete', danger: true }))) return;
    try {
      await apiSend(`/media/${encodeURIComponent(name)}`, 'DELETE');
      toast('Media file deleted.');
      load();
    } catch (err) {
      toast(err.message || 'Unable to delete file.', 'error');
    }
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Media Library</h1>
          <p>Upload images and documents from files or an entire folder, then remove files you no longer need.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
          <button className="btn btn-primary" type="button" onClick={() => fileInput.current.click()}>Upload Files</button>
          <button className="btn btn-ghost" type="button" onClick={() => folderInput.current.click()}>Upload Folder</button>
          <input ref={fileInput} type="file" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
          <input ref={folderInput} type="file" webkitdirectory="" directory="" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
        </div>
      </div>

      <div className="panel-card">
        <div id="media-grid" className="media-grid-admin">
          {!files.length && (
            <div className="empty-state">
              <div className="empty-icon">▣</div>
              <strong>No media files</strong>
              <span>Upload files or a folder to build your media library.</span>
            </div>
          )}
          {files.map((f) => (
            <article key={f.name} className="media-card-admin">
              <div className="media-preview-admin">
                {isImage(f) ? <img src={f.url} alt="" /> : <span>{(f.extension || 'file').replace('.', '').toUpperCase()}</span>}
              </div>
              <div className="media-info-admin">
                <strong title={f.name}>{f.name}</strong>
                <small>{Math.max(1, Math.round(Number(f.size || 0) / 1024))} KB</small>
              </div>
              <button className="btn btn-danger btn-small" type="button" onClick={() => remove(f.name)}>Delete</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
