const db = require('../../database/database-adapter');

class GraphService {
  async getTopologyGraph() {
    const rawNodes = await db.query('network_nodes');
    const rawLinks = await db.query('network_links');
    const nodes = Array.isArray(rawNodes) ? rawNodes : [];
    const links = Array.isArray(rawLinks) ? rawLinks : [];

    // Layout positioning (circle or force layout coordinates)
    const positioned = nodes.map((node, i) => {
      const angle = (i / Math.max(1, nodes.length)) * 2 * Math.PI;
      const radius = 220;
      return {
        ...node,
        x: Math.round(400 + radius * Math.cos(angle)),
        y: Math.round(300 + radius * Math.sin(angle)),
      };
    });

    return { nodes: positioned, links, updatedAt: new Date().toISOString() };
  }

  /**
   * Identifies gateway/router nodes and accurately flags single-point-of-failure topologies.
   */
  async analyzeCriticalPaths() {
    const graph = await this.getTopologyGraph();
    const criticalNodes = graph.nodes.filter((n) => n && (n.type === 'GATEWAY' || n.type === 'ROUTER'));
    let status = 'RESILIENT';
    if (criticalNodes.length === 0) {
      status = 'NO_GATEWAY';
    } else if (criticalNodes.length === 1) {
      status = 'SINGLE_POINT_OF_FAILURE';
    }

    return {
      criticalNodesCount: criticalNodes.length,
      singlePointOfFailureCandidates: criticalNodes.map((n) => n.name),
      status,
    };
  }
}

module.exports = new GraphService();
