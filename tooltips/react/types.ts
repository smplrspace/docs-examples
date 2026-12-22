import { Smplr, Space } from '@smplrspace/smplr-loader';

export type Env = 'dev' | 'prod';

export interface Ids {
  env: 'dev' | 'prod';
  spaceId: string;
  clientToken: string;
  organizationId: string;
}

export type IdSet = Record<Env, Ids>;

export interface SpaceViewerProps extends Ids {
  onReady: (space: Space, smplr: Smplr) => void;
  onResize?: () => void;
}
