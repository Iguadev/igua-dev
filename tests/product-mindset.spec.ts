import { expect, test } from '@playwright/test';

const root = '/recursos/mentalidad-de-producto';

test('sidebar search reaches other pillars and restores the expanded list when cleared', async ({
  page,
  isMobile,
}) => {
  const path = root + '/aprender/entrevistas';
  await page.goto(path);
  const nav = page.getByRole('navigation', { name: 'En esta guía' });
  if (isMobile) await page.getByRole('button', { name: 'En esta guía' }).click();
  const field = nav.getByRole('searchbox', { name: 'Buscar artículos' });
  const toggle = nav.getByRole('button', { name: 'Artículos de Construir' });
  await toggle.click();
  await field.fill('zzzzzz');
  await expect(nav.getByRole('status')).toContainText('No encontramos artículos');
  await expect(nav.getByRole('link')).toHaveCount(0);
  await nav.getByRole('button', { name: 'Limpiar búsqueda' }).click();
  await expect(field).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await field.fill('SENALES');
  const hits = nav.getByRole('link');
  await expect(hits.nth(0)).toHaveAccessibleName('Lanzar Cómo leer las primeras señales');
  await expect(hits.nth(1)).toHaveAccessibleName('Medir Señales de tracción');
  await field.press('ArrowDown');
  await expect(hits.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();
  await expect(page).toHaveURL(path);
  await field.fill('metricas arbol');
  await field.press('Enter');
  await expect(page).toHaveURL(root + '/medir/arbol-de-metricas');
  if (isMobile) await expect(nav).toBeHidden();
  else await expect(field).toHaveValue('');
});

test('searching a translated heading keeps the reader in the same language', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en' + root + '/liderar');
  if (isMobile) await page.getByRole('button', { name: 'In this guide' }).click();
  const nav = page.getByRole('navigation', { name: 'In this guide' });
  await nav
    .getByRole('searchbox', { name: 'Search articles' })
    .fill('cases missing from the average');
  await nav.getByRole('link', { name: 'Measure Operations and metrics' }).click();
  await expect(page).toHaveURL('/en' + root + '/medir/operaciones-y-metricas');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Operations and metrics');
});

test('the table of contents links to the article headings and follows the reader', async ({
  page,
  isMobile,
}) => {
  const article = root + '/aprender/entrevistas';
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en' + article);
  const contents = page.getByRole('navigation', { name: 'On this page' });
  const toggle = contents.getByRole('button');
  if (isMobile) {
    await toggle.click();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(contents.getByRole('list')).toBeHidden();
    await toggle.press('Enter');
  }
  const headings = await page.locator('article h2').allTextContents();
  await expect(contents.getByRole('link')).toHaveText(headings);
  const hash = '#una-repregunta-por-vez';
  const link = contents.getByRole('link').nth(1);
  await expect(link).toHaveAttribute('href', hash);
  await link.press('Enter');
  await expect(page).toHaveURL('/en' + article + hash);
  if (isMobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator(hash)).toBeFocused();
  await expect(page.locator(hash + ' h2')).toBeInViewport({ ratio: 1 });
  const active = contents.locator('a[aria-current="location"]');
  await expect(active).toHaveText(headings[1]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(active).toHaveText(headings[0]);

  await page.goto('/pt' + article + hash);
  const translated = page.getByRole('navigation', { name: 'Nesta página' });
  await expect(translated.locator('a[aria-current="location"]')).toHaveAttribute('href', hash);
  await expect(page.locator(hash + ' h2')).toBeInViewport({ ratio: 1 });
});

test('the selected heading stays active when two links land at the bottom', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 1024 : 1440, height: 1440 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(root + '/aprender/entrevistas');
  const contents = page.getByRole('navigation', { name: 'En esta página' });
  await expect(page.getByRole('button', { name: 'En esta guía' })).toBeHidden();
  for (const index of [2, 3, 2]) {
    if (isMobile) await contents.getByRole('button').click();
    const link = contents.getByRole('link', { includeHidden: true }).nth(index);
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
});

test('article footers follow the sidebar across pillars and preserve the language', async ({
  page,
}) => {
  const guide = '/en' + root;
  const nav = page.getByRole('navigation', { name: 'Article navigation' });
  const previous = nav.getByRole('link', { name: /^Previous article/ });
  const next = nav.getByRole('link', { name: /^Next article/ });

  await page.goto(guide + '/aprender/lecturas');
  await expect(next).toHaveAccessibleName('Next article Build');
  await next.click();
  await expect(page).toHaveURL(guide + '/construir');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  await expect(previous).toHaveAccessibleName('Previous article Further reading on discovery');
  await next.click();
  await expect(page).toHaveURL(guide + '/construir/hipotesis-de-valor');
  await next.click();
  await expect(page).toHaveURL(guide + '/construir/problema-y-solucion');
  await previous.click();
  await expect(page).toHaveURL(guide + '/construir/hipotesis-de-valor');
});

test('the guide has no dead ends or wraparound links at its boundaries', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Navegación entre artículos' });
  await page.goto(root);
  await expect(nav.getByRole('link')).toHaveCount(1);
  await expect(nav.getByRole('link')).toHaveAccessibleName('Artículo siguiente Aprender');
  await page.goto(root + '/liderar/pedir-financiamiento');
  await expect(nav.getByRole('link')).toHaveCount(1);
  await expect(nav.getByRole('link')).toHaveAttribute(
    'href',
    root + '/liderar/estrategia-de-financiamiento',
  );
});

test('the guide lets readers browse every pillar without leaving the article', async ({
  page,
  isMobile,
}) => {
  await page.goto(root + '/aprender/lecturas');
  const nav = page.getByRole('navigation', { name: 'En esta guía' });
  const menu = page.getByRole('button', { name: 'En esta guía' });
  if (isMobile) {
    await expect(nav).toBeHidden();
    await menu.click();
  }
  await expect(nav.getByRole('link', { name: 'Lecturas para profundizar' })).toBeInViewport();
  await expect(nav.locator('a[aria-current="page"]')).toHaveText('Lecturas para profundizar');
  for (const [name, count] of [
    ['Aprender', 15],
    ['Construir', 12],
    ['Lanzar', 12],
    ['Medir', 9],
    ['Liderar', 13],
  ] as const) {
    const toggle = nav.getByRole('button', { name: 'Artículos de ' + name });
    if (name !== 'Aprender') await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('list')).toHaveCount(1);
    await expect(nav.getByRole('list').getByRole('link')).toHaveCount(count);
    await expect(page).toHaveURL(root + '/aprender/lecturas');
  }
  await nav.getByRole('link', { name: 'Cómo presentar un pedido de fondos' }).click();
  await expect(page).toHaveURL(root + '/liderar/pedir-financiamiento');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Cómo presentar un pedido de fondos',
  );
  if (isMobile) {
    await expect(nav).toBeHidden();
    await menu.click();
  }
  await expect(nav.locator('a[aria-current="page"]')).toBeInViewport();
  await nav.getByRole('link', { name: 'Liderar', exact: true }).click();
  await expect(page).toHaveURL(root + '/liderar');
  await expect(page.locator('#articulos a')).toHaveCount(13);
});

test('keyboard navigation keeps the language and distinguishes articles from overviews', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en' + root + '/medir');
  const nav = page.getByRole('navigation', { name: 'In this guide' });
  const menu = page.getByRole('button', { name: 'In this guide' });
  if (isMobile) {
    await menu.click();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await expect(nav).toBeHidden();
    await menu.press('Enter');
  }
  const toggle = nav.getByRole('button', { name: 'Build articles' });
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.press('Space');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await nav.getByRole('link', { name: 'Scoping an MVP' }).press('Enter');
  await expect(page).toHaveURL('/en' + root + '/construir/alcance-del-mvp');
  if (isMobile) await menu.click();
  await expect(nav.locator('a[aria-current="location"]')).toHaveText('Build');
  await expect(nav.locator('a[aria-current="page"]')).toHaveText('Scoping an MVP');
});
