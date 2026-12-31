// The Tooltips example shows rooms, with five ways of doing their tooltip.
export const allowedErrors = [];

const HOVER = {
  Basic: '(text only)',
  HTML: '(HTML)',
  Handlebars: '(templated)',
  Custom: '(custom)',
};

export async function check(page, { layers, hoverFor }) {
  // The label of a mode starts with its name, then says what it does.
  const pick = async (mode) => {
    await page.mouse.move(0, 0);
    await page.getByRole('radio', { name: new RegExp(`^${mode}`) }).click();
  };

  if (!(await layers()).includes('rooms')) {
    throw new Error('Data layer "rooms" is missing');
  }
  for (const [mode, text] of Object.entries(HOVER)) {
    // Basic is the one already selected.
    if (mode !== 'Basic') await pick(mode);
    await hoverFor(text);
  }

  // Programmatic shows a tooltip by itself and moves it to another room every two seconds.
  await pick('Programmatic');
  const title = page.getByRole('heading', { name: /^Room / });
  await title.waitFor({ timeout: 10_000 });
  const first = await title.textContent();
  await title.filter({ hasNotText: first }).waitFor({ timeout: 10_000 });
}
