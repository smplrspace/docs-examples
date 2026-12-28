import React, { type FC } from 'react';

export const Tooltip: FC<{ top: number; left: number }> = ({
  top,
  left,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left,
      background: 'white',
      border: 'solid 1px lightgrey',
      padding: '0.8em 1.2em',
    }}
  >
    {children}
  </div>
);
