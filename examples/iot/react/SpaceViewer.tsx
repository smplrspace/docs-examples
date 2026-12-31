import * as React from 'react';
import { type FC, useEffect, useState } from 'react';
import { loadSmplrJs, type Space } from '@smplrspace/smplr-loader';

import {
  stalls,
  sensors,
  beacons,
  type Stall,
  type Sensor,
  type Beacon,
} from './data';

export const SpaceViewer: FC = () => {
  const spaceRef = React.useRef<Space>();

  const [viewerReady, setViewerReady] = useState(false);

  // start viewer
  useEffect(() => {
    loadSmplrJs()
      .then((smplr) => {
        spaceRef.current = new smplr.Space({
          spaceId: 'spc_jmzgbxxy',
          clientToken: 'pub_0fe9d05e7b9b425db3c6017a2b5786c4',
          containerId: 'test',
        });
        spaceRef.current.startViewer({
          preview: true,
          allowModeChange: true,
          disableFacadeMode: false,
          controlsPosition: 'center-left',
          onReady: () => setViewerReady(true),
          onError: (error) => console.error('Could not start viewer', error),
        });
      })
      .catch((error) => console.error(error));
  }, []);

  // show data when viewer ready
  useEffect(() => {
    if (!viewerReady) {
      return;
    }
    spaceRef.current.addPolygonDataLayer<Stall>({
      id: 'stalls',
      data: stalls,
      tooltip: (d) => `${d.name} - ${d.hits} hits`,
      color: (d) =>
        d.hits < 8 ? '#3aa655' : d.hits < 16 ? '#c08727' : '#ff3f34',
      alpha: 0.7,
      height: 1.9,
    });
    spaceRef.current.addPointDataLayer<Sensor>({
      id: 'sensors',
      shape: 'sphere',
      data: sensors,
      tooltip: (d) => `Sensor ${d.id}`,
      color: '#357afc',
      diameter: 0.4,
    });
    spaceRef.current.addPointDataLayer<Beacon>({
      id: 'beacons',
      shape: 'sphere',
      data: beacons,
      tooltip: (d) => `${d.id} - range: ${d.range}m`,
      color: '#3a3c3c',
      diameter: 0.25,
    });
    spaceRef.current.addPointDataLayer<Beacon>({
      id: 'beacons-range',
      shape: 'sphere',
      data: beacons,
      color: '#727676',
      alpha: 0.3,
      diameter: (d) => d.range,
    });
    return () => {
      spaceRef.current.removeDataLayer('stalls');
      spaceRef.current.removeDataLayer('sensors');
      spaceRef.current.removeDataLayer('beacons');
      spaceRef.current.removeDataLayer('beacons-range');
    };
  }, [viewerReady]);

  // render
  return (
    <div className="smplr-wrapper">
      <div id="test" className="smplr-embed"></div>
    </div>
  );
};
