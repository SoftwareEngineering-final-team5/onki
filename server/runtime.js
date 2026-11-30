(() => {
  let revision = 0;
  let pending = Promise.resolve();

  async function request(path, method, body) {
    const options = method ? {
      method,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    } : {};
    const response = await fetch('/api/' + path, options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || '서버 응답을 확인해 주세요.');
    return result;
  }

  window.onkiRuntime = {
    async load() {
      const result = await request('state');
      revision = result.revision;
      return result.state;
    },
    save(state) {
      const snapshot = structuredClone(state);
      pending = pending.catch(() => {}).then(async () => {
        const result = await request('state', 'PUT', { state: snapshot, revision });
        revision = result.revision;
      });
      return pending;
    },
    async run(path, data) {
      await pending;
      return request(path, 'POST', data);
    }
  };
})();
