// Akzentfarbe sofort setzen (vor dem ersten Bild), Rest in app.js
try { var a = localStorage.getItem('teller:accent'); if (a && a !== 'indigo') document.documentElement.dataset.accent = a; } catch (e) {}
