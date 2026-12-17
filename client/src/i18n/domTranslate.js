/*
 * Translates the page itself: the visible text, the attributes that people read
 * (placeholder, title, aria-label, alt, button value) and the page title. The
 * English original of each text is kept, so a language can be changed again and
 * again. Elements marked data-no-i18n (or class notranslate) are left alone.
 */
import { translateText, hasDictionary } from './engine';

const SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, SVG: 1, IFRAME: 1 };
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

const textRec = new WeakMap();   // text node or element -> { orig, applied }
let titleRec = null;
let observer = null;
let titleObserver = null;
const metaDesc = typeof document !== 'undefined' ? document.querySelector('meta[name="description"]') : null;
const originalDesc = metaDesc ? metaDesc.getAttribute('content') : '';

function skip(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentNode) {
    if (SKIP_TAGS[n.tagName.toUpperCase()]) return true;
    if (n.hasAttribute && (n.hasAttribute('data-no-i18n') || n.classList.contains('notranslate'))) return true;
  }
  return false;
}

function applyTextNode(node) {
  if (!node.parentNode || skip(node.parentNode)) return;
  if (node.parentNode.closest && node.parentNode.closest('[data-fx-split="1"]')) return;
  const rec = textRec.get(node);
  const orig = rec && node.nodeValue === rec.applied ? rec.orig : node.nodeValue;
  const target = hasDictionary() ? translateText(orig) : orig;
  if (!rec && target === orig) return;
  textRec.set(node, { orig, applied: target });
  if (node.nodeValue !== target) node.nodeValue = target;
}

/* a text that the home page splits into pieces (data-fx-split) is handled as one text */
function applyFxSplitEl(el) {
  if (!el || skip(el)) return;
  const rec = textRec.get(el);
  const currentText = norm(el.textContent);
  const orig = rec && currentText === norm(rec.applied) ? rec.orig : currentText;
  const target = hasDictionary() ? translateText(orig) : orig;
  if (!rec && norm(target) === orig) return;
  textRec.set(el, { orig, applied: target });
  if (currentText !== norm(target)) el.textContent = target;
}

function applyAttrs(el) {
  /* an iframe or a textarea is skipped for its text, but its title / placeholder is translated */
  const attrOnly = (el.tagName === 'IFRAME' || el.tagName === 'TEXTAREA')
    && !el.closest('[data-no-i18n],.notranslate')
    && !(el.parentNode && el.parentNode.nodeType === 1 && skip(el.parentNode));
  if (skip(el) && !attrOnly) return;

  ATTRS.forEach((attr) => {
    if (!el.hasAttribute(attr)) return;
    const store = `data-i18n-${attr}`;
    const applied = `data-i18n-applied-${attr}`;
    const current = el.getAttribute(attr);
    let orig = current;
    if (el.hasAttribute(store)) {
      const saved = el.getAttribute(store);
      orig = el.getAttribute(applied) === current ? saved : current;
    }
    const target = hasDictionary() ? translateText(orig) : orig;
    if (!el.hasAttribute(store) && target === orig) return;
    el.setAttribute(store, orig);
    el.setAttribute(applied, target);
    if (current !== target) el.setAttribute(attr, target);
  });

  if (el.tagName === 'INPUT' && /^(submit|button)$/i.test(el.type || '')) {
    const v = el.getAttribute('value');
    if (v) {
      const origV = el.getAttribute('data-i18n-value') || v;
      el.setAttribute('data-i18n-value', origV);
      el.setAttribute('value', hasDictionary() ? translateText(origV) : origV);
    }
  }
}

function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) { applyTextNode(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9) return;

  if (root.nodeType === 1) {
    applyAttrs(root);
    if (root.getAttribute('data-fx-split') === '1') applyFxSplitEl(root);
  }

  /* iframes and textareas are skipped for their text, their title / placeholder is translated */
  if (root.querySelectorAll) {
    Array.prototype.forEach.call(root.querySelectorAll('iframe[title], textarea[placeholder], textarea[aria-label]'), applyAttrs);
  }

  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(n) {
      if (n.nodeType === 1 && SKIP_TAGS[n.tagName.toUpperCase()]) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let n = tw.nextNode();
  while (n) {
    if (n.nodeType === 3) {
      applyTextNode(n);
    } else {
      applyAttrs(n);
      if (n.getAttribute('data-fx-split') === '1') applyFxSplitEl(n);
    }
    n = tw.nextNode();
  }
}

/* the page title can be set by the page itself; the English original of each title is remembered */
function applyHead() {
  const current = document.title;
  const orig = titleRec && current === titleRec.applied ? titleRec.orig : current;
  const target = hasDictionary() ? translateText(orig) : orig;
  titleRec = { orig, applied: target };
  if (current !== target) document.title = target;
  if (metaDesc) metaDesc.setAttribute('content', hasDictionary() ? translateText(originalDesc) : originalDesc);
}

function watchTitle() {
  const el = document.querySelector('title');
  if (!el || titleObserver || !window.MutationObserver) return;
  titleObserver = new MutationObserver(() => {
    if (titleRec && document.title === titleRec.applied) return;
    applyHead();
  });
  titleObserver.observe(el, { childList: true, characterData: true, subtree: true });
}

function connect() {
  if (observer && document.body) observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

/* translates the whole page now (after a language change or new translations) */
export function translatePage() {
  if (typeof document === 'undefined' || !document.body) return;
  watchTitle();
  if (observer) observer.disconnect();
  applyHead();
  walk(document.body);
  connect();
}

/* keeps translating what the page changes afterwards (React updates, new content) */
export function watchPage() {
  if (observer || !window.MutationObserver) return;
  observer = new MutationObserver((records) => {
    observer.disconnect();
    records.forEach((r) => {
      if (r.target && r.target.nodeType === 1 && r.target.getAttribute('data-fx-split') === '1') {
        applyFxSplitEl(r.target);
      } else if (r.type === 'characterData') {
        applyTextNode(r.target);
      } else {
        Array.prototype.forEach.call(r.addedNodes, (node) => walk(node));
      }
    });
    connect();
  });
  connect();
}
