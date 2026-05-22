/**
 * Generador de reporte HTML con screenshots.
 * Usar AL FINAL del flujo de prueba, no durante.
 *
 * Uso en browser_run_code_unsafe:
 *   const reporte = await generarReporte(page, pasos, rutaArchivo);
 */

async function generarReporte(page, pasos, rutaArchivo) {
  // pasos = [{ titulo, url, descripcion }]
  // Navega a cada URL, toma screenshot, genera HTML

  const fs = require('fs');
  const path = require('path');
  const screenshots = [];

  for (const paso of pasos) {
    await page.goto(paso.url, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);

    // Screenshot como base64
    const imgBuffer = await page.screenshot({ fullPage: false });
    const base64 = imgBuffer.toString('base64');
    screenshots.push({ ...paso, base64 });
  }

  // Generar HTML
  const fecha = new Date().toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const seccionesHTML = screenshots.map((s, i) => `
    <div class="paso">
      <h3>${i + 1}. ${s.titulo}</h3>
      <p class="desc">${s.descripcion || ''}</p>
      <img src="data:image/png;base64,${s.base64}" alt="${s.titulo}" />
    </div>
  `).join('');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Reporte QA — ${fecha}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 1100px; margin: 0 auto; padding: 20px; color: #333; }
  h1 { color: #1a4a8a; border-bottom: 2px solid #1a4a8a; padding-bottom: 8px; }
  h3 { color: #2c6fad; margin-top: 30px; }
  .desc { color: #555; font-style: italic; margin: 4px 0 10px; }
  img { width: 100%; border: 1px solid #ddd; border-radius: 4px; }
  .paso { margin-bottom: 40px; }
  .meta { color: #888; font-size: 0.9em; margin-bottom: 20px; }
  .pass { color: #2e7d32; font-weight: bold; }
  .fail { color: #c62828; font-weight: bold; }
</style>
</head>
<body>
  <h1>Reporte QA Manual</h1>
  <p class="meta">Fecha: ${fecha} &nbsp;|&nbsp; Generado por: Claude (MCP Playwright)</p>
  ${seccionesHTML}
</body>
</html>`;

  fs.writeFileSync(rutaArchivo, html, 'utf8');
  return `Reporte generado: ${rutaArchivo} (${screenshots.length} pantallazos)`;
}

module.exports = { generarReporte };
