# Selectores estables — App RDSTP QA

> Estos selectores son CSS/atributo estables (no refs dinámicos). Usar directamente en browser_type, browser_click, etc.

## Login (#/login)
```
Email:      input[placeholder='example.email@gmail.com']
Password:   input[placeholder='Enter at least 8+ characters']
Botón:      button[name='Log in']  → si falla usar snapshot para ref del botón
```

## TRF Form — Patient Information
```
Paciente dropdown (abrir): app-search-select-v2 ion-icon  → click para abrir
Paciente input búsqueda:   usar JS: document.querySelector('app-search-select-v2 input').focus()
```

## TRF Form — Sample Information
```
Fecha:      app-trf-sample-form p-calendar[formcontrolname='collectionDate'] input
            → pressSequentially('05152026', {slowly: true})
Hora:       app-trf-sample-form p-calendar[formcontrolname='collectionTime'] input
            → usar botón "Current Time" desde el picker (botón dentro del dialog)

Cierre calendario: press Escape  ← OJO: Escape borra la hora, hacer clic fuera en vez
```

## TRF Form — Checkboxes PrimeNG (p-checkbox)
> Los refs cambian pero el índice en la lista de p-checkbox es estable por sesión.
> Usar JS: document.querySelectorAll('p-checkbox')[N].querySelector('.p-checkbox-box').click()

```
Índices en formulario TRF (orden de aparición):
  0  → Baseline assessment (Intended use)
  1  → Adverse event (Intended use)
  2  → Ongoing monitoring (Intended use)
  3  → Yes — Past Treatment History ERT
  4  → No — Past Treatment History ERT
  5  → Laronidase (Aldurazyme) IgG Antibody
  6  → Laronidase (Aldurazyme) IgE Antibody
  7  → Complement activation C3a
  8  → Serum tryptase
  9  → Laronidase rfx (Aldurazyme) Neutralizing Antibody
  10 → Checkbox legal 1
  11 → Checkbox legal 2
```

## TRF Form — Facility Information
```
Radio Private practice:  page.getByRole('radio', { name: 'Private practice' })
Radio Hospital:          page.getByRole('radio', { name: 'Hospital' })

Private practice input (abrir): JS: document.querySelector('input[placeholder="Select your private practice"]').focus()
Hospital input (abrir):         JS: document.querySelector('input[placeholder="Select your hospital"]').focus()
```

## TRF Form — Modal "Were your samples collected?"
```
Opción No:   ion-checkbox que contiene "No" → click en label
             locator('ion-checkbox').filter({ hasText: 'No' }).locator('label').click()
Botón Send:  getByRole('button', { name: 'Send' })
```

## Logout
```
Log out container:  snapshot → buscar listitem con "Log out"
Confirm logout:     getByRole('button', { name: 'Confirm' })
```

## App Login — ion-input (Ionic)
```
Email nativo:    input[placeholder='example.email@gmail.com']   → mouse.click(x,y) luego keyboard.type
Password nativo: input[placeholder='Enter at least 8+ characters']
Botón Log in:    buscar con getBoundingClientRect() y mouse.click — NO usar locator (puede timeout)

Patrón correcto:
  const box = await page.evaluate(() => {
    const inp = document.querySelector('input[placeholder="example.email@gmail.com"]');
    const r = inp.getBoundingClientRect();
    return { x: r.x + r.width/2, y: r.y + r.height/2 };
  });
  await page.mouse.click(box.x, box.y);
  await page.keyboard.press('Control+a'); await page.keyboard.press('Delete');
  await page.keyboard.type('email@ejemplo.com');
```

## Connect Login — ion-input (mismo patrón que App)
```
URL login: https://rdglobaldx.com/rdstp_connect_qa/#/admin-login
Email:     input[placeholder*='email']   (nativo dentro de ion-input)
Password:  input[type='password']
→ Mismo patrón: mouse.click + keyboard.type sobre el input NATIVO (no ion-input)
→ ion-input.value no refleja cambios — verificar con input.value del nativo
```

## Create Account — Flujo HCP
```
Tipo de usuario:   click en "Health Care Provider (HCP)" → "Start registration"

Step 1 "Account details":
  Nombre/Apellido: input[placeholder='Enter your name'] (×2, primero=nombre, segundo=apellido)
  Email:           input[placeholder='Enter your email']
  Password:        input[placeholder='Enter at least 8+ characters'] (max 15 chars)
  Phone code:      → ver sección PHONE CODE abajo
  Phone:           input[placeholder='Enter your phone number']
  Specialty/Country/State/City: app-search-select-v2 → click ion-icon → keyboard.type → div.item click
  NPI (solo USA):  input con placeholder NPI
  CRM (Brasil):    input[placeholder*='Conselho'] → formato OBLIGATORIO: "CRM-SP 123456"
                   (CRM-XX ###### donde XX = estado de 2 letras, 6 dígitos)

  → Click fuera para disparar validación antes de Next

Flujo de preguntas (después de Next del step 1):
  "Have you previously ordered a test?" → "No, this is my first time" → Next
  "Do you have a laboratory account?" → "No, I do not have an account" → Next
  "Type of registration" → "Regular" → Next

Step 2/4 "Workplace":
  Tipo locación:   input[placeholder='Select the type of location'] → parentElement.click → div.item
  Institución:     input[placeholder='Select the institution you work for'] → keyboard.type → div.item
                   Si no hay resultados (ej: país sin instituciones): click "Register it here"
  Institución nueva: 
    input[placeholder='Insert the institution name you work for']
    input[placeholder='Specify your address']
    input[placeholder='Insert zip code or postal code']
  → Click Save → luego Next (Next se habilita tras Save)

Step 3/4 "Results delivery + Services":
  PARTE 1 — delivery: click en .box.box-section-0 que contiene "Labcorp Link"
             (la card se marca como .box-selected al hacer click en su centro)
  PARTE 2 — Services: scroll panel hacia abajo → input[type='checkbox'] → mouse.click(getBoundingClientRect center)
             Ambas partes son necesarias para habilitar Next

Step 4/4 "Digital signature":
  Click "Create my digital signature" → tab "Type" → input[placeholder='Please write your name']
  → Save → cerrar modal "Signature created correctly"
  → scroll panel abajo → ion-checkbox[1].click() (Terms) + ion-checkbox[2].click() (Privacy) vía evaluate
  → button "Complete registration"
  → Modal "Please confirm registration" = cuenta creada ✓
```

## Phone Code Dropdown (Create Account)
```
El dropdown de phone code (app-search-select-v2 índice 0) NO filtra por texto al escribir.
Es una ion-list virtual de todos los países en orden alfabético (scrollHeight ≈ 12512px).

PATRÓN CORRECTO:
  1. Click en ion-icon del componente para abrir
  2. Scroll directo en ion-list: document.querySelector('ion-list.hydrated').scrollTop = N
  3. Encontrar div.item con texto exacto "País+código" y hacer .click()

Valores de scrollTop por país:
  Brazil (+55):         scrollTop ≈ 1850
  United States (+1):   scrollTop ≈ 11550
  (Ajustar ±200 si no aparece el país buscado en viewport)

NO USAR keyboard.type para filtrar — no funciona en este componente.
```

## Connect Users — Aprobar enrollment HCP
```
Scroll container: .user-request-content  → scrollTop = 0 antes de buscar
Botón aprobar (✓): getByRole('button', { name: 'icon-check' }).first().click({ force: true })
                   OJO: usar scrollIntoView antes si el card está fuera de vista
Modal aprobación:
  Input Labcorp #: ion-modal ion-input → mouse.click(getBoundingClientRect) + keyboard.type
                   Mínimo 8 dígitos numéricos (ej: '99990011')
  Confirm:         esperar ng-valid en ion-input → click Confirm → click Yes → click "Grant access"
```

## Notas importantes
- Los **refs** (e1606, e2048, etc.) cambian cada sesión → no guardarlos
- Los **selectores CSS con formcontrolname** son estables entre sesiones
- Los **p-checkbox** siempre se activan vía JS (.p-checkbox-box.click()) — el click normal falla
- Los **custom-checkbox** (Services en Create Account) → mouse.click en getBoundingClientRect center
- Los **ion-checkbox** (Terms/Privacy) → .click() vía evaluate directo en el elemento
- El **panel derecho del formulario** (Create Account) tiene scroll propio → usar page.mouse.wheel(0, N) con mouse posicionado en x≈1050 (NO window.scrollTo)
- El **phone code dropdown** NO filtra por texto → scroll ion-list.hydrated via .scrollTop = N
- **CRM (Brasil)**: formato "CRM-SP 123456" (CRM-XX + espacio + 6 dígitos) — validación estricta
- **Results delivery cards**: .box.box-section-0 → click en centro → clase .box-selected; ADEMÁS marcar ≥1 Services checkbox
- La cuenta queda creada en el sistema tras el modal "Please confirm registration" (sin necesidad de verificar email para que aparezca en LabCorp admin)
- El **calendar picker de fecha** acepta pressSequentially con formato 'MMDDYYYY' (sin separadores)
- El **calendar picker de hora**: NO usar Escape para cerrar (borra el valor), hacer clic en otro elemento
- Los **ion-input**: interactuar con el input NATIVO interno, no el componente ion-input
- El **phone code dropdown** (+507): usar mouse.click en bounding box del parentElement (NO evaluate click)
- Dropdowns PrimeNG: parentElement.click() → keyboard.type → tree walker para seleccionar opción
