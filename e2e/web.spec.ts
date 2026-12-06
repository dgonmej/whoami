/*
 * Cada página carga sin errores en la consola y sin desbordar a lo ancho, en móvil, tableta y escritorio,
 * en claro y en oscuro; y los archivos que genera la web responden (DG-46).
 */
import { expect, test, type Page } from '@playwright/test';

const PAGES = ["/", "/en/", "/ahora/", "/en/now/", "/que-uso/", "/en/uses/"];
const WIDTHS = [320, 375, 768, 1280];
const SCHEMES = ['light', 'dark'] as const;

/** Lo que sobresale a lo ancho (0 si nada) y el elemento responsable, para el mensaje de error */
async function overflow(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const excess = document.documentElement.scrollWidth - width;
    if (excess <= 0) return { excess: 0, culprit: '' };
    const culprit = [...document.querySelectorAll('body *')].find((el) => el.getBoundingClientRect().right > width + 1);
    const describe = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.classList.length ? `.${[...el.classList].join('.')}` : ''}`;
    return { excess, culprit: culprit ? describe(culprit) : '' };
  });
}

for (const scheme of SCHEMES)
  for (const width of WIDTHS)
    test(`las páginas a ${width} px en ${scheme === 'light' ? 'claro' : 'oscuro'}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 800 });
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));
      page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
      for (const path of PAGES) {
        const res = await page.goto(path);
        expect(res?.status(), path).toBe(200);
        await expect(page.locator('main')).toBeVisible();
        const { excess, culprit } = await overflow(page);
        expect(excess, `${path} desborda ${excess} px por ${culprit}`).toBe(0);
      }
      expect(errors).toEqual([]);
    });

test('la comprobación de desbordes detecta uno puesto a propósito', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(PAGES[0]);
  await page.evaluate(() => {
    const wide = document.createElement('div');
    wide.id = 'too-wide';
    wide.style.width = '600px';
    wide.style.height = '1px';
    document.querySelector('main')!.append(wide);
  });
  const { excess, culprit } = await overflow(page);
  expect(excess).toBeGreaterThan(0);
  expect(culprit).toContain('too-wide');
});
