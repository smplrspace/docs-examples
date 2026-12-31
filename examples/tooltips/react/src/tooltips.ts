import type { Room } from '@/data';

export const formatRate = (rate: number) => `${(rate * 100).toFixed(1)}%`;

// The HTML mode: a string built for each room.
export const htmlTooltip = (
  room: Room,
) => `<div class="flex w-36 flex-col gap-1">
  <h3 class="border-b">${room.name}</h3>
  <span class="w-fit rounded-sm px-2 text-xs text-white ${
    room.status === 'available' ? 'bg-green-600' : 'bg-orange-600'
  }">${room.status}</span>
  <span>Occupancy: ${formatRate(room.occupancyRate)}</span>
  <img class="h-14 w-full rounded-sm object-cover" src="https://pub-ae2ae64171684380b5df4b44d0f34bab.r2.dev/meeting-room-photo.png" />
  <em class="text-xs text-neutral-400">(HTML)</em>
</div>`;

// The Handlebars mode: one template, filled in by Smplr.js with the room under the pointer.
export const handlebarsTooltip = `<div class="flex w-36 flex-col gap-1">
  <h3 class="border-b">{{name}}</h3>
  <span class="w-fit rounded-sm border bg-neutral-50 px-2 text-xs text-neutral-600">{{status}}</span>
  <span>Occupancy: {{formatNumber occupancyRate style='percent' minimumFractionDigits=1}}</span>
  <img class="h-14 w-full rounded-sm object-cover" src="https://pub-ae2ae64171684380b5df4b44d0f34bab.r2.dev/meeting-room-photo.png" />
  <em class="text-xs text-neutral-400">(templated)</em>
</div>`;

// Where to draw your own tooltip in the viewer: it opens toward the larger side, so it stays inside.
export const tooltipPosition = (viewer: HTMLElement, x: number, y: number) => ({
  left: `${x}px`,
  top: `${y}px`,
  translate: `${x > viewer.clientWidth / 2 ? '-100%' : '0'} ${
    y > viewer.clientHeight / 2 ? '-100%' : '0'
  }`,
});
