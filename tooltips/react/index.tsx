import React, { useState, useCallback, useEffect, FC, useRef } from 'react';
import { render } from 'react-dom';
import { Button, Checkbox, Divider, message, Radio, Statistic } from 'antd';
import numeral from 'numeral';
import 'antd/dist/antd.css';
import { Smplr, Space } from '@smplrspace/smplr-loader';
import { A } from '@mobily/ts-belt';

import { SpaceViewer } from './SpaceViewer';
import { Tooltip } from './Tooltip';

import { Room, rooms } from './data';
import { IdSet } from './types';

import './style.css';

message.config({
  top: 32,
});

const IDS: IdSet = {
  prod: {
    env: 'prod',
    spaceId: '7026783c-d8e0-4c92-b03a-ee203251c411',
    clientToken: 'pub_4fda7bdd6a4d465c9fc615cbcd0b2aad',
    organizationId: '99e1d0c3-ae44-4316-8f1b-9d7009012eb5',
  },
  dev: {
    env: 'dev',
    spaceId: 'dd2044a3-b6f3-4d27-b1c0-d8c8f4639b2f',
    clientToken: 'pub_d3d112d5391f404b92f7e3a8fea8f5ec',
    organizationId: 'e135b0c8-cac2-4e43-be3c-3d2733442206',
  },
};
const ENV = 'dev';

const methodDescription = {
  Basic: 'Simple text tooltip, like in the 90s',
  HTML: 'Provide a string (tip: use a template literal string) that is sanitized to HTML',
  Handlebars: 'Handlebars template applied with hovered data element as value',
  Custom:
    'You take control of the tooltips completely, and rely on hover in/out events to display and position them',
  Programmatic:
    'Same as Custom, but you control the tooltips programmatically instead of using hover events',
};

type TooltipMode = 'Basic' | 'HTML' | 'Handlebars' | 'Custom' | 'Programmatic';
type CustomTooltip = (Room & { top: number; left: number }) | null;

const App: FC = () => {
  const [space, setSpace] = useState<Space>();
  const [smplr, setSmplr] = useState<Smplr>();

  const [customContainerStyle, setCustomContainerStyle] = useState(false);
  const [persistentTooltip, setPersistentTooltip] = useState(false);
  const [tooltipMethod, setTooltipMethod] = useState<TooltipMode>('Basic');
  const [customTooltip, setCustomTooltip] = useState<CustomTooltip>(null);

  // state for Programmatic tooltip
  const ProgrammaticTooltipIndex = useRef(0);
  const repositionProgrammaticTooltip = useRef<() => void>(() => {});
  const [hideProgrammaticTooltip, setHideProgrammaticTooltip] = useState(true);

  // memoize so Viewer render once only (wrapped in memo)
  const onReady = useCallback((space, smplr) => {
    setSpace(space);
    setSmplr(smplr);
    message.info('Hover over the rooms to test the tooltips.', 3);
  }, []);

  // render elements
  useEffect(() => {
    if (!space || !smplr) {
      return;
    }
    const customContainerCss =
      'background-color: pink; border: solid 1px palevioletred;';
    switch (tooltipMethod) {
      case 'Basic':
        space.addDataLayer({
          id: 'rooms',
          type: 'polygon',
          data: persistentTooltip ? [...A.take(rooms, 3)] : rooms,
          color: (d) =>
            smplr.Color.numericScale({
              name: smplr.Color.NumericScale.Purples,
              padding: [0.3, 0],
            })(d.occupancyRate),
          alpha: 0.8,
          height: 2.9,
          tooltip: (d) =>
            `${d.name} - ${numeral(d.occupancyRate).format(
              '0.0%'
            )} (text only)`,
          tooltipContainerStyle: customContainerStyle
            ? customContainerCss
            : undefined,
          persistentTooltip,
        });
        break;
      case 'HTML':
        space.addDataLayer({
          id: 'rooms',
          type: 'polygon',
          data: persistentTooltip ? [...A.take(rooms, 3)] : rooms,
          color: (d) =>
            smplr.Color.numericScale({
              name: smplr.Color.NumericScale.Blues,
              padding: [0.3, 0],
            })(d.occupancyRate),
          alpha: 0.8,
          height: 2.9,
          tooltip: (d) =>
            `<div style="display: flex; flex-direction: column; padding: 0.2em 0.4em;">
              <h3 style="padding-bottom: 2px; margin-bottom: 8px; border-bottom: solid 1px #ececec;">${
                d.name
              }</h3>
              <span style="
                display: flex;
                align-items: center;
                width: fit-content;
                height: 18px;
                background-color: ${
                  d.status === 'available' ? 'rgb(135, 208, 104)' : '#f50'
                }; 
                color: white; 
                border-radius: 4px; 
                padding: 0 8px;
                font-size: 8.5pt;
              ">${d.status}</span>
              <span style="margin-top: 4px">Occupancy: ${numeral(
                d.occupancyRate
              ).format('0.0%')}</span>
              <img
              src="https://pub-ae2ae64171684380b5df4b44d0f34bab.r2.dev/meeting-room-photo.png"
              style="
                width: 140px;
                height: 88px;
                object-fit: cover;
                border-radius: 2px;
                margin: 8px 0;
                "
              />
              <em style="color: #bababa; font-size: 8.5pt;">(HTML)</em>
            </div>`,
          tooltipContainerStyle: customContainerStyle
            ? customContainerCss
            : undefined,
          persistentTooltip,
        });
        break;
      case 'Handlebars':
        space.addDataLayer({
          id: 'rooms',
          type: 'polygon',
          data: persistentTooltip ? [...A.take(rooms, 3)] : rooms,
          color: (d) =>
            smplr.Color.numericScale({
              name: smplr.Color.NumericScale.Greens,
              padding: [0.3, 0],
            })(d.occupancyRate),
          alpha: 0.8,
          height: 2.9,
          tooltipTemplate: `<div style="display: flex; flex-direction: column; padding: 0.2em 0.4em;">
              <h3 style="padding-bottom: 2px; margin-bottom: 8px; border-bottom: solid 1px #ececec;">{{name}}</h3>
              <span style="
                display: flex;
                align-items: center;
                width: fit-content;
                height: 18px;
                background-color: #fafafa; 
                border: 1px solid #d9d9d9;
                color: rgba(0,0,0,.65); 
                border-radius: 4px; 
                padding: 0 8px;
                font-size: 8.5pt;
              ">{{status}}</span>
              <span style="margin-top: 4px">Occupancy: {{formatNumber occupancyRate style='percent' minimumFractionDigits=1 maximumFractionDigits=1}}</span>
              <img
                src="https://pub-ae2ae64171684380b5df4b44d0f34bab.r2.dev/meeting-room-photo.png"
                style="
                  width: 140px;
                  height: 88px;
                  object-fit: cover;
                  border-radius: 2px;
                  margin: 8px 0;
                "
              />
              <em style="color: #bababa; font-size: 8.5pt;">(templated)</em>
            </div>`,
          tooltipContainerStyle: customContainerStyle
            ? customContainerCss
            : undefined,
          persistentTooltip,
        });
        break;
      case 'Custom':
        space.addDataLayer({
          id: 'rooms',
          type: 'polygon',
          data: rooms,
          color: (d) =>
            smplr.Color.numericScale({
              name: smplr.Color.NumericScale.Oranges,
              padding: [0.3, 0],
            })(d.occupancyRate),
          alpha: 0.8,
          height: 2.9,
          onHover: (d, e) =>
            setCustomTooltip({ ...d, top: e.pointerY, left: e.pointerX }),
          onHoverOut: () => setCustomTooltip(null),
        });
        break;
      case 'Programmatic':
        const layerController = space.addDataLayer({
          id: 'rooms',
          type: 'polygon',
          data: rooms,
          color: (d) =>
            smplr.Color.numericScale({
              name: smplr.Color.NumericScale.Reds,
              padding: [0.3, 0],
            })(d.occupancyRate),
          alpha: 0.8,
          height: 2.9,
        });
        setHideProgrammaticTooltip(false);
        // position the tooltip
        repositionProgrammaticTooltip.current = () => {
          const tooltipElement = rooms[ProgrammaticTooltipIndex.current];
          const elementPosition = layerController.getElementPositionOnScreen(
            tooltipElement.id
          );
          setCustomTooltip({
            ...tooltipElement,
            top: elementPosition.screenY,
            left: elementPosition.screenX,
          });
        };
        repositionProgrammaticTooltip.current();
        // rotate tooltip element every 2 seconds
        // rotate between 3 first rooms (because why not)
        const nextTooltip = () => {
          ProgrammaticTooltipIndex.current =
            (ProgrammaticTooltipIndex.current + 1) % 3;
          repositionProgrammaticTooltip.current();
        };
        const intervalId = window.setInterval(nextTooltip, 2000);
        // hide tooltip when the camera moves
        space.addEventListener('CameraStartedMoving', () => {
          setHideProgrammaticTooltip(true);
        });
        space.addEventListener('CameraStoppedMoving', () => {
          repositionProgrammaticTooltip.current();
          setHideProgrammaticTooltip(false);
        });
        // clear background tasks when we exit this mode
        return () => {
          setCustomTooltip(null);
          setHideProgrammaticTooltip(true);
          window.clearInterval(intervalId);
          space.clearEventListeners('CameraStartedMoving');
          space.clearEventListeners('CameraStoppedMoving');
        };
    }
  }, [space, smplr, tooltipMethod, customContainerStyle, persistentTooltip]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', padding: '1rem' }}>
      <div className="smplr-wrapper">
        <SpaceViewer
          {...IDS[ENV]}
          onReady={onReady}
          onResize={() => repositionProgrammaticTooltip.current()} // only used for Programmatic tooltips
        />
        {customTooltip &&
          (tooltipMethod === 'Custom' ||
            (tooltipMethod === 'Programmatic' && !hideProgrammaticTooltip)) && (
            <Tooltip top={customTooltip.top} left={customTooltip.left}>
              <h3>{customTooltip.name}</h3>
              <Divider style={{ margin: '0 0 1em 0' }} />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  width: 300,
                }}
              >
                <div>
                  <Statistic
                    title="Occupancy rate"
                    value={numeral(customTooltip.occupancyRate).format('0.0%')}
                  />
                  <Button
                    type="primary"
                    onClick={() => message.success('Impressive! 🎉')}
                    style={{ marginTop: 12 }}
                  >
                    Do something
                  </Button>
                </div>
                <img
                  src="https://pub-ae2ae64171684380b5df4b44d0f34bab.r2.dev/meeting-room-photo.png"
                  style={{
                    width: 160,
                    height: 110,
                    objectFit: 'cover',
                    borderRadius: '4px',
                  }}
                />
              </div>
              <div style={{ marginTop: '0.5em' }}>
                <em
                  style={{
                    color: '#bababa',
                    fontSize: '8.5pt',
                  }}
                >
                  (custom react component)
                </em>
              </div>
            </Tooltip>
          )}
      </div>
      <h3 style={{ marginTop: '1em' }}>All the ways to use tooltips</h3>
      {!space ? (
        <p>Please start the viewer</p>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginBottom: '20px',
          }}
        >
          <div style={{ flexDirection: 'row' }}>
            <Radio.Group
              value={tooltipMethod}
              onChange={(e) => setTooltipMethod(e.target.value)}
              buttonStyle="solid"
              size="small"
            >
              <Radio.Button value="Basic">Basic</Radio.Button>
              <Radio.Button value="HTML">HTML</Radio.Button>
              <Radio.Button value="Handlebars">Handlebars</Radio.Button>
            </Radio.Group>
            <span style={{ marginLeft: '0.5em' }} />
            <Radio.Group
              value={tooltipMethod}
              onChange={(e) => setTooltipMethod(e.target.value)}
              buttonStyle="solid"
              size="small"
            >
              <Radio.Button value="Custom">Custom</Radio.Button>
              <Radio.Button value="Programmatic">Programmatic</Radio.Button>
            </Radio.Group>
          </div>
          <div style={{ marginTop: '.5em' }}>
            <span style={{ fontFamily: 'RNSSanz-Bold' }}>{tooltipMethod}</span>:{' '}
            {methodDescription[tooltipMethod]}
          </div>
          <div style={{ marginTop: '1.3em' }} />
          <Checkbox
            checked={customContainerStyle}
            onChange={(e) => setCustomContainerStyle(e.target.checked)}
            disabled={
              tooltipMethod === 'Custom' || tooltipMethod === 'Programmatic'
            }
          >
            Apply custom CSS to container
          </Checkbox>
          <div style={{ marginTop: '.3em' }} />
          <Checkbox
            checked={persistentTooltip}
            onChange={(e) => setPersistentTooltip(e.target.checked)}
            disabled={
              tooltipMethod === 'Custom' || tooltipMethod === 'Programmatic'
            }
          >
            Try always on screen (persistent) tooltips
          </Checkbox>
          <div style={{ marginTop: '1.3em' }} />
          <p>
            Try changing the settings above and see how the tooltips change.
            <br />
            Then check the code that implements each mode.
          </p>
        </div>
      )}
    </div>
  );
};

render(<App />, document.getElementById('root'));
