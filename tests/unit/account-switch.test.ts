import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setDb, ThreadShelfDB } from '@/storage/db';
import { Repository } from '@/storage/repository';
import { readTombstones } from '@/storage/tombstones';

let db: ThreadShelfDB;
let repo: Repository;
let seq = 0;

beforeEach(() => {
  db = new ThreadShelfDB(`account-switch-${++seq}-${Date.now()}`);
  setDb(db);
  repo = new Repository();
});

afterEach(async () => {
  db.close();
  await db.delete();
});

describe('resetLocalStore for account switching', () => {
  it('clears all local tables without recording deletion tombstones', async () => {
    await db.entries.put({
      id: 'entry-1',
      kind: 'thread',
      title: 'Saved post',
      authorHandle: 'author',
      focalTweetId: 'tweet-1',
      tweetIds: ['tweet-1'],
      contextTweetIds: [],
      referenceTweetIds: [],
      externalRefs: [],
      completeness: {
        status: 'complete',
        startVerified: true,
        endVerified: true,
        gaps: 0,
        issues: [],
        checkedAt: 1,
      },
      sourceUrl: 'https://x.com/author/status/1',
      savedAt: 1,
      updatedAt: 1,
      readState: 'unread',
      readLater: false,
      favorite: false,
      readProgress: 0,
      categoryId: null,
      tags: [],
      collectionIds: [],
      note: '',
      offline: 'full',
      searchText: 'saved post',
    });

    await repo.resetLocalStore();

    expect(await db.entries.count()).toBe(0);
    expect(await readTombstones(db)).toEqual({});
  });

  it('recovers from orphan bulk tombstones on an empty local database', async () => {
    const bulk: Record<string, number> = {};
    for (let i = 0; i < 25; i++) bulk[`entry:e-${i}`] = Date.now();
    await db.meta.put({ key: 'tombstones', value: bulk });

    const cleaned = await repo.clearOrphanSwitchTombstones();

    expect(cleaned).toBe(true);
    expect(await readTombstones(db)).toEqual({});
  });
});
