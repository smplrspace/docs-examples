import { loadSmplrJs, type Smplr, type Space } from '@smplrspace/smplr-loader';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { type Room, rooms, SPACE } from '@/data';
import { RoomTooltip } from '@/RoomTooltip';
import {
  formatRate,
  handlebarsTooltip,
  htmlTooltip,
  tooltipPosition,
} from '@/tooltips';

const MODES = {
  Basic: {
    colors: 'Purples',
    description: 'Simple text, like in the 90s.',
  },
  HTML: {
    colors: 'Blues',
    description: 'A string that is sanitized to HTML.',
  },
  Handlebars: {
    colors: 'Greens',
    description: 'A template filled in with the hovered room.',
  },
  Custom: {
    colors: 'Oranges',
    description: 'Your own element, shown and placed on hover events.',
  },
  Programmatic: {
    colors: 'Reds',
    description: 'Your own element, controlled from code without hovering.',
  },
};
type Mode = keyof typeof MODES;

export function App() {
  const container = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState<{ smplr: Smplr; space: Space }>();
  const [mode, setMode] = useState<Mode>('Basic');
  const [customStyle, setCustomStyle] = useState(false);
  const [persistent, setPersistent] = useState(false);
  const [tooltip, setTooltip] = useState<{
    room: Room;
    position: CSSProperties;
  } | null>(null);
  // What to do when the viewer is resized. Only the Programmatic mode needs it.
  const onResize = useRef(() => {});

  // Start the viewer
  useEffect(() => {
    let cancelled = false;
    let space: Space | undefined;
    loadSmplrJs()
      .then((smplr) => {
        if (cancelled) return;
        const newSpace = new smplr.Space({
          ...SPACE,
          container: container.current!,
        });
        space = newSpace;
        newSpace.startViewer({
          preview: false,
          allowModeChange: true,
          disableFacadeMode: false,
          controlsPosition: 'center-left',
          legendPosition: 'top-right',
          onReady: () => setViewer({ smplr, space: newSpace }),
          onError: (error) => console.error('Could not start viewer', error),
          onResize: () => onResize.current(),
        });
      })
      .catch((error) => console.error(error));
    return () => {
      cancelled = true;
      space?.remove();
    };
  }, []);

  // Draw the rooms, with the tooltips of the selected mode
  useEffect(() => {
    if (!viewer) return;
    const { smplr, space } = viewer;

    const colorScale = smplr.Color.numericScale({
      name: MODES[mode].colors,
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
      data: persistent ? rooms.slice(0, 3) : rooms,
      persistentTooltip: persistent,
      tooltipContainerStyle: customStyle
        ? 'background-color: pink; border: solid 1px palevioletred;'
        : undefined,
    };
    const showTooltip = (room: Room, x: number, y: number) =>
      setTooltip({
        room,
        position: tooltipPosition(container.current!, x, y),
      });

    switch (mode) {
      case 'Basic':
        space.addPolygonDataLayer({
          ...layer,
          ...tooltipOptions,
          tooltip: (room) =>
            `${room.name} - ${formatRate(room.occupancyRate)} (text only)`,
        });
        return;

      case 'HTML':
        space.addPolygonDataLayer({
          ...layer,
          ...tooltipOptions,
          tooltip: htmlTooltip,
        });
        return;

      case 'Handlebars':
        space.addPolygonDataLayer({
          ...layer,
          ...tooltipOptions,
          tooltipTemplate: handlebarsTooltip,
        });
        return;

      case 'Custom':
        space.addPolygonDataLayer({
          ...layer,
          onHover: (room, event) =>
            showTooltip(room, event.pointerX, event.pointerY),
          onHoverOut: () => setTooltip(null),
        });
        return () => setTooltip(null);

      case 'Programmatic': {
        const controller = space.addPolygonDataLayer(layer);
        let index = 0;
        let cameraMoving = false;

        const update = () => {
          const room = rooms[index];
          const position = controller.getElementPositionOnScreen(room.id);
          if (cameraMoving || !position) {
            setTooltip(null);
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
        onResize.current = update;

        return () => {
          clearInterval(interval);
          space.clearEventListeners('CameraStartedMoving');
          space.clearEventListeners('CameraStoppedMoving');
          onResize.current = () => {};
          setTooltip(null);
        };
      }
    }
  }, [viewer, mode, customStyle, persistent]);

  const ownTooltip = mode === 'Custom' || mode === 'Programmatic';

  return (
    <div className="flex h-dvh flex-col sm:flex-row">
      <div className="@container-size relative h-3/5 overflow-hidden sm:h-full sm:flex-1">
        <div ref={container} className="smplr-embed absolute inset-0" />
        {tooltip && <RoomTooltip key={tooltip.room.id} {...tooltip} />}
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto border-t p-4 sm:w-70 sm:flex-none sm:border-t-0 sm:border-l">
        <p className="text-sm text-muted-foreground">
          Hover over the rooms to see their tooltips.
        </p>

        <RadioGroup
          aria-label="Tooltip"
          className="gap-4"
          value={mode}
          onValueChange={(value: Mode) => setMode(value)}
        >
          {Object.entries(MODES).map(([name, { description }]) => (
            <Label key={name} className="items-start">
              <RadioGroupItem value={name} />
              <span className="grid gap-1.5">
                {name}
                <span className="leading-snug font-normal text-muted-foreground">
                  {description}
                </span>
              </span>
            </Label>
          ))}
        </RadioGroup>

        <div className="grid gap-4">
          <Label className="has-data-disabled:opacity-50">
            <Checkbox
              checked={customStyle}
              onCheckedChange={setCustomStyle}
              disabled={ownTooltip}
            />
            Custom CSS on the container
          </Label>
          <Label className="has-data-disabled:opacity-50">
            <Checkbox
              checked={persistent}
              onCheckedChange={setPersistent}
              disabled={ownTooltip}
            />
            Always on screen (persistent)
          </Label>
        </div>
      </div>
    </div>
  );
}
