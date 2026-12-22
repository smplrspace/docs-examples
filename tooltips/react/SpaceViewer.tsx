import * as React from 'react';
import { FC, useEffect } from 'react';
import { loadSmplrJs } from '@smplrspace/smplr-loader';

import { SpaceViewerProps } from './types';

export const SpaceViewer: FC<SpaceViewerProps> = ({
  env,
  spaceId,
  clientToken,
  onReady,
  onResize,
}) => {
  useEffect(() => {
    loadSmplrJs('esm', env)
      .then((smplr) => {
        const space = new smplr.Space({
          spaceId,
          clientToken,
          containerId: 'younameit',
        });
        space.startViewer({
          preview: false,
          allowModeChange: true,
          onReady: () => onReady(space, smplr),
          onError: (error) => console.error('Could not start viewer', error),
          onResize,
        });
      })
      .catch((error) => console.error(error));
  }, []);

  return <div id="younameit" className="smplr-embed"></div>;
};
