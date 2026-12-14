(() => {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const limitedMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  const limitedCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;

  if (limitedMemory || limitedCpu || (connection && connection.saveData)) {
    document.documentElement.classList.add('low-performance');
  }
})();
