import { HashTable } from "./HashTable";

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
  bfs(start: string): string[] {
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
    }
    return queue;
  }

  /** Depth-first: follows one path as far as it can, then backtracks. */
  dfs(start: string): string[] {
    if (!this.adjacency.get(start)) return [];
    const visited = new HashTable<boolean>();
    const order: string[] = [];
    const walk = (id: string): void => {
      visited.set(id, true);
      order.push(id);
      for (const next of this.neighbors(id)) {
        if (!visited.get(next)) walk(next);
      }
    };
    walk(start);
    return order;
  }
}