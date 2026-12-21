// Loads the signed-in user's last year of workouts through our read-only proxy (/api/hevy).

const DAY = 86400000;

async function get(path, params = {}) {
  const q = new URLSearchParams({ path, ...params });
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await fetch(`/api/hevy?${q}`, { credentials: 'same-origin' });
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 1500 * (attempt + 1))); continue; }
    if (r.status === 401) throw Object.assign(new Error('not_connected'), { code: 401 });
    if (!r.ok) throw new Error(`Hevy said ${r.status}`);
    return r.json();
  }
  throw new Error('Hevy is busy, try again in a minute');
}

export async function isConnected() {
  try {
    const me = await get('/v1/user/info');
    return me?.data || me || null;
  } catch {
    return null;
  }
}

export async function loadEverything(onProgress = () => {}) {
  const since = Date.now() - 365 * DAY;
  const workouts = [];
  for (let page = 1; page <= 60; page++) {
    const r = await get('/v1/workouts', { page, pageSize: 10 });
    const batch = r.workouts || [];
    workouts.push(...batch);
    onProgress(workouts.length);
    const oldest = batch.length ? Date.parse(batch[batch.length - 1].start_time) : 0;
    if (!batch.length || page >= (r.page_count || page) || oldest < since) break;
  }

  // Exercise templates tell us which muscle each exercise hits.
  const templates = {};
  for (let page = 1; page <= 20; page++) {
    const r = await get('/v1/exercise_templates', { page, pageSize: 100 });
    for (const t of r.exercise_templates || []) templates[t.id] = t;
    if (page >= (r.page_count || page)) break;
  }
  return { workouts, templates };
}
