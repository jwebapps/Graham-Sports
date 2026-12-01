const assert = require('node:assert/strict');
const { test } = require('node:test');
const { SOURCES, getTeamData } = require('./val');

const firstGameMarkup = `
  <table>
    <tr><th>Place</th><th>Team</th><th>W</th><th>L</th><th>T</th><th>PCT</th></tr>
    <tr><td>1</td><td>Graham Bears</td><td>1</td><td>0</td><td>0</td><td>1.000</td></tr>
  </table>
  <table>
    <tr><th>Date</th><th>Time</th><th>Home</th><th>Away</th><th>Location</th></tr>
    <tr><td colspan="5">Week 1</td></tr>
    <tr><td>Tue 12/15</td><td>4:00 PM</td><td>Graham Bears <span>1</span></td><td>Hyde Lions <span>0</span></td><td>Graham Gym</td></tr>
    <tr><td>Wed 12/16</td><td>5:00 PM</td><td>Cupertino Bears <span>W</span></td><td>Graham Bears <span>L</span></td><td>CMS Event Cent.</td></tr>
    <tr><td>Tue 1/5</td><td>4:00 PM</td><td>Graham Bears</td><td>Lawson Lightning</td><td>Graham Gym</td></tr>
  </table>`;

test('VAL sync includes only the five published Season 3 divisions in addition to fall', () => {
  assert.deepEqual(Object.keys(SOURCES), [
    'bb8', 'bb7', 'bb6', 'softball', 'xc', 'bv8', 'bv7', 'bv6', 'gs78', 'gs67'
  ]);
});

test('winter scores, W/L fallback, and scheduled rows use Pacific instants without changing fall dates', async (t) => {
  const mockFetch = t.mock.method(globalThis, 'fetch', async () => new Response(firstGameMarkup));
  const winter = await getTeamData('bv8');

  assert.equal(mockFetch.mock.calls[0].arguments[0], 'https://valleyal.org/schedule/731404/8th-grade');
  assert.deepEqual(winter.games, [
    { date: '2026-12-15T16:00:00-08:00', home: true, opp: 'Hyde Lions', us: 1, them: 0, result: null, status: 'final' },
    { date: '2026-12-16T17:00:00-08:00', home: false, opp: 'Cupertino Bears', us: null, them: null, result: 'L', status: 'final' },
    { date: '2027-01-05T16:00:00-08:00', home: true, opp: 'Lawson Lightning', us: null, them: null, result: null, status: 'scheduled' }
  ]);
  assert.equal(winter.standings[0].team, 'Graham Bears');
  assert.equal(new Date(winter.games[0].date).toISOString(), '2026-12-16T00:00:00.000Z');
  const fall = await getTeamData('bb8');
  assert.equal(fall.games[0].date, '2026-12-15T16:00:00');
});
