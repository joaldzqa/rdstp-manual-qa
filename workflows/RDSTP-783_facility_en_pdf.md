# TRF — Display Facility Information in TRF PDF — HU: RDSTP-783

## Contexto
- **HU:** RDSTP-783
- **Ambiente:** App RDSTP QA
- **Cuenta de prueba:** diego.rodriguez@tbtbglobal.com (HCP)
- **Rol:** HCP
- **Fecha:** 2026-05-15

## Precondiciones
- Sesión activa como HCP en App RDSTP QA
- Al menos una Private Practice registrada en el perfil

## Pasos

| # | Acción | Resultado esperado | Resultado actual | Estado |
|---|--------|--------------------|------------------|--------|
| 1 | Ir a Samples → New Test Requisition Form | Se abre el formulario TRF | Formulario abierto | ✅ |
| 2 | Seleccionar paciente "aaaaaa - ID: 7777777" | Paciente seleccionado | Seleccionado | ✅ |
| 3 | Llenar fecha (05/15/2026) desde el calendar picker | Fecha aceptada | 05/15/2026 | ✅ |
| 4 | Llenar hora con botón "Current Time" | Hora establecida | 09:26 | ✅ |
| 5 | Seleccionar Intended Use → Baseline assessment | Checkbox marcado | Marcado | ✅ |
| 6 | Seleccionar Past Treatment History → Yes (ERT) | Checkbox marcado | Marcado | ✅ |
| 7 | Seleccionar Test Type → IgG → Laronidase (Aldurazyme) IgG Antibody | Checkbox marcado | Marcado | ✅ |
| 8 | En Facility Information → seleccionar "Private practice" | Aparece dropdown de private practices | Aparece | ✅ |
| 9 | Seleccionar private practice "ajhhj" | Facility seleccionada | ajhhj seleccionada | ✅ |
| 10 | Marcar 2 checkboxes legales | Habilitado botón Continue | Continue habilitado | ✅ |
| 11 | Click Continue → Summary Review | Se muestra resumen con "Facility: ajhhj" | Correcto | ✅ |
| 12 | Click Save → TRF Saved | Confirmación de guardado | "Test Requisition Form succesfully saved" | ✅ |
| 13 | Click ícono de preview del TRF | Se abre PDF en nueva pestaña | PDF abierto (RDSTP_TRF_043025) | ✅ |
| 14 | Verificar sección top-left "Sanofi Rare Disease Specialty Testing Program" | Campos Facility populados | Ver tabla abajo | ✅ |

## Verificación de campos en PDF (AC1 y AC2)

| Campo PDF | Valor mostrado | Fuente (Facility "ajhhj") | Estado |
|---|---|---|---|
| Facility name | ajhhj | Facility record: Name | ✅ |
| Addresss | 87654 | Facility record: Street Address | ✅ |
| City, State ZIP | Maroa, Amazonas 456 | City + State + ZIP concatenados | ✅ |
| Phone | +58 11114711 | Facility record: Phone Number | ✅ |

## Screenshots
- `screenshots/RDSTP-783_trf_form_completo.png` — Formulario TRF completo
- `screenshots/RDSTP-783_summary_review.png` — Summary Review con Facility
- `screenshots/RDSTP-783_pdf_full.png` — PDF completo
- `screenshots/RDSTP-783_pdf_facility_section.png` — Sección Facility en PDF (evidencia principal)

## Resultado general
- [x] ✅ Aprobado — HU RDSTP-783 funciona correctamente

## Observaciones
- El label "Addresss" en el PDF tiene 3 letras "s" — posible typo en el template del PDF (no es un bug de datos, es un error tipográfico en el label)
- El botón "Current Time" funcionó correctamente en esta sesión (contradiciendo el bug RDSTP-801 — podría ser intermitente)
- Los campos se concatenan correctamente: City + ", " + State + " " + ZIP
