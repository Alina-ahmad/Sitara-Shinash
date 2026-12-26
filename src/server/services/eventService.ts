import { skyEvents, type SkyEvent } from "@/data/skyEvents";
import { MinHeap } from "@/lib/dsa/MinHeap";

export function getUpcomingEvents(limit = 50): SkyEvent[] {
  const upcoming = skyEvents.filter((e) => Date.parse(e.date) > Date.now());

  // The soonest date has the smallest number, so it leaves the heap first.
  const heap = new MinHeap<SkyEvent>((e) => Date.parse(e.date), upcoming);
  return heap.smallest(limit);
}