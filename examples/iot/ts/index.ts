import './style.css';
import { loadSmplrJs, type Smplr, type Space } from '@smplrspace/smplr-loader';
import {
  type Beacon,
  beacons,
  type Sensor,
  sensors,
  type Stall,
  stalls,
} from './data';

let space: Space;

function initSpace(smplr: Smplr) {
  space = new smplr.Space({
    spaceId: 'spc_jmzgbxxy',
    clientToken: 'pub_0fe9d05e7b9b425db3c6017a2b5786c4',
    containerId: 'test',
  });
  space.startViewer({
    preview: true,
    allowModeChange: true,
    disableFacadeMode: false,
    controlsPosition: 'center-left',
    onReady: () => updateDataLayers(),
    onError: (error) => console.error('Could not start viewer', error),
  });
}

function updateDataLayers() {
  // remove previous layers if any
  space.removeDataLayer('stalls');
  space.removeDataLayer('sensors');
  space.removeDataLayer('beacons');
  space.removeDataLayer('beacons-range');

  // add new layers
  space.addPolygonDataLayer<Stall>({
    id: 'stalls',
    data: stalls,
    tooltip: (d) => `${d.name} - ${d.hits} hits`,
    color: (d) =>
      d.hits < 8 ? '#3aa655' : d.hits < 16 ? '#c08727' : '#ff3f34',
    alpha: 0.7,
    height: 1.9,
  });
  space.addPointDataLayer<Sensor>({
    id: 'sensors',
    shape: 'sphere',
    data: sensors,
    tooltip: (d) => `Sensor ${d.id}`,
    color: '#357afc',
    diameter: 0.4,
  });
  space.addPointDataLayer<Beacon>({
    id: 'beacons',
    shape: 'sphere',
    data: beacons,
    tooltip: (d) => `${d.id} - range: ${d.range}m`,
    color: '#3a3c3c',
    diameter: 0.25,
  });
  space.addPointDataLayer<Beacon>({
    id: 'beacons-range',
    shape: 'sphere',
    data: beacons,
    color: '#727676',
    alpha: 0.3,
    diameter: (d) => d.range,
  });
}

loadSmplrJs()
  .then((smplr) => initSpace(smplr))
  .catch((error) => console.error(error));
