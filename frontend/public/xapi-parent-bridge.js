(() => {
  const SOURCE = 'les-cadas-h5p';
  let dispatcherTimer = null;
  let stateTimer = null;

  const emitState = () => {
    const contents = window.H5PIntegration && window.H5PIntegration.contents;
    if (!contents || typeof contents !== 'object') return;
    const contentUserData = Object.values(contents).flatMap(content => {
      if (!content || typeof content !== 'object' || !Array.isArray(content.contentUserData)) return [];
      return content.contentUserData;
    });
    if (!contentUserData.length) return;
    window.parent.postMessage({
      source: SOURCE,
      type: 'user-state',
      contentUserData,
    }, window.location.origin);
  };

  const attach = () => {
    const dispatcher = window.H5P && window.H5P.externalDispatcher;
    if (!dispatcher || typeof dispatcher.on !== 'function') return false;
    dispatcher.on('xAPI', event => {
      const statement = event && event.data && event.data.statement;
      if (!statement || typeof statement !== 'object') return;
      window.parent.postMessage({ source: SOURCE, type: 'xapi', statement }, window.location.origin);
    });
    if (stateTimer === null) {
      stateTimer = window.setInterval(emitState, 5000);
      window.addEventListener('pagehide', emitState);
      window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') emitState();
      });
    }
    return true;
  };

  if (!attach()) {
    let checks = 0;
    dispatcherTimer = window.setInterval(() => {
      checks += 1;
      if (attach() || checks >= 200) {
        if (dispatcherTimer !== null) window.clearInterval(dispatcherTimer);
        dispatcherTimer = null;
      }
    }, 25);
  }
})();
