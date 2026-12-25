import { HashTable } from "./HashTable";
import { MinHeap } from "./MinHeap";

// Called at each visit with the current star and what is still waiting.
type OnStep = (current: string, waiting: string[]) => void;

/** Undirected graph stored as an adjacency list. Vertices are star ids. */
export class Graph {
  private adjacency = new HashTable<string[]>();
  private ids: string[] = [];

  addVertex(id: string): void {
    if (this.adjacency.get(id)) return;
    this.adjacency.set(id, []);
    this.ids.push(id);
  }

  addEdge(a: string, b: string): void {
    if (a === b) return;
    this.addVertex(a);
    this.addVertex(b);
    const fromA = this.neighbors(a);
    if (fromA.includes(b)) return; // no duplicate lines
    fromA.push(b);
    this.neighbors(b).push(a);
  }

  neighbors(id: string): string[] {
    return this.adjacency.get(id) ?? [];
  }

  vertices(): string[] {
    return [...this.ids];
  }

  /** Breadth-first: visits stars level by level, using a queue. */
  bfs(start: string, onStep?: OnStep): string[] {
    if (!this.adjacency.get(start)) return [];
    const visited = new HashTable<boolean>();
    visited.set(start, true);
    const queue = [start];
    // `head` moves forward instead of calling shift(), which is O(n).
    for (let head = 0; head < queue.length; head++) {
      for (const next of this.neighbors(queue[head])) {
        if (!visited.get(next)) {
          visited.set(next, true);
          queue.push(next);
        }
      }
      onStep?.(queue[head], queue.slice(head + 1));
    }
    return queue;
  }

  /** Depth-first: follows one path as far as it can, then backtracks. */
  dfs(start: string, onStep?: OnStep): string[] {
    if (!this.adjacency.get(start)) return [];
    const visited = new HashTable<boolean>();
    const order: string[] = [];
    const path: string[] = []; // mirrors the recursion stack
    const walk = (id: string): void => {
      visited.set(id, true);
      order.push(id);
      path.push(id);
      onStep?.(id, [...path]);
      for (const next of this.neighbors(id)) {
        if (!visited.get(next)) walk(next);
      }
      path.pop();
    };
    walk(start);
    return order;
  }

  /** Dijkstra's shortest path, using the MinHeap as its priority queue. */
  shortestPath(start: string, target: string, weight: (a: string, b: string) => number) {
    const best = new HashTable<number>();
    const previous = new HashTable<string>();
    const done = new HashTable<boolean>();
    const heap = new MinHeap<{ id: string; distance: number }>((e) => e.distance);
    let processed = 0;

    if (this.adjacency.get(start)) {
      best.set(start, 0);
      heap.insert({ id: start, distance: 0 });
    }

    while (heap.size > 0) {
      const { id, distance } = heap.extractMin()!;
      if (done.get(id)) continue; // an older, longer entry
      done.set(id, true);
      processed++;
      if (id === target) {
        const path = [id];
        for (let p = previous.get(id); p !== undefined; p = previous.get(p)) path.unshift(p);
        return { path, distance, processed };
      }
      for (const next of this.neighbors(id)) {
        const candidate = distance + weight(id, next);
        if (!done.get(next) && candidate < (best.get(next) ?? Infinity)) {
          best.set(next, candidate);
          previous.set(next, id);
          heap.insert({ id: next, distance: candidate });
        }
      }
    }
    return { path: [] as string[], distance: Infinity, processed };
  }
}