import { loadSmplrJs } from '@smplrspace/smplr-loader';
import { type Room, rooms, SPACE } from './data';
import {
  formatRate,
  handlebarsTooltip,
  htmlTooltip,
  tooltipPosition,
} from './tooltips';

// The color scale of each mode
const COLORS = {
  Basic: 'Purples',
  HTML: 'Blues',
  Handlebars: 'Greens',
  Custom: 'Oranges',
  Programmatic: 'Reds',
};
type Mode = keyof typeof COLORS;

// The elements of index.html
const find = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const viewer = find('viewer');
const controls = find<HTMLFormElement>('controls');
const customStyle = find<HTMLInputElement>('custom-style');
const persistent = find<HTMLInputElement>('persistent');
const tooltip = find('tooltip');
const tooltipName = find('tooltip-name');
const tooltipRate = find('tooltip-rate');
const tooltipButton = find('tooltip-button');

// Show and hide the tooltip of the Custom and Programmatic modes
function showTooltip(room: Room, x: number, y: number) {
  tooltipName.textContent = room.name;
  tooltipRate.textContent = formatRate(room.occupancyRate);
  tooltipButton.textContent = 'Do something';
  Object.assign(tooltip.style, tooltipPosition(viewer, x, y));
  tooltip.hidden = false;
}

function hideTooltip() {
  tooltip.hidden = true;
}

tooltipButton.addEventListener('click', () => {
  tooltipButton.textContent = 'Impressive! 🎉';
});

// Start the viewer
const smplr = await loadSmplrJs();
const space = new smplr.Space({ ...SPACE, containerId: 'viewer' });

// What to do when the viewer is resized, and when another mode is selected. Only the Programmatic mode needs them.
let onResize = () => {};
let stopMode = () => {};

space.startViewer({
  preview: false,
  allowModeChange: true,
  disableFacadeMode: false,
  controlsPosition: 'center-left',
  legendPosition: 'top-right',
  onReady: () => {
    drawRooms();
    controls.addEventListener('change', drawRooms);
  },
  onError: (error) => console.error('Could not start viewer', error),
  onResize: () => onResize(),
});

// Draw the rooms, with the tooltips of the selected mode
function drawRooms() {
  stopMode();
  hideTooltip();

  const mode = new FormData(controls).get('mode') as Mode;
  const ownTooltip = mode === 'Custom' || mode === 'Programmatic';
  customStyle.disabled = ownTooltip;
  persistent.disabled = ownTooltip;

  const colorScale = smplr.Color.numericScale({
    name: COLORS[mode],
    padding: [0.3, 0],
  });
  const layer = {
    id: 'rooms',
    data: rooms,
    color: (room: Room) => colorScale(room.occupancyRate),
    alpha: 0.8,
    height: 2.9,
    legend: {
      type: 'numeric' as const,
      colorScale,
      ticks: { 0: '0%', 1: '100%' },
    },
  };
  // The options of the tooltips that Smplr.js draws
  const tooltipOptions = {
    data: persistent.checked ? rooms.slice(0, 3) : rooms,
    persistentTooltip: persistent.checked,
    tooltipContainerStyle: customStyle.checked
      ? 'background-color: pink; border: solid 1px palevioletred;'
      : undefined,
  };

  switch (mode) {
    case 'Basic':
      space.addPolygonDataLayer({
        ...layer,
        ...tooltipOptions,
        tooltip: (room) =>
          `${room.name} - ${formatRate(room.occupancyRate)} (text only)`,
      });
      break;

    case 'HTML':
      space.addPolygonDataLayer({
        ...layer,
        ...tooltipOptions,
        tooltip: htmlTooltip,
      });
      break;

    case 'Handlebars':
      space.addPolygonDataLayer({
        ...layer,
        ...tooltipOptions,
        tooltipTemplate: handlebarsTooltip,
      });
      break;

    case 'Custom':
      space.addPolygonDataLayer({
        ...layer,
        onHover: (room, event) =>
          showTooltip(room, event.pointerX, event.pointerY),
        onHoverOut: hideTooltip,
      });
      break;

    case 'Programmatic': {
      const controller = space.addPolygonDataLayer(layer);
      let index = 0;
      let cameraMoving = false;

      const update = () => {
        const room = rooms[index];
        const position = controller.getElementPositionOnScreen(room.id);
        if (cameraMoving || !position) {
          hideTooltip();
        } else {
          showTooltip(room, position.screenX, position.screenY);
        }
      };
      update();

      // Go through the first 3 rooms, one every 2 seconds
      const interval = setInterval(() => {
        index = (index + 1) % Math.min(3, rooms.length);
        update();
      }, 2000);
      // Hide the tooltip while the camera moves
      space.addEventListener('CameraStartedMoving', () => {
        cameraMoving = true;
        update();
      });
      space.addEventListener('CameraStoppedMoving', () => {
        cameraMoving = false;
        update();
      });
      onResize = update;

      stopMode = () => {
        clearInterval(interval);
        space.clearEventListeners('CameraStartedMoving');
        space.clearEventListeners('CameraStoppedMoving');
        onResize = () => {};
        stopMode = () => {};
      };
    }
  }
}
