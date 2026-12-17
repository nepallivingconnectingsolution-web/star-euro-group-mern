/*
 * A text split into words, so each word can be hovered (home page highlight).
 * With intro, the words rise one after another when the page opens.
 */
export default function SplitWords({ text, intro = false }) {
  const words = String(text || '').trim().split(/\s+/);
  return words.map((word, index) => (
    <span key={index}>
      <span
        className={`w${intro ? ' w-in' : ''}`}
        style={intro ? { animationDelay: `${(0.75 + index * 0.07).toFixed(2)}s` } : undefined}
      >
        {word}
      </span>
      {index < words.length - 1 ? ' ' : null}
    </span>
  ));
}
