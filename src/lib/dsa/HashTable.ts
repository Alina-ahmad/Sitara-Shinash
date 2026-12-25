type Entry<V> = { key: string; value: V };

/** Hash table with string keys, using separate chaining. */
export class HashTable<V> {
  private buckets: Entry<V>[][];
  private count = 0;

  constructor(capacity = 53) {
    this.buckets = HashTable.emptyBuckets<V>(Math.max(1, capacity));
  }

  private static emptyBuckets<V>(n: number): Entry<V>[][] {
    return Array.from({ length: n }, () => []);
  }

  // Polynomial rolling hash. Math.imul keeps the maths in 32 bits.
  private hash(key: string): number {
    let h = 0;
    for (let i = 0; i < key.length; i++) {
      h = (Math.imul(h, 31) + key.charCodeAt(i)) >>> 0;
    }
    return h % this.buckets.length;
  }

  /** Insert a new key, or update it if it exists. */
  set(key: string, value: V): void {
    const chain = this.buckets[this.hash(key)];
    const entry = chain.find((e) => e.key === key);
    if (entry) {
      entry.value = value;
      return;
    }
    chain.push({ key, value });
    this.count++;
    // Keep chains short: grow when the load factor passes 0.75.
    if (this.count / this.buckets.length > 0.75) this.resize();
  }

  get(key: string): V | undefined {
    return this.getWithStats(key).value;
  }

  /** Same as get, plus the numbers for the "Under the Hood" panel. */
  getWithStats(key: string) {
    const bucket = this.hash(key);
    const chain = this.buckets[bucket];
    let comparisons = 0;
    for (const entry of chain) {
      comparisons++;
      if (entry.key === key) {
        return { value: entry.value, bucket, chainLength: chain.length, comparisons };
      }
    }
    return { value: undefined, bucket, chainLength: chain.length, comparisons };
  }

  delete(key: string): boolean {
    const chain = this.buckets[this.hash(key)];
    const i = chain.findIndex((e) => e.key === key);
    if (i === -1) return false;
    chain.splice(i, 1);
    this.count--;
    return true;
  }

  /** The keys in each bucket, for display. */
  bucketKeys(): string[][] {
    return this.buckets.map((chain) => chain.map((e) => e.key));
  }

  get size(): number {
    return this.count;
  }

  private resize(): void {
    const old = this.buckets;
    this.buckets = HashTable.emptyBuckets<V>(old.length * 2 + 1);
    for (const chain of old) {
      for (const entry of chain) {
        this.buckets[this.hash(entry.key)].push(entry);
      }
    }
  }
}