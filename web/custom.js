// Si el usuario cargó los datos de su zona (pestaña "Tu zona" del Laboratorio), reemplaza window.CASE.
(function () {
  try {
    var z = JSON.parse(localStorage.getItem("dca-zone") || "null");
    if (z && z.vars && z.vars.length) { window.CASE_DEFAULT = window.CASE; window.CASE = { vars: z.vars }; window.ZONE = { name: z.name || "", bbox: z.bbox || "" }; }
  } catch (e) {}
})();
