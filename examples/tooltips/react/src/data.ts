// What belongs to this space. To use your own, change its ID, the token, and the rooms.
export const SPACE = {
  spaceId: 'spc_p0r0pe7n',
  clientToken: 'pub_0fe9d05e7b9b425db3c6017a2b5786c4',
};

export type Room = {
  id: string;
  name: string;
  occupancyRate: number;
  status: 'occupied' | 'available';
  coordinates: { levelIndex: number; x: number; z: number }[];
};

export const rooms: Room[] = [
  {
    id: 'b82c8318-b6b5-43e3-8b52-2ba520352824',
    name: 'Room HDP',
    occupancyRate: 0.72,
    status: 'available',
    coordinates: [
      {
        x: 126.56182983036348,
        z: -52.999884411043816,
        levelIndex: 0,
      },
      {
        x: 128.14825806189657,
        z: -52.991241423129665,
        levelIndex: 0,
      },
      {
        x: 128.12411728939838,
        z: -53.377928800582886,
        levelIndex: 0,
      },
      {
        x: 130.56109896960538,
        z: -53.38023885693597,
        levelIndex: 0,
      },
      {
        x: 130.53542284745635,
        z: -55.3104064778142,
        levelIndex: 0,
      },
      {
        x: 126.59003937487105,
        z: -55.338255139844385,
        levelIndex: 0,
      },
    ],
  },
  {
    id: 'b82c8318-b6b5-43e3-8b52-2ba529552824',
    name: 'Room ZSA',
    occupancyRate: 0.75,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 109.51213091718287,
        z: -52.72421535276899,
      },
      {
        levelIndex: 0,
        x: 113.30611479546066,
        z: -52.825351129015814,
      },
      {
        levelIndex: 0,
        x: 113.27274733574254,
        z: -49.058050368851674,
      },
      {
        levelIndex: 0,
        x: 109.48848956782827,
        z: -49.05750778733213,
      },
    ],
  },
  {
    id: 'b82c2318-b6b5-43e3-8b52-2ba520352824',
    name: 'Room LPO',
    occupancyRate: 0.9,
    status: 'occupied',
    coordinates: [
      {
        levelIndex: 0,
        x: 100.09959747626148,
        z: -39.39244621620904,
      },
      {
        levelIndex: 0,
        x: 102.6580965385939,
        z: -39.37598191272101,
      },
      {
        levelIndex: 0,
        x: 102.6191283978407,
        z: -43.534368133570986,
      },
      {
        levelIndex: 0,
        x: 100.09897116328753,
        z: -43.54545451186441,
      },
    ],
  },
  {
    id: 'c92d5ab7-ed65-5e01-9bb1-87c3936f91b7',
    name: 'Room HGT',
    occupancyRate: 0.2,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 113.2801722774386,
        z: -42.83219086225655,
      },
      {
        levelIndex: 0,
        x: 113.3193132181863,
        z: -46.13428191699415,
      },
      {
        levelIndex: 0,
        x: 109.62619601948568,
        z: -46.15225737265839,
      },
      {
        levelIndex: 0,
        x: 109.60578443011347,
        z: -42.73219086225655,
      },
    ],
  },
  {
    id: '2807709b-540f-4e4b-b88c-fdfa472b3cfb',
    name: 'Room SKD',
    occupancyRate: 0.7,
    status: 'available',
    coordinates: [
      {
        x: 110.35884428135748,
        z: -35.2199694765972,
        levelIndex: 0,
      },
      {
        x: 113.11054183475528,
        z: -35.22226288162949,
        levelIndex: 0,
      },
      {
        x: 113.12001640649788,
        z: -37.84992195888173,
        levelIndex: 0,
      },
      {
        x: 110.21543732497793,
        z: -37.95196409254887,
        levelIndex: 0,
      },
    ],
  },
  {
    id: 'c92d5ab7-ed65-5e01-9bb1-87c3936f91d7',
    name: 'Room TLO',
    occupancyRate: 0.1,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 105.41225969863186,
        z: -42.7213826191021,
      },
      {
        levelIndex: 0,
        x: 109.36155099975761,
        z: -42.7052582251894,
      },
      {
        levelIndex: 0,
        x: 109.32495816699252,
        z: -46.160488439300806,
      },
      {
        levelIndex: 0,
        x: 105.36033740642809,
        z: -46.14537667512589,
      },
    ],
  },
  {
    id: '0a4f1c52-6d0e-4b7a-9f3b-1e5d8c7a2b10',
    name: 'Room FRE',
    occupancyRate: 0.3,
    status: 'occupied',
    coordinates: [
      {
        levelIndex: 0,
        x: 109.29433288416432,
        z: -49.0315686772098,
      },
      {
        levelIndex: 0,
        x: 109.32929356565502,
        z: -52.902551773663355,
      },
      {
        levelIndex: 0,
        x: 105.39005057474789,
        z: -52.83494281839484,
      },
      {
        levelIndex: 0,
        x: 105.388980376126,
        z: -49.04451866639253,
      },
    ],
  },
  {
    id: '1b5e2d63-7e1f-4c8b-8a4c-2f6e9d8b3c21',
    name: 'Room HFD',
    occupancyRate: 0.5,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 103.3021673228402,
        z: -55.30744733197535,
      },
      {
        levelIndex: 0,
        x: 106.98378309919396,
        z: -55.32464420990853,
      },
      {
        levelIndex: 0,
        x: 106.96769841836884,
        z: -53.003036971318515,
      },
      {
        levelIndex: 0,
        x: 103.31951774723582,
        z: -52.99481752328292,
      },
    ],
  },
  {
    id: '2c6f3e74-8f2a-4d9c-9b5d-3a7f0e9c4d32',
    name: 'Room JKI',
    occupancyRate: 0.1,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 113.26636069684801,
        z: -33.97442198515572,
      },
      {
        levelIndex: 0,
        x: 116.89540335747016,
        z: -33.99691876326959,
      },
      {
        levelIndex: 0,
        x: 116.90512034838599,
        z: -37.92712199474917,
      },
      {
        levelIndex: 0,
        x: 113.27465782966509,
        z: -37.96008342461563,
      },
    ],
  },
  {
    id: '3d7a4f85-9a3b-4ead-8c6e-4b8a1fad5e43',
    name: 'Room HTI',
    occupancyRate: 0.8,
    status: 'occupied',
    coordinates: [
      {
        levelIndex: 0,
        x: 117.09961417515864,
        z: -34.003499604762524,
      },
      {
        levelIndex: 0,
        x: 120.24356200663668,
        z: -34.00303660174071,
      },
      {
        levelIndex: 0,
        x: 120.23861330045554,
        z: -37.9408917470153,
      },
      {
        levelIndex: 0,
        x: 117.05230618579805,
        z: -37.96164551218503,
      },
    ],
  },
  {
    id: '4e8b5a96-0b4c-4fbe-9d7f-5c9b2abe6f54',
    name: 'Room DSQ',
    occupancyRate: 0.7,
    status: 'occupied',
    coordinates: [
      {
        levelIndex: 0,
        x: 120.39227624013998,
        z: -37.96894822648001,
      },
      {
        levelIndex: 0,
        x: 120.38861330045555,
        z: -35.23213974548155,
      },
      {
        levelIndex: 0,
        x: 123.28676045662353,
        z: -35.22644565205433,
      },
      {
        levelIndex: 0,
        x: 123.28850715749962,
        z: -37.97067592393823,
      },
    ],
  },
  {
    id: '5f9c6ba7-1c5d-40cf-8e8a-6dac3bcf7a65',
    name: 'Room LLK',
    occupancyRate: 0.6,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 124.71300083132081,
        z: -46.14305961020384,
      },
      {
        levelIndex: 0,
        x: 120.38861330045555,
        z: -46.133644442906856,
      },
      {
        levelIndex: 0,
        x: 120.45705088313703,
        z: -42.78134290974867,
      },
      {
        levelIndex: 0,
        x: 124.73773161112017,
        z: -42.78297164965507,
      },
    ],
  },
  {
    id: '6aad7cb8-2d6e-41da-9f9b-7ebd4cda8b76',
    name: 'Room OPH',
    occupancyRate: 0.3,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 128.25914143357824,
        z: -46.13116261291459,
      },
      {
        levelIndex: 0,
        x: 124.92370359430835,
        z: -46.116788929706345,
      },
      {
        levelIndex: 0,
        x: 124.93274840573581,
        z: -42.77155956370133,
      },
      {
        levelIndex: 0,
        x: 128.26004556492774,
        z: -42.7646573721146,
      },
    ],
  },
  {
    id: '7bbe8dc9-3e7f-42eb-80ac-8fce5deb9c87',
    name: 'Room HUT',
    occupancyRate: 0.8,
    status: 'occupied',
    coordinates: [
      {
        levelIndex: 0,
        x: 120.39841726628364,
        z: -52.82421520467359,
      },
      {
        levelIndex: 0,
        x: 120.4264979154565,
        z: -49.011479651725395,
      },
      {
        levelIndex: 0,
        x: 124.75319768809065,
        z: -49.078672004249064,
      },
      {
        levelIndex: 0,
        x: 124.73962462692302,
        z: -52.78082801205187,
      },
    ],
  },
  {
    id: '8ccf9eda-4f8a-43fc-91bd-90df6efcad98',
    name: 'Room K34',
    occupancyRate: 0.05,
    status: 'available',
    coordinates: [
      {
        levelIndex: 0,
        x: 128.25032153554096,
        z: -52.82421520467359,
      },
      {
        levelIndex: 0,
        x: 124.86404166304999,
        z: -52.8407853683852,
      },
      {
        levelIndex: 0,
        x: 124.9152652477972,
        z: -49.07913371360444,
      },
      {
        levelIndex: 0,
        x: 128.2591417183888,
        z: -49.07387728811944,
      },
    ],
  },
];
