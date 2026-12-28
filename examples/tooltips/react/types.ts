import type { Smplr, Space } from '@smplrspace/smplr-loader';

export interface SpaceViewerProps {
  spaceId: string;
  clientToken: string;
  onReady: (space: Space, smplr: Smplr) => void;
  onResize?: () => void;
}
