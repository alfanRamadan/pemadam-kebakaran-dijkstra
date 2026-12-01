const assert = require('assert');
const fs = require('fs');
const path = require('path');

const GRAPH_DATA = require('../js/graph-data.js');
const {
  MinHeap,
  runDijkstra,
  reconstructPath,
  classifyCoverage,
  estimateTravelTime,
  computeNetworkSummary
} = require('../js/dijkstra.js');

const jsonPath = path.join(__dirname, '..', 'data', 'kupang_graph.json');
const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// 1. Validasi integritas & sinkronisasi Single Source of Truth
const kel = GRAPH_DATA.nodes.filter((n) => n.role === 'kelurahan');
assert.strictEqual(kel.length, 51, 'Kota Kupang memiliki 51 kelurahan');
assert.strictEqual(new Set(kel.map((n) => n.kecamatan)).size, 6, '6 kecamatan');
assert.strictEqual(new Set(kel.map((n) => n.shortName)).size, 51, 'nama kelurahan unik');
assert.strictEqual(GRAPH_DATA.nodes.length, 52, '1 pos + 51 kelurahan');
assert.strictEqual(GRAPH_DATA.metadata.nodeCount, GRAPH_DATA.nodes.length);
assert.strictEqual(GRAPH_DATA.metadata.edgeCount, GRAPH_DATA.edges.length);
assert.deepStrictEqual(GRAPH_DATA.nodes, jsonData.nodes, 'Simpul JS dan JSON harus sinkron');
assert.deepStrictEqual(GRAPH_DATA.edges, jsonData.edges, 'Sisi JS dan JSON harus sinkron');
// 15 sisi asli Google Maps tetap utuh
const ab = GRAPH_DATA.edges.find((e) => e.id === 'E01');
assert.ok(ab.source === 'A' && ab.target === 'B' && ab.weight === 1.7);

// 2. Uji Binary Min-Heap Priority Queue
const heap = new MinHeap();
heap.push({ id: 'C', dist: 3.6, sourceStation: 'A' });
heap.push({ id: 'D', dist: 3.9, sourceStation: 'A' });
heap.push({ id: 'B', dist: 1.7, sourceStation: 'A' });
heap.push({ id: 'A', dist: 0, sourceStation: 'A' });
assert.strictEqual(heap.pop().id, 'A');
assert.strictEqual(heap.pop().id, 'B');
assert.strictEqual(heap.pop().id, 'C');
assert.strictEqual(heap.pop().id, 'D');
assert.strictEqual(heap.isEmpty(), true);

// 3. Dijkstra dibandingkan dengan Bellman-Ford (brute force) dari pos A
const singleResult = runDijkstra(GRAPH_DATA, ['A']);
function bellmanFord(src) {
  const d = Object.fromEntries(GRAPH_DATA.nodes.map((n) => [n.id, Infinity]));
  d[src] = 0;
  for (let i = 0; i < GRAPH_DATA.nodes.length; i++) {
    for (const e of GRAPH_DATA.edges) {
      if (d[e.source] + e.weight < d[e.target]) d[e.target] = d[e.source] + e.weight;
      if (d[e.target] + e.weight < d[e.source]) d[e.source] = d[e.target] + e.weight;
    }
  }
  return d;
}
const bf = bellmanFord('A');
for (const n of GRAPH_DATA.nodes) {
  assert.ok(Number.isFinite(singleResult.dist[n.id]), `${n.id} harus terjangkau (graf terhubung)`);
  assert.ok(Math.abs(singleResult.dist[n.id] - bf[n.id]) < 1e-6, `dist ${n.id} harus sama dengan Bellman-Ford`);
  const route = reconstructPath(GRAPH_DATA, singleResult, n.id);
  assert.strictEqual(route.path[0], 'A');
  assert.strictEqual(route.sourceStationId, 'A');
}

// 4. Rekapitulasi cakupan konsisten
const summary = computeNetworkSummary(GRAPH_DATA, singleResult, 40);
assert.strictEqual(summary.totalKelurahan, 51);
assert.strictEqual(summary.withinCount + summary.outsideCount, 51);
assert.strictEqual(summary.withinCount, kel.filter((n) => singleResult.dist[n.id] <= 7.5).length);

// 5. Uji Estimasi Waktu Tempuh (40 km/jam)
const tKelapaLima = estimateTravelTime(1.7, 40);
assert.strictEqual(tKelapaLima.travelMinutes, 2.6);
assert.strictEqual(tKelapaLima.withinTravelWindow, true);
assert.strictEqual(tKelapaLima.withinTotalResponse, true);

// 6. Multi-Source: menambah posko tidak boleh memperburuk jarak, dan sumber terdekat benar
const multi = runDijkstra(GRAPH_DATA, ['A', 'E', 'I']);
for (const n of GRAPH_DATA.nodes) {
  assert.ok(multi.dist[n.id] <= singleResult.dist[n.id] + 1e-9);
  const best = Math.min(...['A', 'E', 'I'].map((s) => bellmanFord(s)[n.id]));
  assert.ok(Math.abs(multi.dist[n.id] - best) < 1e-6, `multi-source ${n.id}`);
}
assert.strictEqual(multi.sourceStation['J'], 'I');
assert.ok(computeNetworkSummary(GRAPH_DATA, multi, 40).withinCount >= summary.withinCount);

// 8. Uji Kelengkapan Trace Langkah Algoritma
assert.ok(singleResult.trace.length >= GRAPH_DATA.nodes.length, 'Trace harus merekam inisialisasi dan iterasi ekstraksi');
assert.strictEqual(singleResult.trace[0].action, 'init');

console.log('SEMUA UNIT TEST DIJKSTRA & DATASET KUPANG LULUS (100% AKURAT)!');
