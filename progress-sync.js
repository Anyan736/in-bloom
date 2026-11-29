(() => {
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const same = (left, right) => left === right || (
    Array.isArray(left) && Array.isArray(right) && left.length === right.length
    && left.every((value, index) => same(value, right[index]))
  ) || (
    isRecord(left) && isRecord(right) && Object.keys(left).length === Object.keys(right).length
    && Object.keys(left).every(key => Object.hasOwn(right, key) && same(left[key], right[key]))
  );

  function merge(base, local, remote, field) {
    if (same(base, local)) return remote;
    if (same(base, remote) || same(local, remote)) return local;
    if (field === 'typingBest') return Math.max(local, remote);
    if (field === 'completed' || field === 'seen') {
      if (base.every(index => local.includes(index)) && base.every(index => remote.includes(index))) {
        return [...new Set([...local, ...remote])].sort((a, b) => a - b);
      }
    }
    if (field === 'history' && local.length && remote.length) {
      const commonLength = Math.min(local.length, remote.length);
      if (same(local.slice(0, commonLength), remote.slice(0, commonLength))) {
        return local.length >= remote.length ? local : remote;
      }
    }
    if (['days', 'fields', 'checks'].includes(field) && Array.isArray(local) && Array.isArray(remote)
      && local.length === remote.length) {
      return local.map((value, index) => merge(base?.[index], value, remote[index]));
    }
    if (isRecord(local) && isRecord(remote) && (base === undefined || isRecord(base))) {
      const keys = new Set([...Object.keys(local), ...Object.keys(remote)]);
      return Object.fromEntries([...keys].flatMap(key => {
        const value = merge(base?.[key], local[key], remote[key], key);
        return value === undefined ? [] : [[key, value]];
      }));
    }
    return local;
  }

  function mergeProgress(base, local, remote, reset = false) {
    const merged = merge(base, local, remote);
    if (!reset) return merged;
    return { ...local, review: merged.review, dictionary: merged.dictionary, typingBest: merged.typingBest };
  }

  const api = { same, mergeProgress };
  globalThis.BloomProgressSync = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
