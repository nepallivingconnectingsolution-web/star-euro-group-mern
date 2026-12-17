/* a number from the address bar; -1 (never used) when it is not a number */
function toId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : -1;
}

module.exports = { toId };
