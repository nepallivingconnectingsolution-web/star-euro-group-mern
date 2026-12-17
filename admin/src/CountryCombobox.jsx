import { useEffect, useId, useMemo, useState } from 'react';

/*
 * A text box that filters the country list as you type. Pick a country with
 * the mouse, or with the arrow keys and Enter. The value is always an exact
 * country name from the list: text that matches nothing is dropped on blur.
 *
 * options: [{ country, flagEmoji }]
 * value: the chosen country name ('' when none)
 * onChange(country, flagEmoji)
 */
export default function CountryCombobox({ options, value, onChange, placeholder = 'Type a country...', required = false }) {
  const listId = useId();
  const [query, setQuery] = useState(value || '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    // names that start with the text come first, then names that contain it
    return options
      .filter((o) => o.country.toLowerCase().includes(q))
      .sort((a, b) => {
        const aStarts = a.country.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.country.toLowerCase().startsWith(q) ? 0 : 1;
        return aStarts - bStarts || a.country.localeCompare(b.country);
      });
  }, [options, query]);

  // keep the highlighted row visible while the arrow keys move through the list
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, listId]);

  function pick(option) {
    setQuery(option.country);
    setOpen(false);
    onChange(option.country, option.flagEmoji);
  }

  function handleTyping(text) {
    setQuery(text);
    setOpen(true);
    setActive(0);
    // an exact name is chosen straight away
    const exact = options.find((o) => o.country.toLowerCase() === text.trim().toLowerCase());
    if (exact) onChange(exact.country, exact.flagEmoji);
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(matches.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && open && matches[active]) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setQuery(value || '');
    }
  }

  // leaving the box: keep the chosen country, or go back to it when the text matches nothing
  function handleBlur() {
    setOpen(false);
    const exact = options.find((o) => o.country.toLowerCase() === query.trim().toLowerCase());
    if (exact) {
      setQuery(exact.country);
      if (exact.country !== value) onChange(exact.country, exact.flagEmoji);
    } else {
      setQuery(value || '');
    }
  }

  return (
    <div className="country-combo">
      <input
        type="text"
        role="combobox"
        aria-label="Country"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        required={required}
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => handleTyping(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      />
      {open && (
        <ul id={listId} role="listbox" className="country-combo-list">
          {matches.length ? matches.map((o, i) => (
            <li
              key={o.country}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.country === value}
              className={[
                'country-combo-option',
                i === active ? 'is-active' : '',
                o.country === value ? 'is-selected' : ''
              ].join(' ').trim()}
              // mousedown (not click) so the box does not lose focus first
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="country-combo-flag">{o.flagEmoji}</span>
              <span>{o.country}</span>
            </li>
          )) : (
            <li className="country-combo-empty">No country matches &ldquo;{query}&rdquo;</li>
          )}
        </ul>
      )}
    </div>
  );
}
