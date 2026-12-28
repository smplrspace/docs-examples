// The Tooltips example shows rooms, with five ways of doing their tooltip.
export const allowedErrors = [];

const HOVER = {
  Basic: '(text only)',
  HTML: '(HTML)',
  Handlebars: '(templated)',
  Custom: '(custom react component)',
};

export async function check(page, { layers, hoverFor }) {
  const pick = async (method) => {
    await page.mouse.move(0, 0);
    await page
      .locator('.ant-radio-button-wrapper')
      .getByText(method, { exact: true })
      .click();
  };

  if (!(await layers()).includes('rooms')) {
    throw new Error('Data layer "rooms" is missing');
  }
  for (const [method, text] of Object.entries(HOVER)) {
    // Basic is the one already selected.
    if (method !== 'Basic') await pick(method);
    await hoverFor(text);
  }

  // Programmatic shows a tooltip by itself and moves it to another room every two seconds.
  await pick('Programmatic');
  await page.mouse.move(0, 0);
  const selector = '.smplr-wrapper > div:not(.smplr-embed) h3';
  const title = page.locator(selector);
  await title.waitFor({ timeout: 10_000 });
  const first = await title.textContent();
  await page.waitForFunction(
    ([css, name]) => document.querySelector(css)?.textContent !== name,
    [selector, first],
    { timeout: 10_000 },
  );
}
