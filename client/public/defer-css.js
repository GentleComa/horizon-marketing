// Defer non-critical CSS loading
// This script loads the full CSS after the page has rendered
(function() {
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/src/index.css';
  link.media = 'print';
  link.onload = function() {
    this.media = 'all';
  };
  document.head.appendChild(link);
})();
