/* Helpers for the website page editors: read and write nested values without changing the original object */
const isIndex = (key) => /^\d+$/.test(key);

export function getPath(obj, path) {
  return path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), obj);
}

export function setPath(obj, path, value) {
  const [head, ...rest] = path.split('.');
  let copy;
  if (Array.isArray(obj)) copy = [...obj];
  else if (obj && typeof obj === 'object') copy = { ...obj };
  else copy = isIndex(head) ? [] : {};
  copy[head] = rest.length ? setPath(copy[head], rest.join('.'), value) : value;
  return copy;
}

export const isVideoFile = (url) => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(String(url || ''))
  || /youtube\.com|youtu\.be|vimeo\.com/i.test(String(url || ''));

/* move an item up or down in a list */
export function moved(list, index, direction) {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
