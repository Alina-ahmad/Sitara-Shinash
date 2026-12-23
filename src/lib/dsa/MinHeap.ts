/** Binary min heap (priority queue). The smallest priority comes out first. */
export class MinHeap<T> {
  private items: T[] = [];
  private priority: (item: T) => number;

  constructor(priority: (item: T) => number, initial: T[] = []) {
    this.priority = priority;
    this.items = [...initial];
    // Heapify: fix every parent from the bottom up. O(n).
    for (let i = Math.floor(this.items.length / 2) - 1; i >= 0; i--) {
      this.sinkDown(i);
    }
  }

  insert(item: T): void {
    this.items.push(item);
    this.bubbleUp(this.items.length - 1);
  }

  peek(): T | undefined {
    return this.items[0];
  }

  extractMin(): T | undefined {
    const min = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0 && last !== undefined) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return min;
  }

  /** The n smallest items in order, without changing this heap. */
  smallest(n: number): T[] {
    const copy = new MinHeap(this.priority, this.items);
    const result: T[] = [];
    while (result.length < n && copy.size > 0) {
      result.push(copy.extractMin()!);
    }
    return result;
  }

  get size(): number {
    return this.items.length;
  }

  private less(i: number, j: number): boolean {
    return this.priority(this.items[i]) < this.priority(this.items[j]);
  }

  private swap(i: number, j: number): void {
    [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
  }

  // Move an item up while it is smaller than its parent.
  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.less(i, parent)) return;
      this.swap(i, parent);
      i = parent;
    }
  }

  // Move an item down while a child is smaller than it.
  private sinkDown(i: number): void {
    while (true) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      if (left < this.size && this.less(left, smallest)) smallest = left;
      if (right < this.size && this.less(right, smallest)) smallest = right;
      if (smallest === i) return;
      this.swap(i, smallest);
      i = smallest;
    }
  }
}