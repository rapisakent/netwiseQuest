import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getAvatarInitials,
  getRankFrameDefaultSize,
  getRankFramePlate,
  getRankFrameTier,
} from './rankFrames';

describe('rank frame tier rules', () => {
  it('assigns gold, silver, bronze for ranks 1..3 and elite for 4..10', () => {
    assert.equal(getRankFrameTier(1), 'gold');
    assert.equal(getRankFrameTier(2), 'silver');
    assert.equal(getRankFrameTier(3), 'bronze');
    for (let r = 4; r <= 10; r++) {
      assert.equal(getRankFrameTier(r), 'elite', `rank ${r} should be elite`);
    }
  });

  it('returns null (no frame) for rank > 10 or invalid/unranked inputs', () => {
    assert.equal(getRankFrameTier(11), null);
    assert.equal(getRankFrameTier(50), null);
    assert.equal(getRankFrameTier(0), null);
    assert.equal(getRankFrameTier(-2), null);
    assert.equal(getRankFrameTier(1.5), null);
    assert.equal(getRankFrameTier(Number.NaN), null);
    assert.equal(getRankFrameTier(undefined), null);
    assert.equal(getRankFrameTier(null), null);
  });

  it('returns correct plate labels and hierarchy sizes', () => {
    assert.equal(getRankFramePlate('gold'), '1ST');
    assert.equal(getRankFramePlate('silver'), '2ND');
    assert.equal(getRankFramePlate('bronze'), '3RD');
    assert.equal(getRankFramePlate('elite'), 'TOP 10');

    assert.equal(getRankFrameDefaultSize('gold'), 190);
    assert.equal(getRankFrameDefaultSize('silver'), 150);
    assert.equal(getRankFrameDefaultSize('bronze'), 118);
    assert.equal(getRankFrameDefaultSize('elite'), 96);
  });

  it('extracts 2-letter initials cleanly', () => {
    assert.equal(getAvatarInitials('Britney Dela Cruz'), 'BC');
    assert.equal(getAvatarInitials('Ana'), 'AN');
    assert.equal(getAvatarInitials(''), 'NW');
  });
});
