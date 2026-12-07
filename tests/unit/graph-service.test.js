const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const graphService = require('../../apps/api/src/modules/topology/graph.service');

describe('GraphService topology SPOF detection', () => {
  it('flags NO_GATEWAY, SINGLE_POINT_OF_FAILURE, and RESILIENT accurately', async () => {
    const origQuery = db.query;
    try {
      db.query = async (table) => (table === 'network_nodes' ? [{ id: '1', name: 'leaf-1', type: 'SWITCH' }] : []);
      assert.equal((await graphService.analyzeCriticalPaths()).status, 'NO_GATEWAY');

      db.query = async (table) => (table === 'network_nodes' ? [{ id: '1', name: 'gw-1', type: 'GATEWAY' }] : []);
      const spof = await graphService.analyzeCriticalPaths();
      assert.equal(spof.status, 'SINGLE_POINT_OF_FAILURE');
      assert.deepEqual(spof.singlePointOfFailureCandidates, ['gw-1']);

      db.query = async (table) =>
        table === 'network_nodes'
          ? [{ id: '1', name: 'gw-1', type: 'GATEWAY' }, { id: '2', name: 'rt-1', type: 'ROUTER' }]
          : [];
      assert.equal((await graphService.analyzeCriticalPaths()).status, 'RESILIENT');
    } finally {
      db.query = origQuery;
    }
  });
});
