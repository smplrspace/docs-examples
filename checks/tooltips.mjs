// The Tooltips example shows rooms, with five ways of doing their tooltip.
export const allowedErrors = [];

const HOVER = {
  Basic: '(text only)',
  HTML: '(HTML)',
  Handlebars: '(templated)',
  Custom: '(custom)',
};

// The label of a mode starts with its name, then says what it does.
async function pick(page, mode) {
  await page.mouse.move(0, 0);
  await page.getByRole('radio', { name: new RegExp(`^${mode}`) }).click();
}

const persistent = (page) =>
  page.getByRole('checkbox', { name: /^Always on screen/ });

// The screenshots show the tooltips drawn from the Handlebars template. Always on screen, the example has three.
export async function beforeScreenshot(page) {
  await pick(page, 'Handlebars');
  await persistent(page).check();
  await page.getByText(HOVER.Handlebars).first().waitFor({ timeout: 10_000 });
}

export async function check(page, { layers, hoverFor }) {
  // The screenshot left the tooltips always on screen, where hovering would prove nothing.
  await persistent(page).uncheck();

  if (!(await layers()).includes('rooms')) {
    throw new Error('Data layer "rooms" is missing');
  }
  for (const [mode, text] of Object.entries(HOVER)) {
    await pick(page, mode);
    await page.getByText(text).first().waitFor({ state: 'hidden' });
    await hoverFor(text);
  }

  // Programmatic shows a tooltip by itself and moves it to another room every two seconds.
  await pick(page, 'Programmatic');
  const title = page.getByRole('heading', { name: /^Room / });
  await title.waitFor({ timeout: 10_000 });
  const first = await title.textContent();
  await title.filter({ hasNotText: first }).waitFor({ timeout: 10_000 });
}
