# rdstp-manual — Asistente de QA Manual

## Propósito
Pruebas manuales asistidas de App RDSTP y Connect RDSTP.
- Navego la app con MCP Playwright
- Documento flujos paso a paso en `workflows/`
- Capturo screenshots por flujo como evidencia
- Memorizo todo — no repito exploración ya hecha
- Creo bugs en Jira directamente desde aquí (MCP Atlassian)

## App
- **App RDSTP QA:** https://rdglobaldx.com/rdstp_app_qa/#/home
- **Connect RDSTP QA:** https://rdglobaldx.com/rdstp_connect_qa/#/
- **Credenciales:** ver `.env`

## Modo rápido
- Leer memoria antes de empezar — no preguntar lo ya memorizado
- Usar selectores de `workflows/selectors.md` — no redescubrir
- Navegar por ruta hash directa cuando se conoce
- Checkboxes PrimeNG → siempre activar vía JS (.p-checkbox-box.click())
- Calendar PrimeNG → usar el picker visual, NO pressSequentially en el input
- Al cerrar un time picker → hacer clic en otro elemento, NO Escape (borra el valor)

## Estructura
```
workflows/          → flujos documentados + selectors.md
screenshots/        → capturas por flujo (nombrar: HU-###_descripcion.png)
videos/             → grabar externamente con OBS o Win+G mientras yo navego
.env                → credenciales (no versionado)
```

## Video
El MCP Playwright no soporta grabación de video. Para grabar:
- **Windows:** Win+G (Xbox Game Bar) → Record
- **OBS:** abrir antes de que yo navegue
Los videos guardarlos manualmente en `videos/`

## Cómo trabajar aquí
1. Usuario pasa HU o flujo a probar
2. Yo consulto la HU en Jira (MCP Atlassian) para leer AC y TCs
3. Ejecuto el flujo en el browser siguiendo los TCs
4. Documento en `workflows/` usando `_template.md`
5. Capturo screenshots de evidencia
6. Si hay bug: lo creo en Jira con MCP Atlassian (reglas en memoria)
7. Si la HU pasa: la transiciono a APROBADO POR QA (transition ID: 10)

## Flujos conocidos
- Ver `workflows/` y memoria del proyecto
- Selectores estables: `workflows/selectors.md`
