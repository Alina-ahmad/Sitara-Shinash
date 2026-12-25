
export type Star = {
  hipId: number;
  name: string;
  ra: number;
  dec: number;
  magnitude: number;
};

export type Edge = [number, number];

export type Graph = Map<number, number[]>;

export type AlgorithmStep = {
  current: number;
  visited: number[];
  queue?: number[];
  stack?: number[];
  order: number[];
  action: string;
};

export type TraversalResult = {
  steps: AlgorithmStep[];
  order: number[];
  operations: number;
};

export function buildGraph(
  stars: Star[],
  lines: Edge[]
): Graph {
  const graph: Graph = new Map();

  for (const star of stars) {
    graph.set(star.hipId, []);
  }

  for (const [a, b] of lines) {
    if (!graph.has(a) || !graph.has(b)) continue;

    graph.get(a)!.push(b);
    graph.get(b)!.push(a);
  }

  // Consistent neighbor order makes traversal reproducible.
  for (const neighbors of graph.values()) {
    neighbors.sort((a, b) => a - b);
  }

  return graph;
}

export function getGraphStats(graph: Graph) {
  const vertices = graph.size;

  let degreeSum = 0;
  for (const neighbors of graph.values()) {
    degreeSum += neighbors.length;
  }

  return {
    vertices,
    edges: degreeSum / 2,
    representation: "Adjacency List",
    directed: false,
  };
}

// Breadth First Search: uses a Queue (FIFO).
export function bfs(
  graph: Graph,
  start: number
): TraversalResult {
  if (!graph.has(start)) {
    return { steps: [], order: [], operations: 0 };
  }

  const queue: number[] = [start];
  const visited = new Set<number>([start]);
  const order: number[] = [];
  const steps: AlgorithmStep[] = [];

  let operations = 0;

  steps.push({
    current: start,
    visited: [start],
    queue: [...queue],
    order: [],
    action: `Start BFS. Enqueue ${start}.`,
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    operations++;
    order.push(current);

    steps.push({
      current,
      visited: [...visited],
      queue: [...queue],
      order: [...order],
      action: `Dequeue ${current} and visit it.`,
    });

    for (const neighbor of graph.get(current) ?? []) {
      operations++;

      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);

        steps.push({
          current,
          visited: [...visited],
          queue: [...queue],
          order: [...order],
          action: `Discover ${neighbor}. Mark visited and enqueue it.`,
        });
      }
    }
  }

  steps.push({
    current: order[order.length - 1] ?? start,
    visited: [...visited],
    queue: [],
    order: [...order],
    action: "BFS completed. The queue is empty.",
  });

  return { steps, order, operations };
}

// Depth First Search: uses a Stack (LIFO).
export function dfs(
  graph: Graph,
  start: number
): TraversalResult {
  if (!graph.has(start)) {
    return { steps: [], order: [], operations: 0 };
  }

  const stack: number[] = [start];
  const visited = new Set<number>();
  const order: number[] = [];
  const steps: AlgorithmStep[] = [];

  let operations = 0;

  steps.push({
    current: start,
    visited: [],
    stack: [...stack],
    order: [],
    action: `Start DFS. Push ${start} onto the stack.`,
  });

  while (stack.length > 0) {
    const current = stack.pop()!;
    operations++;

    if (visited.has(current)) {
      steps.push({
        current,
        visited: [...visited],
        stack: [...stack],
        order: [...order],
        action: `${current} was already visited. Skip it.`,
      });
      continue;
    }

    visited.add(current);
    order.push(current);

    steps.push({
      current,
      visited: [...visited],
      stack: [...stack],
      order: [...order],
      action: `Pop and visit ${current}.`,
    });

    const neighbors = [...(graph.get(current) ?? [])].reverse();

    for (const neighbor of neighbors) {
      operations++;

      if (!visited.has(neighbor)) {
        stack.push(neighbor);

        steps.push({
          current,
          visited: [...visited],
          stack: [...stack],
          order: [...order],
          action: `Push neighbor ${neighbor} onto the stack.`,
        });
      }
    }
  }

  steps.push({
    current: order[order.length - 1] ?? start,
    visited: [...visited],
    stack: [],
    order: [...order],
    action: "DFS completed. The stack is empty.",
  });

  return { steps, order, operations };
}

// Convert RA/Dec degrees to a unit vector.
function toVector(star: Star): [number, number, number] {
  const ra = (star.ra * Math.PI) / 180;
  const dec = (star.dec * Math.PI) / 180;

  return [
    Math.cos(dec) * Math.cos(ra),
    Math.cos(dec) * Math.sin(ra),
    Math.sin(dec),
  ];
}

// Angular separation in degrees.
function angularDistance(a: Star, b: Star): number {
  const va = toVector(a);
  const vb = toVector(b);

  const dot = va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2];
  const clamped = Math.max(-1, Math.min(1, dot));

  return (Math.acos(clamped) * 180) / Math.PI;
}

export type ShortestPathResult = {
  path: number[];
  distance: number;
  visited: number[];
  operations: number;
};

// Dijkstra: edge weight = angular separation in degrees.
export function dijkstra(
  stars: Star[],
  graph: Graph,
  start: number,
  target: number
): ShortestPathResult {
  const starMap = new Map(stars.map((star) => [star.hipId, star]));

  if (!starMap.has(start) || !starMap.has(target)) {
    return { path: [], distance: Infinity, visited: [], operations: 0 };
  }

  const distances = new Map<number, number>();
  const previous = new Map<number, number | null>();
  const unvisited = new Set<number>(graph.keys());
  const visited: number[] = [];

  for (const id of graph.keys()) {
    distances.set(id, Infinity);
    previous.set(id, null);
  }

  distances.set(start, 0);
  let operations = 0;

  while (unvisited.size > 0) {
    let current: number | null = null;
    let smallest = Infinity;

    for (const id of unvisited) {
      operations++;
      const distance = distances.get(id)!;

      if (distance < smallest) {
        smallest = distance;
        current = id;
      }
    }

    if (current === null || smallest === Infinity) break;

    unvisited.delete(current);
    visited.push(current);

    if (current === target) break;

    for (const neighbor of graph.get(current) ?? []) {
      if (!unvisited.has(neighbor)) continue;

      const currentStar = starMap.get(current);
      const neighborStar = starMap.get(neighbor);

      if (!currentStar || !neighborStar) continue;

      operations++;

      const candidate =
        distances.get(current)! +
        angularDistance(currentStar, neighborStar);

      if (candidate < distances.get(neighbor)!) {
        distances.set(neighbor, candidate);
        previous.set(neighbor, current);
      }
    }
  }

  const distance = distances.get(target)!;

  if (distance === Infinity) {
    return { path: [], distance, visited, operations };
  }

  const path: number[] = [];
  let current: number | null = target;

  while (current !== null) {
    path.unshift(current);
    current = previous.get(current) ?? null;
  }

  return { path, distance, visited, operations };
}

// Binary Search Tree ordered by magnitude.
// Lower magnitude = brighter star.
type BSTNode = {
  star: Star;
  left: BSTNode | null;
  right: BSTNode | null;
};

export type BSTResult = {
  root: BSTNode | null;
  comparisons: number;
  path: number[];
  found: Star | null;
};

export function buildBrightnessBST(stars: Star[]): BSTNode | null {
  let root: BSTNode | null = null;

  for (const star of stars) {
    const node: BSTNode = {
      star,
      left: null,
      right: null,
    };

    if (!root) {
      root = node;
      continue;
    }

    let current = root;

    while (true) {
      const goesLeft =
        star.magnitude < current.star.magnitude ||
        (star.magnitude === current.star.magnitude &&
          star.hipId < current.star.hipId);

      if (goesLeft) {
        if (!current.left) {
          current.left = node;
          break;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = node;
          break;
        }
        current = current.right;
      }
    }
  }

  return root;
}

export function searchBrightnessBST(
  root: BSTNode | null,
  targetMagnitude: number
): BSTResult {
  let current = root;
  let comparisons = 0;
  const path: number[] = [];
  let found: Star | null = null;

  while (current) {
    comparisons++;
    path.push(current.star.hipId);

    if (targetMagnitude === current.star.magnitude) {
      found = current.star;
      break;
    }

    if (targetMagnitude < current.star.magnitude) {
      current = current.left;
    } else {
      current = current.right;
    }
  }

  return { root, comparisons, path, found };
}

export function getBSTInOrder(
  root: BSTNode | null,
  result: Star[] = []
): Star[] {
  if (!root) return result;

  getBSTInOrder(root.left, result);
  result.push(root.star);
  getBSTInOrder(root.right, result);

  return result;
}

// Hash table: HIP ID -> Star.
// Separate chaining handles collisions.
export function buildStarHashTable(
  stars: Star[],
  capacity = 17
): Map<number, Star[]> {
  const table = new Map<number, Star[]>();

  for (let i = 0; i < capacity; i++) {
    table.set(i, []);
  }

  for (const star of stars) {
    const index = star.hipId % capacity;
    table.get(index)!.push(star);
  }

  return table;
}

export function searchStarHashTable(
  table: Map<number, Star[]>,
  hipId: number,
  capacity = 17
) {
  const index = hipId % capacity;
  const bucket = table.get(index) ?? [];
  let comparisons = 0;

  for (const star of bucket) {
    comparisons++;

    if (star.hipId === hipId) {
      return { found: star, index, comparisons, bucket };
    }
  }

  return { found: null, index, comparisons, bucket };
}

// Max Heap: highest brightness first.
// Since lower magnitude means brighter, the smaller
// magnitude has higher priority.
export class BrightestStarHeap {
  private heap: Star[] = [];

  private brighter(a: Star, b: Star) {
    if (a.magnitude !== b.magnitude) {
      return a.magnitude < b.magnitude;
    }
    return a.hipId < b.hipId;
  }

  private swap(a: number, b: number) {
    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];
  }

  insert(star: Star) {
    this.heap.push(star);
    let index = this.heap.length - 1;

    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);

      if (!this.brighter(this.heap[index], this.heap[parent])) break;

      this.swap(index, parent);
      index = parent;
    }
  }

  extractBrightest(): Star | null {
    if (this.heap.length === 0) return null;

    const brightest = this.heap[0];
    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;
      let index = 0;

      while (true) {
        const left = index * 2 + 1;
        const right = index * 2 + 2;
        let best = index;

        if (
          left < this.heap.length &&
          this.brighter(this.heap[left], this.heap[best])
        ) {
          best = left;
        }

        if (
          right < this.heap.length &&
          this.brighter(this.heap[right], this.heap[best])
        ) {
          best = right;
        }

        if (best === index) break;

        this.swap(index, best);
        index = best;
      }
    }

    return brightest;
  }

  peek() {
    return this.heap[0] ?? null;
  }

  getItems() {
    return [...this.heap];
  }

  get size() {
    return this.heap.length;
  }
}
