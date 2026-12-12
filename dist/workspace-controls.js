// The session inventory includes closed tabs. Only an explicit choice may add those to a comparison.
export function comparisonSelection(sessions, open, active, manual) {
  const available = new Set(sessions.filter(t => !t.busy || t.memory).map(t => t.id));
  if (manual) return [...manual].filter(id => available.has(id)).slice(0, 3);
  const candidates = new Set(sessions.filter(t => !t.demo && available.has(t.id)).map(t => t.id));
  const ids = (open || []).filter(id => candidates.has(id));
  if (ids.length <= 2) return ids;
  const partner = ids.find(id => id !== active);
  return ids.includes(active) ? [partner, active] : ids.slice(0, 2);
}

export function traceScope(state, mode, group = null) {
  if (!state.info) return null;
  const area = mode === 'area' ? state.area : null;
  if (mode === 'area' && !area) return null;
  const windowed = mode === 'window';
  const start = area?.start ?? (windowed ? state.start : state.info.start);
  const end = area?.end ?? (windowed ? state.end : state.info.end);
  if (!(end > start)) return null;
  const selected = area && new Set(area.trackIds);
  const allowed = group && new Set(group.tracks.map(track => track.id));
  const tracks = windowed || mode === 'filter' ? state.tracks : state.info.tracks;
  const trackIds = tracks.filter(t => t.count > 0 && (!selected || selected.has(t.id)) &&
    (!allowed || allowed.has(t.id))).map(t => t.id);
  return { start, end, trackIds };
}

// Keep only the reference needed by the worker, never args, raw JSON or large names.
export function selectionReference(record) {
  if (!record) return null;
  const result = {};
  for (const field of ['trackId','offset','length','endOffset','endLength','ts','dur','kind','value','depth','name','color','n']) {
    if (Number.isFinite(record[field])) result[field] = record[field];
  }
  return result;
}

export function revealOffset(row, top, height) {
  if (row.y < top) return row.y;
  if (row.y + row.h > top + height) return Math.min(row.y, row.y + row.h - height);
  return top;
}
