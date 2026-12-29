import * as React from 'react';
import { type FC, useEffect } from 'react';
import { loadSmplrJs } from '@smplrspace/smplr-loader';

import type { SpaceViewerProps } from './types';

export const SpaceViewer: FC<SpaceViewerProps> = ({
  spaceId,
  clientToken,
  onReady,
  onResize,
}) => {
  useEffect(() => {
    loadSmplrJs()
      .then((smplr) => {
        const space = new smplr.Space({
          spaceId,
          clientToken,
          containerId: 'younameit',
        });
        space.startViewer({
          preview: false,
          allowModeChange: true,
          disableFacadeMode: false,
          onReady: () => onReady(space, smplr),
          onError: (error) => console.error('Could not start viewer', error),
          onResize,
        });
      })
      .catch((error) => console.error(error));
  }, []);

  return <div id="younameit" className="smplr-embed"></div>;
};
