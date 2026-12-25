type Node<V> = {
  key: number;
  values: V[]; // stars can share a magnitude
  left: Node<V> | null;
  right: Node<V> | null;
};

/** Binary search tree keyed by a number (here: apparent magnitude). */
export class BinarySearchTree<V> {
  private root: Node<V> | null = null;
  private count = 0;

  insert(key: number, value: V): void {
    this.count++;
    const node: Node<V> = { key, values: [value], left: null, right: null };
    if (!this.root) {
      this.root = node;
      return;
    }
    let current = this.root;
    while (true) {
      if (key === current.key) {
        current.values.push(value);
        return;
      }
      const side = key < current.key ? "left" : "right";
      const next = current[side];
      if (!next) {
        current[side] = node;
        return;
      }
      current = next;
    }
  }

  /** All values with exactly this key. */
  search(key: number): V[] {
    let current = this.root;
    while (current) {
      if (key === current.key) return [...current.values];
      current = key < current.key ? current.left : current.right;
    }
    return [];
  }

  /** The keys compared while looking for this key. */
  searchPath(key: number): number[] {
    const path: number[] = [];
    let current = this.root;
    while (current) {
      path.push(current.key);
      if (key === current.key) break;
      current = key < current.key ? current.left : current.right;
    }
    return path;
  }

  /** Values with min <= key <= max, in ascending key order (brightest first). */
  range(min: number, max: number) {
    const results: V[] = [];
    let visited = 0; // for the "Under the Hood" panel

    const walk = (node: Node<V> | null): void => {
      if (!node) return;
      visited++;
      if (node.key > min) walk(node.left); // skip subtrees that are too small
      if (node.key >= min && node.key <= max) results.push(...node.values);
      if (node.key < max) walk(node.right); // skip subtrees that are too large
    };

    walk(this.root);
    return { results, visited };
  }

  /** In-order traversal: every value, brightest first. */
  inOrder(): V[] {
    return this.range(-Infinity, Infinity).results;
  }

  get size(): number {
    return this.count;
  }
}