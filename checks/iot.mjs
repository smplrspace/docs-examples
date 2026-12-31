// The IoT example draws four data layers, with tooltips.
export const allowedErrors = [];

// Its 2D is wrong until it is rebuilt.
export const skip2d = 'PLT-791';

// It opens on a still preview, and the viewer starts on a click on its button, in the middle. The button is the first
// drawing to show, and a layer of the viewer sits over it, so the click goes to the viewer itself.
export async function start(page) {
  await page.locator('.smplr-embed svg').first().waitFor();
  await page.locator('.smplr-embed').click();
}

export async function check(page, { layers, hoverFor, hoverElement }) {
  const added = await layers();
  for (const id of ['stalls', 'sensors', 'beacons', 'beacons-range']) {
    if (!added.includes(id)) throw new Error(`Data layer "${id}" is missing`);
  }
  // The beacon ranges have no tooltip, so an empty layer is looked for in all four.
  const empty = await page.evaluate(() =>
    Object.entries(window.__smplr.added)
      .filter(([, layer]) => !layer.ids.length)
      .map(([id]) => id),
  );
  if (empty.length) {
    throw new Error(`Data layers with no data: ${empty.join(', ')}`);
  }

  // One tooltip for each layer that has one: a layer can be added and still show nothing.
  // The stalls are large enough to find by sweeping, and their data has no id to point at.
  await hoverFor(/\d+ hits/);
  await hoverElement('sensors', /^Sensor /);
  await hoverElement('beacons', /range: \d/);
}
