import { useEffect, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { useAdmin } from '../adminContext';
import { PageHeader } from '../cms/CmsParts';
import { useToast } from '../toastContext';

const PAGES = [['home', 'Home'], ['about', 'About Us'], ['services', 'Services'], ['contact', 'Contact'], ['footer', 'Footer'], ['job-detail', 'Job Detail']];

/* what the editor shows for a page: the saved content, or the built-in starting text when nothing is saved */
const shownFor = (name, saved, defaults) => {
  const value = Object.keys(saved[name] || {}).length ? saved[name] : (defaults[name] || {});
  return JSON.stringify(value, null, 2);
};

/* Website Content: the raw JSON of each page, for editing whatever has no field of its own */
export default function ContentSection() {
  const toast = useToast();
  const { country } = useAdmin();
  const [page, setPage] = useState('home');
  const [saved, setSaved] = useState({});
  const [defaults, setDefaults] = useState({});
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0); // bumping this reloads the content

  useEffect(() => {
    let active = true;
    Promise.all([apiGet('/content', { country }), apiGet('/content/defaults')])
      .then(([all, defs]) => {
        if (!active) return;
        const map = {};
        (Array.isArray(all?.pages) ? all.pages : []).forEach((item) => {
          try { map[item.page] = item.content ? JSON.parse(item.content) : {}; } catch { map[item.page] = {}; }
        });
        setSaved(map);
        setDefaults(defs.pages || {});
        setText(shownFor(page, map, defs.pages || {}));
      })
      .catch((err) => toast(err.message || 'Unable to load website content.', 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [version, country]); // eslint-disable-line react-hooks/exhaustive-deps

  function choosePage(name) {
    setPage(name);
    setText(shownFor(name, saved, defaults));
  }

  async function save() {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Content must be a JSON object.');
      await apiSend(`/content/${encodeURIComponent(page)}`, 'PUT', { content: JSON.stringify(parsed) }, { country });
      setSaved((s) => ({ ...s, [page]: parsed }));
      toast('Website content saved successfully. Refresh the public page to see changes.');
    } catch (err) {
      toast(err.message || 'Could not save website content.', 'error');
    }
  }

  return (
    <section className="admin-view">
      <PageHeader title="Website Content" text="Edit the content that appears on the public Home, About Us, Services, Contact and Footer sections."
        onSave={save} onRefresh={() => setVersion((v) => v + 1)} saving={false} />
      <div className="panel-card panel-card-pad" style={{ marginBottom: 16 }}>
        <div className="form-row">
          <div>
            <label>Website Section</label>
            <select className="admin-select" value={page} onChange={(e) => choosePage(e.target.value)}>
              {PAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label>How this works</label>
            <div className="field-help" style={{ paddingTop: 12 }}>Edit the JSON below and save. Changes appear on the public website after refresh.</div>
          </div>
        </div>
      </div>
      <div className="panel-card panel-card-pad">
        <label>Content JSON</label>
        {loading
          ? <p className="admin-empty">Loading...</p>
          : <textarea className="admin-textarea" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)}
            style={{ minHeight: 520, fontFamily: 'Consolas, monospace', fontSize: 13, width: '100%', boxSizing: 'border-box' }} />}
        <div className="field-help" style={{ marginTop: 10 }}>
          Keep the field names intact. Text, numbers, images and links can be changed here. Arrays such as services, industries, statistics and values can also be edited.
        </div>
      </div>
    </section>
  );
}
