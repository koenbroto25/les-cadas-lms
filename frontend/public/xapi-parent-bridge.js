(() => {
  const SOURCE = 'les-cadas-h5p';
  let timer = null;
  const attach = () => {
    const dispatcher = window.H5P && window.H5P.externalDispatcher;
    if (!dispatcher || typeof dispatcher.on !== 'function') return false;
    dispatcher.on('xAPI', event => {
      const statement = event && event.data && event.data.statement;
      if (!statement || typeof statement !== 'object') return;
      window.parent.postMessage({ source: SOURCE, type: 'xapi', statement }, window.location.origin);
    });
    return true;
  };
  if (!attach()) {
    let checks = 0;
    timer = window.setInterval(() => {
      checks += 1;
      if (attach() || checks >= 200) {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
      }
    }, 25);
  }
})();
