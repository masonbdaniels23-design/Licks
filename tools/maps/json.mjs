// JSON written for people: a value on one line when it fits (110 characters), else one entry a line.
export function prettyJSON(v, ind = '') {
  const one = JSON.stringify(v, null, 1)?.replace(/\n\s*/g, ' ').replace(/\[ /g, '[').replace(/ \]/g, ']');
  if (v === null || typeof v !== 'object' || one.length + ind.length <= 110) return one;
  const next = ind + ' ';
  if (Array.isArray(v)) return `[\n${v.map(x => next + prettyJSON(x, next)).join(',\n')}\n${ind}]`;
  return `{\n${Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${next}${JSON.stringify(k)}: ${prettyJSON(x, next)}`).join(',\n')}\n${ind}}`;
}
