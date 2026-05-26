# rdstp-manual — Asistente de QA Manual RDSTP

## Propósito
Pruebas manuales asistidas de App RDSTP y Connect RDSTP.
- Navegar la app con MCP Playwright
- Documentar flujos paso a paso en `workflows/`
- Capturar screenshots por flujo como evidencia
- Consultar HUs y TCs en Jira (MCP Atlassian) antes de ejecutar
- Reportar bugs en Jira directamente con MCP Atlassian
- No repetir exploración ya documentada — leer `workflows/` primero

## Ambientes y URLs

| Ambiente | URL |
|---|---|
| App RDSTP QA | https://rdglobaldx.com/rdstp_app_qa/#/ |
| App RDSTP PRD QA | https://rdglobaldx.com/rdstp_app_prd_qa/#/login |
| Connect RDSTP QA | https://rdglobaldx.com/rdstp_connect_qa/#/ |
| Connect RDSTP PRD QA | https://rdglobaldx.com/rdstp_connect_prd_qa/#/ |

**Credenciales:** ver `.env` (no versionado). Nunca poner credenciales en este archivo.

## Jira

- **Proyecto:** PRDTEST (PRD TEST)
- **Cloud:** tbtbglobaltest.atlassian.net
- **cloudId MCP:** `07249f17-36d8-4633-934f-f23fd0981860`
- **Asignado por defecto a:** Yohann Pardo (`accountId: 60ddc6cc285656006a90b20b`)

### IDs de transición PRDTEST (aplican a todos los tipos de issue)

| Estado | ID |
|---|---|
| Por hacer | 11 |
| En curso | 21 |
| Listo | 31 |
| En Espera | 41 |
| DESARROLLADO | 51 |
| PUBLICADO EN QA | 61 |
| EN PRUEBAS | 71 |
| APROBADO POR QA | 81 |

## Estructura del repositorio

```
workflows/          → flujos documentados + selectors.md
screenshots/        → capturas por flujo (nombrar: PRDTEST-###_descripcion.png)
videos/             → grabar externamente con OBS o Win+G mientras navego
.env                → credenciales (no versionado)
```

## Modo rápido — reglas de navegación

- Navegar siempre por ruta hash directa cuando se conoce (`#/samples`, `#/pickups`, etc.)
- Usar selectores de `workflows/selectors.md` — no redescubrir
- Checkboxes PrimeNG → siempre activar vía JS: `.p-checkbox-box.click()`
- Calendar PrimeNG → usar el picker visual, NO `pressSequentially` en el input
- Al cerrar un time picker → hacer clic en otro elemento, NO Escape (borra el valor)
- Radios Ionic/Angular → usar JS evaluate para hacer `.click()` en `ion-radio`
- Validación de campos → el aviso "This field is required" aparece solo después de blur (click al campo y luego click afuera) — aplica a casi todos los campos en App y Connect
- Emails del sistema RDSTP (validaciones, notificaciones) → llegan a **soportetbtb@yopmail.com**, no al buzón del usuario registrado

## Flujo de trabajo QA

1. Usuario pasa HU o flujo a probar
2. Consultar la HU en Jira (MCP Atlassian) para leer AC y TCs hijos
3. Ejecutar el flujo en el browser siguiendo los TCs uno por uno
4. Documentar en `workflows/PRDTEST-###_reporte.html` con evidencia
5. Capturar screenshots en `screenshots/`
6. Si hay bug → ver **Flujo de reporte de bugs** abajo
7. Si la HU pasa → transicionar a APROBADO POR QA (ID: 81) con comentario

## Flujo de reporte de bugs — OBLIGATORIO seguir en orden

1. Recopilar hallazgos y evidencia (screenshots, video si hay)
2. Generar el reporte HTML del bug en `workflows/BUG_nombre.html`
3. Presentar el HTML al usuario y preguntar: **"¿Reporto en Jira?"**
4. Esperar confirmación explícita — NUNCA crear sin confirmar
5. Crear el bug en Jira con MCP Atlassian (ver formato abajo)
6. Mover HU principal → **En Espera** (ID: 41)
7. Mover TCs fallidos → **En Espera** (ID: 41)
8. Enlazar bug a HU principal: `bug Blocks HU`
9. Enlazar bug a cada TC fallido: `bug Blocks TC`
10. Agregar comentario FAIL a cada TC fallido con referencia al bug
11. Bug queda en **Por hacer** (estado inicial al crearse)

## Formato de descripción de bugs en Jira

Usar siempre `contentFormat: "adf"` (ADF — Atlassian Document Format). NUNCA pasar markdown con `\n` como string — se dobla y queda garbled.

Estructura de secciones con `**Label:**` en línea (NO headings `###`):

```
**Descripción del bug:** texto

**Campo afectado:**
- Módulo: ...
- Campo: ...
- Condición: ...

**Pasos para reproducir:**
1. ...
2. ...

**Resultado esperado:** texto en línea

**Resultado actual:** texto en línea

**Impacto:**
- ...

**Evidencia:** link o referencia

**Ambiente:** URL del ambiente
**Descubierto durante:** HU/TC relacionado
```

Ver PRDTEST-107 como ejemplo de referencia de formato correcto.

## Formato de comentarios en TCs (Jira)

Solo texto plano con título del TC y veredicto. El usuario agrega los screenshots manualmente.

```
PASS ✅ / FAIL ❌ — TRF_NombreDelTC

Ejecutado por: José Díaz
Ambiente: Connect/App RDSTP PRD QA
Usuario: cuenta@yopmail.com (rol)
Fecha: YYYY-MM-DD

[resultado en 1-2 líneas]
```

**NO adjuntar HTML ni incluir el contenido del reporte en el comentario.**

## Reportes HTML de ejecución

- Archivo: `workflows/PRDTEST-###_reporte.html`
- Campo "Ejecutado por": siempre **José Díaz** — nunca mencionar Claude
- Incluir screenshots con ruta relativa `../screenshots/`
- Ver `workflows/_template.md` como base

## Reglas de estados Jira

- **NUNCA** mover HUs o TCs de estado sin instrucción explícita del usuario
- Cuando hay bugs bloqueantes: HU + TCs fallidos → En Espera (41)
- Cuando todos los TCs pasan: HU → APROBADO POR QA (81)
- TCs que pasan individualmente → APROBADO POR QA (81)
- Bugs recién creados quedan en Por hacer (estado inicial)

## Video de evidencia

El MCP Playwright no soporta grabación de video. Para grabar:
- **Windows:** Win+G (Xbox Game Bar) → Record
- **OBS:** abrir antes de navegar

Guardar videos manualmente en `videos/`.
