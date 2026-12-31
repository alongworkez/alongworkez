// The only place that knows where the content comes from.
// Today the records are JSON files next to the page. When a server exists, set `base` to its address
// and `suffix` to '': `/api/profile`, `/api/fields` and `/api/interface` then return the same shapes.

const SOURCE = { base: 'data', suffix: '.json' };

async function read(resource) {
  const response = await fetch(`${SOURCE.base}/${resource}${SOURCE.suffix}`);
  if (!response.ok) throw new Error(`${resource}: ${response.status}`);
  return response.json();
}

export async function load() {
  const [profile, fields, text] = await Promise.all(['profile', 'fields', 'interface'].map(read));
  return { profile, fields, text };
}
