const VIGIA = /Indexing all PDF objects|XRef|xref/;
for (const k of ["log", "info", "warn", "error"]) {
  const orig = console[k].bind(console);
  console[k] = function () {
    try { const t = Array.prototype.map.call(arguments, String).join(" "); if (VIGIA.test(t)) { self.postMessage({ lienzooVigia: t.slice(0, 200) }); } } catch (e) {  }
    return orig.apply(console, arguments);
  };
}
await import("../lib/pdf.worker.min.mjs?v=6.5.438");
self.postMessage({ lienzooVigiaListo: true });
