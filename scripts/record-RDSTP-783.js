/**
 * Grabación de video — HU RDSTP-783
 * Uso: node scripts/record-RDSTP-783.js
 * Video guardado en: videos/RDSTP-783/
 */
const { chromium } = require('../../tbtb-v2/node_modules/playwright');
const path = require('path');
const fs = require('fs');

const VIDEO_DIR = path.resolve(__dirname, '../videos/RDSTP-783');
const SCREENSHOTS_DIR = path.resolve(__dirname, '../screenshots');
if (!fs.existsSync(VIDEO_DIR)) fs.mkdirSync(VIDEO_DIR, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 500 });
  const context = await browser.newContext({
    recordVideo: { dir: VIDEO_DIR, size: { width: 1920, height: 1080 } },
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  // 1. Login
  console.log('1. Login...');
  await page.goto('https://rdglobaldx.com/rdstp_app_qa/#/login');
  await page.locator('input[placeholder="example.email@gmail.com"]').fill('diego.rodriguez@tbtbglobal.com');
  await page.locator('input[placeholder="Enter at least 8+ characters"]').fill('@Diego123');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL('**/rdstp_app_qa/#/home', { timeout: 15000 });
  await page.waitForTimeout(2000);

  // Descartar cualquier popup de notificaciones
  await page.evaluate(() => {
    // OneSignal slidedown
    const slideBtn = document.querySelector(
      '#onesignal-slidedown-container .slidedown-button-secondary, ' +
      '#onesignal-slidedown-container button:last-child'
    );
    if (slideBtn) slideBtn.click();
    // OneSignal dialog completo — botón "Later" / "No thanks"
    document.querySelectorAll('button').forEach(b => {
      if (/later|no thanks|cancelar/i.test(b.textContent)) b.click();
    });
  });
  await page.waitForTimeout(800);

  // 2. Ir a Home y click en New TRF (sin modal)
  console.log('2. New TRF...');
  await page.goto('https://rdglobaldx.com/rdstp_app_qa/#/home');
  await page.waitForTimeout(2000);
  // Descartar modal si aparece en home
  await page.evaluate(() => {
    document.querySelectorAll('button').forEach(b => {
      if (/later|no thanks|cancelar/i.test(b.textContent)) b.click();
    });
  });
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: /New Test Requisition Form/i }).click();
  await page.waitForTimeout(2500);

  // 3. Paciente
  console.log('3. Paciente...');
  await page.evaluate(() => document.querySelector('app-search-select-v2 input').focus());
  await page.waitForTimeout(600);
  await page.locator('app-search-select-v2 input').type('aaaaaa', { delay: 100 });
  await page.waitForTimeout(2500);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);

  // 3b. Current Treatment — necesario para que aparezcan los test types
  console.log('3b. Current Treatment...');
  const treatmentDropdown = page.locator('p-dropdown[formcontrolname="currentTreatment"], p-dropdown').first();
  await treatmentDropdown.click().catch(() => {});
  await page.waitForTimeout(800);
  // Seleccionar Laronidase en el dropdown
  const laronidaseOpt = page.locator('p-dropdownitem li, li.p-dropdown-item').filter({ hasText: /Laronidase/i }).first();
  if (await laronidaseOpt.isVisible().catch(() => false)) {
    await laronidaseOpt.click();
  } else {
    // Intentar con evaluate
    await page.evaluate(() => {
      const items = [...document.querySelectorAll('p-dropdownitem li, li.p-dropdown-item, .p-dropdown-item')];
      const item = items.find(i => i.textContent.includes('Laronidase'));
      if (item) item.click();
    });
  }
  await page.waitForTimeout(800);

  // 4. Fecha — usar el calendar picker
  console.log('4. Fecha...');
  await page.locator('app-trf-sample-form p-calendar[formcontrolname="collectionDate"] input').click();
  await page.waitForTimeout(800);
  const day15 = page.locator('.p-datepicker-calendar td:not(.p-datepicker-other-month) span').filter({ hasText: /^15$/ });
  await day15.click();
  await page.waitForTimeout(600);

  // 5. Hora — botón Current Time
  console.log('5. Hora...');
  await page.locator('app-trf-sample-form p-calendar[formcontrolname="collectionTime"] input').click();
  await page.waitForTimeout(1000);
  const currentTimeBtn = page.locator('.p-datepicker button').filter({ hasText: /Current Time/i });
  await currentTimeBtn.click();
  await page.waitForTimeout(600);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(600);

  // Screenshot debug del formulario tras fecha/hora
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'RDSTP-783_script_form_state.png'), fullPage: true });
  console.log('  Screenshot form state guardado');

  // 6. Checkboxes por texto
  console.log('6. Checkboxes...');
  // Debug: ver qué checkboxes hay disponibles
  const cbTexts = await page.evaluate(() =>
    [...document.querySelectorAll('p-checkbox')].map((cb, i) => {
      const c = cb.closest('div, li, ion-item') || cb.parentElement;
      return i + ': ' + (c?.textContent?.trim().substring(0, 70) || '?');
    })
  );
  cbTexts.forEach(t => console.log(' CB', t));

  const checkByText = async (text) => {
    const found = await page.evaluate((t) => {
      for (const pcb of document.querySelectorAll('p-checkbox')) {
        const container = pcb.closest('div, li, ion-item, .p-field') || pcb.parentElement;
        if (container?.textContent?.includes(t)) {
          const box = pcb.querySelector('.p-checkbox-box');
          if (box) { box.click(); return true; }
        }
      }
      return false;
    }, text);
    if (!found) console.warn('  ⚠️ No encontrado:', text);
    await page.waitForTimeout(500);
  };

  await checkByText('Baseline assessment');
  await checkByText('Yes');  // Past Treatment History ERT
  await checkByText('Laronidase (Aldurazyme) IgG Antibody');

  // 7. Facility — click directo en la opción, sin ArrowDown (evita ir a "Register here")
  console.log('7. Facility...');
  await page.getByRole('radio', { name: 'Private practice' }).click();
  await page.waitForTimeout(1200);
  // Click en el input con force para ignorar el wrapper interceptor
  await page.locator('input[placeholder="Select your private practice"]').click({ force: true });
  await page.waitForTimeout(1200);
  // Hacer click en la opción "ajhhj" del dropdown
  const ajhhjOption = page.locator('ion-item, li, [class*="option"]').filter({ hasText: /^ajhhj$/ }).first();
  if (await ajhhjOption.isVisible().catch(() => false)) {
    await ajhhjOption.click();
  } else {
    // Fallback: buscar por evaluate en cualquier elemento visible con texto "ajhhj"
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.textContent.trim() === 'ajhhj') {
          const el = node.parentElement;
          if (el && el.offsetParent) { el.click(); break; }
        }
      }
    });
  }
  await page.waitForTimeout(800);

  // 8. Checkboxes legales — últimos 2
  console.log('8. Checkboxes legales...');
  await page.evaluate(() => {
    const all = [...document.querySelectorAll('p-checkbox')];
    console.log('Total p-checkboxes:', all.length);
    all.slice(-2).forEach(cb => cb.querySelector('.p-checkbox-box')?.click());
  });
  await page.waitForTimeout(600);

  // Screenshot pre-Continue para debug
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'RDSTP-783_script_preContinue.png') });
  console.log('  Screenshot pre-Continue guardado');

  // 9. Continue
  console.log('9. Continue...');
  const continueBtn = page.getByRole('button', { name: /Continue/i });
  const isEnabled = await continueBtn.isEnabled().catch(() => false);
  console.log('  Continue habilitado:', isEnabled);
  if (!isEnabled) {
    // Screenshot del estado del form para diagnóstico
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'RDSTP-783_script_debug.png'), fullPage: true });
    console.log('  ❌ Continue deshabilitado — ver screenshot debug');
    await context.close();
    await browser.close();
    return;
  }
  await continueBtn.click();
  await page.waitForTimeout(2500);

  // 10. Save
  console.log('10. Save...');
  await page.getByRole('button', { name: /Save/i }).click();
  await page.waitForTimeout(3000);

  // 11. Abrir PDF
  console.log('11. PDF...');
  try {
    const [pdfPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }),
      page.locator('ion-icon[name*="eye"], img[src*="preview"], [title*="preview"]').first().click(),
    ]);
    if (pdfPage) {
      await pdfPage.waitForLoadState('load');
      await pdfPage.waitForTimeout(4000);
      await pdfPage.screenshot({ path: path.join(SCREENSHOTS_DIR, 'RDSTP-783_video_pdf_facility.png') });
    }
  } catch (e) {
    console.warn('  PDF no abierto:', e.message);
  }

  await page.waitForTimeout(2000);
  await context.close();
  await browser.close();
  console.log('✅ Video guardado en:', VIDEO_DIR);
})();
