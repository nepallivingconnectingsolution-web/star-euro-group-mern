/* the lines of a text field, without list marks ("• Welding" becomes "Welding") */
export function textLines(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, '').trim())
    .filter(Boolean);
}
