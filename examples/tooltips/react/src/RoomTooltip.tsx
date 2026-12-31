import { type CSSProperties, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Room } from '@/data';
import { formatRate } from '@/tooltips';

type RoomTooltipProps = { room: Room; position: CSSProperties };

// The tooltip of the Custom and Programmatic modes: a component like any other in your app.
export function RoomTooltip({ room, position }: RoomTooltipProps) {
  const [clicked, setClicked] = useState(false);

  return (
    <Card
      size="sm"
      className="absolute w-[45%] max-w-60 gap-2"
      style={position}
    >
      <CardHeader>
        <CardTitle>
          <h3>{room.name}</h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <img
          className="h-[12cqh] w-full rounded-md object-cover"
          src="https://pub-ae2ae64171684380b5df4b44d0f34bab.r2.dev/meeting-room-photo.png"
          alt=""
        />
        <p className="flex justify-between">
          <span className="text-muted-foreground">Occupancy</span>
          {formatRate(room.occupancyRate)}
        </p>
        <Button onClick={() => setClicked(true)}>
          {clicked ? 'Impressive! 🎉' : 'Do something'}
        </Button>
        <em className="text-xs text-muted-foreground">(custom)</em>
      </CardContent>
    </Card>
  );
}
