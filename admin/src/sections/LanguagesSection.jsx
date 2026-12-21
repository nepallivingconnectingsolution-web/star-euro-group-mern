import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { Modal } from '../ui';
import { useToast } from '../toastContext';
import { useConfirm } from '../confirmContext';

/* Languages: which languages visitors can pick, their translations, and custom texts */
export default function LanguagesSection() {
  const toast = useToast();
  const askConfirm = useConfirm();
  const [languages, setLanguages] = useState([]);
  const [newLang, setNewLang] = useState({ code: '', name: '', nativeName: '', rtl: false });
  const [editing, setEditing] = useState(null); // language being edited (modal)
  const [translating, setTranslating] = useState(''); // code of the language whose texts are open

  function load() {
    apiGet('/languages/admin/all')
      .then(setLanguages)
      .catch((err) => toast(err.message, 'error'));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* runs a change; resolves true only when it worked */
  async function run(promise, message) {
    try {
      await promise;
      if (message) toast(message);
      load();
      return true;
    } catch (err) {
      toast(err.message || 'Request failed', 'error');
      return false;
    }
  }

  function addLanguage(event) {
    event.preventDefault();
    const code = newLang.code.trim().toLowerCase();
    const name = newLang.name.trim();
    if (!code || !name) {
      toast('Enter the language code and name.', 'error');
      return;
    }
    run(apiSend('/languages', 'POST', { code, name, nativeName: newLang.nativeName.trim(), dir: newLang.rtl ? 'rtl' : 'ltr' }),
      `${name} added. It now appears on the website — add its translations below.`)
      .then((ok) => { if (ok) { setNewLang({ code: '', name: '', nativeName: '', rtl: false }); setTranslating(code); } });
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Languages</h1>
          <p>Choose which languages visitors can pick on the website. Add or remove languages and edit every translated text. Changes go live in seconds.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
        </div>
      </div>

      <form className="panel-card" style={{ padding: 20, marginBottom: 20 }} onSubmit={addLanguage}>
        <div className="form-section-title" style={{ marginBottom: 12 }}>Add a language</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12, alignItems: 'end' }}>
          <div><label>Code *</label><input type="text" maxLength={10} placeholder="fr, es, ru, pt-br" value={newLang.code} onChange={(e) => setNewLang({ ...newLang, code: e.target.value })} /></div>
          <div><label>Name (English) *</label><input type="text" placeholder="French" value={newLang.name} onChange={(e) => setNewLang({ ...newLang, name: e.target.value })} /></div>
          <div><label>Name shown to visitors</label><input type="text" placeholder="Français" value={newLang.nativeName} onChange={(e) => setNewLang({ ...newLang, nativeName: e.target.value })} /></div>
          <div><label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" checked={newLang.rtl} onChange={(e) => setNewLang({ ...newLang, rtl: e.target.checked })} /> Right-to-left</label></div>
          <div><button type="submit" className="btn btn-primary">+ Add Language</button></div>
        </div>
        <span className="field-help" style={{ display: 'block', marginTop: 10 }}>After adding, type its translations in the editor below. Anything left empty shows in English.</span>
      </form>

      <div className="panel-card">
        <div className="job-table-wrapper">
          <table>
            <thead>
              <tr><th>Language</th><th>Code</th><th>Direction</th><th>Translated</th><th>Default</th><th>On website</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {!languages.length && <tr><td colSpan={7}>No languages yet.</td></tr>}
              {languages.map((l) => (
                <tr key={l.code}>
                  <td><b>{l.nativeName}</b><br /><small>{l.name}</small></td>
                  <td><code>{l.code}</code></td>
                  <td>{l.dir === 'rtl' ? 'Right → Left' : 'Left → Right'}</td>
                  <td>{l.code === 'en' ? <small>Original</small> : `${(l.builtInCount || 0) + (l.customCount || 0)} texts`}</td>
                  <td>{l.isDefault
                    ? <span className="status active">Default</span>
                    : <button type="button" className="btn btn-ghost" onClick={() => run(apiSend(`/languages/${encodeURIComponent(l.code)}/default`, 'PATCH'), 'Default language updated.')}>Make default</button>}
                  </td>
                  <td>
                    <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                      <input type="checkbox" checked={Boolean(l.isActive)} disabled={l.isDefault}
                        onChange={(e) => run(apiSend(`/languages/${encodeURIComponent(l.code)}`, 'PUT', { isActive: e.target.checked }),
                          e.target.checked ? 'Language is now visible.' : 'Language hidden from the website.')} />
                      {l.isActive ? 'Visible' : 'Hidden'}
                    </label>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {l.code !== 'en' && <button type="button" className="btn btn-ghost" onClick={() => setTranslating(l.code)}>Translations</button>} {' '}
                    <button type="button" className="btn btn-ghost" onClick={() => setEditing(l)}>Edit</button> {' '}
                    <button type="button" className="btn btn-danger" onClick={async () => {
                      if (!(await askConfirm({ title: `Remove "${l.code}"?`, message: 'It disappears from the website immediately and its custom translations are deleted. Visitors using it are switched to the default language.', confirmLabel: 'Remove', danger: true }))) return;
                      run(apiSend(`/languages/${encodeURIComponent(l.code)}`, 'DELETE'), 'Language removed.').then((ok) => { if (ok && translating === l.code) setTranslating(''); });
                    }}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {translating && (
        <TranslationsPanel code={translating} language={languages.find((l) => l.code === translating)} onClose={() => setTranslating('')} onChanged={load} />
      )}

      <EditLanguageModal key={editing?.code || 'none'} language={editing} onClose={() => setEditing(null)}
        onSave={(values) => run(apiSend(`/languages/${encodeURIComponent(editing.code)}`, 'PUT', values), 'Language updated.').then((ok) => { if (ok) setEditing(null); })} />
    </section>
  );
}

/* the parent gives this a key per language, so the form starts from that language's values */
function EditLanguageModal({ language, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: language?.name || '',
    nativeName: language?.nativeName || '',
    rtl: language?.dir === 'rtl'
  }));
  if (!language) return null;
  return (
    <Modal open title={`Edit ${language.code}`} onClose={onClose}
      footer={<>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={() => onSave({ name: form.name.trim(), nativeName: form.nativeName.trim(), dir: form.rtl ? 'rtl' : 'ltr' })}>Save</button>
      </>}>
      <div className="form-section">
        <label>Language name (English)</label>
        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label style={{ marginTop: 12, display: 'block' }}>Name shown to visitors (in its own language)</label>
        <input type="text" value={form.nativeName} onChange={(e) => setForm({ ...form, nativeName: e.target.value })} />
        <label style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={form.rtl} onChange={(e) => setForm({ ...form, rtl: e.target.checked })} /> Written right-to-left (like Arabic, Urdu, Hebrew)
        </label>
      </div>
    </Modal>
  );
}

/* the list of every website text for one language: edit, filter, and add custom texts */
function TranslationsPanel({ code, language, onClose, onChanged }) {
  const toast = useToast();
  const [strings, setStrings] = useState([]);
  const [values, setValues] = useState({});
  const [filter, setFilter] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [custom, setCustom] = useState({ key: '', value: '' });

  function load() {
    apiGet(`/languages/admin/${encodeURIComponent(code)}/strings`)
      .then((d) => { setStrings((d && d.strings) || []); setValues({}); })
      .catch((err) => toast(err.message, 'error'));
  }

  useEffect(load, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  const dir = language?.dir === 'rtl' ? 'rtl' : undefined;
  const shown = useMemo(() => {
    const q = filter.toLowerCase();
    return strings.filter((s) => {
      if (onlyMissing && (s.value || s.builtIn)) return false;
      if (!q) return true;
      return s.key.toLowerCase().includes(q) || (s.value || s.builtIn || '').toLowerCase().includes(q);
    });
  }, [strings, filter, onlyMissing]);
  const missing = strings.filter((s) => !s.value && !s.builtIn).length;

  async function save() {
    const changed = {};
    strings.forEach((s) => {
      if (values[s.key] !== undefined && values[s.key].trim() !== (s.value || '')) changed[s.key] = values[s.key].trim();
    });
    if (!Object.keys(changed).length) {
      toast('Nothing to save.');
      return;
    }
    try {
      await apiSend(`/languages/admin/${encodeURIComponent(code)}/strings`, 'PUT', { strings: changed });
      toast('Translations saved. Visitors see them within seconds.');
      load();
      onChanged();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function removeCustom(key) {
    try {
      await apiSend(`/languages/admin/${encodeURIComponent(code)}/strings/${encodeURIComponent(key)}`, 'DELETE');
      toast('Custom text deleted.');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function addCustom() {
    if (!custom.key.trim() || !custom.value.trim()) {
      toast('Enter both the English text and its translation.', 'error');
      return;
    }
    try {
      await apiSend(`/languages/admin/${encodeURIComponent(code)}/strings`, 'PUT', { strings: { [custom.key.trim()]: custom.value.trim() } });
      setCustom({ key: '', value: '' });
      toast('Custom text added.');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <div className="panel-card" style={{ padding: 20, marginTop: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.2rem' }}>Translations — {language ? `${language.nativeName} (${language.name})` : code}</h2>
          <small>{strings.length} texts • {missing} not translated yet</small>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>
          <button type="button" className="btn btn-primary" onClick={save}>Save Translations</button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <input type="search" placeholder="Search texts…" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
          <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} /> Only not translated
        </label>
      </div>

      {!shown.length && <p style={{ padding: '14px 0' }}>Nothing matches.</p>}
      {shown.map((s) => {
        const long = s.key.length > 90 || (s.builtIn || '').length > 90;
        const current = values[s.key] !== undefined ? values[s.key] : (s.value || '');
        const field = {
          dir,
          placeholder: s.builtIn || 'Translation…',
          value: current,
          onChange: (e) => setValues({ ...values, [s.key]: e.target.value })
        };
        return (
          <div key={s.key} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '10px 0', borderBottom: '1px solid #eee' }}>
            <div>
              <small style={{ color: '#888' }}>English{s.custom ? ' • custom text' : ''}</small>
              <div style={{ marginTop: 4, wordBreak: 'break-word' }}>{s.key}</div>
              {s.custom && <button type="button" className="btn btn-ghost" style={{ marginTop: 6 }} onClick={() => removeCustom(s.key)}>Delete custom text</button>}
            </div>
            <div>
              <small style={{ color: '#888' }}>{s.value ? 'Your translation (overrides built-in)' : s.builtIn ? 'Built-in translation shown — type to override' : 'Not translated — shows English'}</small>
              <div style={{ marginTop: 4 }}>
                {long
                  ? <textarea className="admin-textarea" style={{ width: '100%', boxSizing: 'border-box', minHeight: 84 }} {...field} />
                  : <input type="text" {...field} />}
              </div>
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: 16, paddingTop: 14, borderTop: '2px solid #eee' }}>
        <div className="form-section-title" style={{ marginBottom: 8 }}>Add a custom text</div>
        <span className="field-help" style={{ display: 'block', marginBottom: 8 }}>
          For text you wrote yourself in other admin pages (headings, banners…). Paste the English text exactly as it appears on the website, then its translation.
        </span>
        <textarea className="admin-textarea" style={{ minHeight: 60, width: '100%', boxSizing: 'border-box' }} placeholder="English text exactly as shown on the website"
          value={custom.key} onChange={(e) => setCustom({ ...custom, key: e.target.value })} />
        <textarea className="admin-textarea" style={{ minHeight: 60, width: '100%', boxSizing: 'border-box', marginTop: 8 }} placeholder="Translation"
          value={custom.value} onChange={(e) => setCustom({ ...custom, value: e.target.value })} />
        <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={addCustom}>+ Add Custom Text</button>
      </div>
    </div>
  );
}
