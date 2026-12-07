const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const slaService = require('../../apps/api/src/modules/network/sla.service');

describe('SlaService zero-uptime and response-shape consistency', () => {
  it('returns consistent summary shape when no nodes exist', async () => {
    const origQuery = db.query;
    db.query = async () => [];
    try {
      const res = await slaService.getAvailability('7d');
      assert.deepEqual(res, {
        period: '7d',
        overallAvailabilityPercent: 100,
        compliantNodesCount: 0,
        totalNodesCount: 0,
        mttrMinutes: 0,
        nodes: [],
      });
    } finally {
      db.query = origQuery;
    }
  });

  it('preserves explicit 0% node uptime instead of defaulting to 99.9%', async () => {
    const origQuery = db.query;
    db.query = async () => [
      { id: 'n1', name: 'gw-1', uptimePercent: 100, status: 'ONLINE' },
      { id: 'n2', name: 'gw-2', uptimePercent: 0, status: 'OFFLINE' },
    ];
    try {
      const res = await slaService.getAvailability('invalid-period');
      assert.equal(res.period, '24h');
      assert.equal(res.overallAvailabilityPercent, 50);
      assert.equal(res.compliantNodesCount, 1);
      assert.equal(res.nodes[1].uptimePercent, 0);
    } finally {
      db.query = origQuery;
    }
  });
});
