/**
 * @fileoverview Mesin Algoritma Dijkstra berbasis Binary Min-Heap Priority Queue
 * dengan kompleksitas O((V + E) log V), dukungan Single-Source & Multi-Source,
 * pelacakan `dist`, `prev`, `sourceStation`, rekonstruksi rute, dan step-by-step trace.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KupangFire = root.KupangFire || {};
    root.KupangFire.DijkstraEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const COVERAGE_THRESHOLD_KM = 7.5;
  const PERMENDAGRI_STANDARD = Object.freeze({
    regulationName: 'Permendagri No. 114 Tahun 2018',
    maxResponseMinutes: 15,
    prepMinutes: 5,
    travelWindowMinutes: 5,
    deployMinutes: 5,
    coverageRadiusKm: COVERAGE_THRESHOLD_KM
  });

  /**
   * Membulatkan jarak ke 3 angka desimal untuk mencegah artefak floating-point IEEE 754.
   * @param {number} value
   * @returns {number}
   */
  function roundDistance(value) {
    if (!Number.isFinite(value)) return Infinity;
    return Math.round(value * 1000) / 1000;
  }

  /**
   * Binary Min-Heap Priority Queue berdasarkan properti `dist` (dengan tie-breaker leksikografis `id`).
   */
  class MinHeap {
    constructor() {
      /** @type {Array<{id: string, dist: number, sourceStation: string}>} */
      this.heap = [];
    }

    /** @returns {number} */
    size() {
      return this.heap.length;
    }

    /** @returns {boolean} */
    isEmpty() {
      return this.heap.length === 0;
    }

    /** @returns {{id: string, dist: number, sourceStation: string}|null} */
    peek() {
      return this.heap.length > 0 ? this.heap[0] : null;
    }

    /**
     * Membandingkan dua elemen heap.
     * @param {number} i
     * @param {number} j
     * @returns {number} negatif jika heap[i] < heap[j]
     */
    _compare(i, j) {
      const a = this.heap[i];
      const b = this.heap[j];
      if (a.dist !== b.dist) return a.dist - b.dist;
      return a.id.localeCompare(b.id);
    }

    /**
     * Menukar dua elemen pada indeks i dan j.
     * @param {number} i
     * @param {number} j
     */
    _swap(i, j) {
      const tmp = this.heap[i];
      this.heap[i] = this.heap[j];
      this.heap[j] = tmp;
    }

    /**
     * Menyisipkan elemen baru ke heap dalam O(log V).
     * @param {{id: string, dist: number, sourceStation: string}} item
     */
    push(item) {
      this.heap.push(item);
      this._bubbleUp(this.heap.length - 1);
    }

    /**
     * Mengambil elemen dengan jarak minimum dari heap dalam O(log V).
     * @returns {{id: string, dist: number, sourceStation: string}|null}
     */
    pop() {
      if (this.heap.length === 0) return null;
      if (this.heap.length === 1) return this.heap.pop();

      const min = this.heap[0];
      this.heap[0] = this.heap.pop();
      this._sinkDown(0);
      return min;
    }

    /** @param {number} index */
    _bubbleUp(index) {
      let current = index;
      while (current > 0) {
        const parent = (current - 1) >> 1;
        if (this._compare(current, parent) < 0) {
          this._swap(current, parent);
          current = parent;
        } else {
          break;
        }
      }
    }

    /** @param {number} index */
    _sinkDown(index) {
      let current = index;
      const length = this.heap.length;

      while (true) {
        const left = (current << 1) + 1;
        const right = left + 1;
        let smallest = current;

        if (left < length && this._compare(left, smallest) < 0) {
          smallest = left;
        }
        if (right < length && this._compare(right, smallest) < 0) {
          smallest = right;
        }
        if (smallest !== current) {
          this._swap(current, smallest);
          current = smallest;
        } else {
          break;
        }
      }
    }

    /**
     * Mengembalikan salinan isi heap terurut untuk kebutuhan inspeksi trace.
     * @returns {Array<{id: string, dist: number, sourceStation: string}>}
     */
    toSortedArray() {
      return [...this.heap].sort((a, b) => (a.dist !== b.dist ? a.dist - b.dist : a.id.localeCompare(b.id)));
    }
  }

  /**
   * Membangun Adjacency List graf tak berarah dari daftar simpul dan sisi.
   * @param {Array<{id: string}>} nodes
   * @param {Array<{id: string, source: string, target: string, corridor: string, weight: number}>} edges
   * @returns {Map<string, Array<{to: string, weight: number, corridor: string, edgeId: string}>>}
   */
  function buildAdjacencyList(nodes, edges) {
    const adj = new Map();
    for (const node of nodes) {
      adj.set(node.id, []);
    }
    for (const edge of edges) {
      if (typeof edge.weight !== 'number' || edge.weight <= 0) {
        throw new Error(`Bobot sisi ${edge.id} harus bernilai positif (> 0).`);
      }
      if (!adj.has(edge.source) || !adj.has(edge.target)) {
        throw new Error(`Sisi ${edge.id} merujuk simpul tidak dikenal.`);
      }
      adj.get(edge.source).push({
        to: edge.target,
        weight: edge.weight,
        corridor: edge.corridor,
        edgeId: edge.id
      });
      adj.get(edge.target).push({
        to: edge.source,
        weight: edge.weight,
        corridor: edge.corridor,
        edgeId: edge.id
      });
    }
    for (const neighbors of adj.values()) {
      neighbors.sort((a, b) => a.to.localeCompare(b.to));
    }
    return adj;
  }

  /**
   * Menjalankan Single-Source atau Multi-Source Dijkstra menggunakan Binary Min-Heap.
   * @param {{nodes: Array, edges: Array}} graphData
   * @param {string|string[]} sourceIds - Satu ID posko ('A') atau array ID posko (['A', 'I'])
   * @returns {object} Hasil lengkap dist, prev, sourceStation, visitedOrder, trace, dan executionTimeMs
   */
  function runDijkstra(graphData, sourceIds = ['A']) {
    const startTime = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const sources = Array.isArray(sourceIds) ? [...new Set(sourceIds)] : [sourceIds];
    if (sources.length === 0) {
      throw new Error('Minimal satu simpul posko sumber harus aktif.');
    }

    const { nodes, edges } = graphData;
    const adj = buildAdjacencyList(nodes, edges);

    /** @type {Record<string, number>} */
    const dist = {};
    /** @type {Record<string, string|null>} */
    const prev = {};
    /** @type {Record<string, string|null>} */
    const sourceStation = {};
    /** @type {Set<string>} */
    const settled = new Set();
    /** @type {string[]} */
    const visitedOrder = [];
    /** @type {Array<object>} */
    const trace = [];

    const pq = new MinHeap();

    for (const node of nodes) {
      dist[node.id] = Infinity;
      prev[node.id] = null;
      sourceStation[node.id] = null;
    }

    for (const src of sources) {
      if (!adj.has(src)) {
        throw new Error(`Simpul sumber "${src}" tidak ditemukan pada graf.`);
      }
      dist[src] = 0;
      prev[src] = null;
      sourceStation[src] = src;
      pq.push({ id: src, dist: 0, sourceStation: src });
    }

    trace.push({
      step: 0,
      action: 'init',
      extractedNode: null,
      extractedDist: null,
      sourceStation: null,
      activeSources: [...sources],
      description:
        sources.length === 1
          ? `Inisialisasi Single-Source dari Simpul ${sources[0]} (d[${sources[0]}] = 0 km, simpul lain = ∞).`
          : `Inisialisasi Multi-Source dari ${sources.length} posko (${sources.join(', ')} = 0 km, simpul lain = ∞).`,
      relaxations: [],
      changedNodes: [...sources],
      queueSnapshot: pq.toSortedArray(),
      distSnapshot: { ...dist },
      prevSnapshot: { ...prev },
      sourceSnapshot: { ...sourceStation },
      settledSnapshot: []
    });

    let stepCounter = 1;

    while (!pq.isEmpty()) {
      const current = pq.pop();
      const u = current.id;

      // Abaikan entri usang (lazy deletion pattern pada Binary Min-Heap)
      if (settled.has(u) || current.dist > dist[u]) {
        trace.push({
          step: stepCounter++,
          action: 'skip_stale',
          extractedNode: u,
          extractedDist: current.dist,
          sourceStation: current.sourceStation,
          description: `Entri antrean (${u}, ${current.dist} km) diabaikan karena simpul ${u} sudah final pada ${dist[u]} km.`,
          relaxations: [],
          changedNodes: [],
          queueSnapshot: pq.toSortedArray(),
          distSnapshot: { ...dist },
          prevSnapshot: { ...prev },
          sourceSnapshot: { ...sourceStation },
          settledSnapshot: [...settled]
        });
        continue;
      }

      settled.add(u);
      visitedOrder.push(u);

      const neighbors = adj.get(u) || [];
      const relaxations = [];
      const changedNodes = [];

      for (const edge of neighbors) {
        const v = edge.to;
        const candidateDist = roundDistance(dist[u] + edge.weight);
        const oldDist = dist[v];

        if (settled.has(v)) {
          relaxations.push({
            neighborId: v,
            corridor: edge.corridor,
            edgeWeight: edge.weight,
            oldDist,
            candidateDist,
            updated: false,
            reason: 'Sudah final (settled)'
          });
          continue;
        }

        if (candidateDist < oldDist) {
          dist[v] = candidateDist;
          prev[v] = u;
          sourceStation[v] = sourceStation[u];
          pq.push({ id: v, dist: candidateDist, sourceStation: sourceStation[u] });
          changedNodes.push(v);

          relaxations.push({
            neighborId: v,
            corridor: edge.corridor,
            edgeWeight: edge.weight,
            oldDist,
            candidateDist,
            updated: true,
            reason:
              oldDist === Infinity
                ? `Relaksasi berhasil: ∞ → ${candidateDist} km (via ${u})`
                : `Relaksasi berhasil: ${oldDist} → ${candidateDist} km (via ${u})`
          });
        } else {
          relaxations.push({
            neighborId: v,
            corridor: edge.corridor,
            edgeWeight: edge.weight,
            oldDist,
            candidateDist,
            updated: false,
            reason: `Tidak lebih pendek (${candidateDist} ≥ ${oldDist} km)`
          });
        }
      }

      trace.push({
        step: stepCounter++,
        action: 'extract_min',
        extractedNode: u,
        extractedDist: dist[u],
        sourceStation: sourceStation[u],
        description: `Ekstrak simpul minimum ${u} (d[${u}] = ${dist[u]} km, asal posko ${sourceStation[u]}). Evaluasi ${neighbors.length} tetangga.`,
        relaxations,
        changedNodes,
        queueSnapshot: pq.toSortedArray(),
        distSnapshot: { ...dist },
        prevSnapshot: { ...prev },
        sourceSnapshot: { ...sourceStation },
        settledSnapshot: [...settled]
      });
    }

    const endTime = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const executionTimeMs = Math.max(0.01, Math.round((endTime - startTime) * 1000) / 1000);

    return {
      sources,
      dist,
      prev,
      sourceStation,
      visitedOrder,
      trace,
      executionTimeMs,
      adjacencyList: adj
    };
  }

  /**
   * Merekonstruksi lintasan terpendek dari posko sumber hingga simpul tujuan.
   * @param {object} graphData
   * @param {object} dijkstraResult
   * @param {string} targetId
   * @returns {object}
   */
  function reconstructPath(graphData, dijkstraResult, targetId) {
    const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));
    const { prev, dist, sourceStation, adjacencyList } = dijkstraResult;

    if (!nodeMap.has(targetId)) {
      throw new Error(`Simpul tujuan "${targetId}" tidak valid.`);
    }

    const distance = dist[targetId];
    if (!Number.isFinite(distance)) {
      return {
        targetId,
        reachable: false,
        path: [],
        segments: [],
        corridors: [],
        totalDistance: Infinity,
        sourceStationId: null
      };
    }

    const path = [];
    let curr = targetId;
    const guard = new Set();

    while (curr !== null && !guard.has(curr)) {
      guard.add(curr);
      path.unshift(curr);
      curr = prev[curr];
    }

    const segments = [];
    const corridors = [];
    for (let i = 0; i < path.length - 1; i++) {
      const from = path[i];
      const to = path[i + 1];
      const neighbors = adjacencyList.get(from) || [];
      const edge = neighbors.find((e) => e.to === to);
      if (edge) {
        segments.push({
          from,
          to,
          edgeId: edge.edgeId,
          corridor: edge.corridor,
          weight: edge.weight
        });
        corridors.push(edge.corridor);
      }
    }

    return {
      targetId,
      targetNode: nodeMap.get(targetId),
      sourceStationId: sourceStation[targetId],
      sourceNode: nodeMap.get(sourceStation[targetId]),
      reachable: true,
      path,
      segments,
      corridors,
      totalDistance: roundDistance(distance)
    };
  }

  /**
   * Mengklasifikasikan status cakupan layanan berdasarkan ambang radius 7,5 km.
   * @param {number} distanceKm
   * @param {number} thresholdKm
   * @returns {{code: 'within'|'outside'|'unreachable', label: string, shortLabel: string, excessKm: number, thresholdKm: number}}
   */
  function classifyCoverage(distanceKm, thresholdKm = COVERAGE_THRESHOLD_KM) {
    if (!Number.isFinite(distanceKm)) {
      return {
        code: 'unreachable',
        label: 'Tidak Terjangkau',
        shortLabel: 'Tak Terjangkau',
        excessKm: Infinity,
        thresholdKm
      };
    }
    const within = distanceKm <= thresholdKm;
    const excessKm = within ? 0 : roundDistance(distanceKm - thresholdKm);
    return {
      code: within ? 'within' : 'outside',
      label: within ? 'Dalam Cakupan' : 'Di Luar Cakupan',
      shortLabel: within ? 'Aman (≤ 7,5 km)' : `Di Luar (+${excessKm.toFixed(1).replace('.', ',')} km)`,
      excessKm,
      thresholdKm
    };
  }

  /**
   * Menghitung estimasi waktu tempuh perjalanan (menit) dan perbandingan dengan
   * jendela perjalanan 5 menit serta total response time 15 menit (Permendagri 114/2018).
   * @param {number} distanceKm
   * @param {number} speedKmh
   * @returns {object}
   */
  function estimateTravelTime(distanceKm, speedKmh = 40) {
    if (!Number.isFinite(distanceKm) || speedKmh <= 0) {
      return {
        travelMinutes: Infinity,
        totalResponseMinutes: Infinity,
        speedKmh,
        withinTravelWindow: false,
        withinTotalResponse: false
      };
    }
    const travelMinutes = Math.round(((distanceKm / speedKmh) * 60) * 10) / 10;
    const totalResponseMinutes =
      Math.round((PERMENDAGRI_STANDARD.prepMinutes + travelMinutes + PERMENDAGRI_STANDARD.deployMinutes) * 10) / 10;

    return {
      travelMinutes,
      totalResponseMinutes,
      speedKmh,
      withinTravelWindow: travelMinutes <= PERMENDAGRI_STANDARD.travelWindowMinutes,
      withinTotalResponse: totalResponseMinutes <= PERMENDAGRI_STANDARD.maxResponseMinutes
    };
  }

  /**
   * Menghasilkan rekapitulasi lengkap untuk seluruh 9 kelurahan tujuan (B–J).
   * @param {object} graphData
   * @param {object} dijkstraResult
   * @param {number} speedKmh
   * @returns {object}
   */
  function computeNetworkSummary(graphData, dijkstraResult, speedKmh = 40) {
    const targetNodes = graphData.nodes.filter((n) => n.role === 'kelurahan');
    const rows = targetNodes.map((node) => {
      const route = reconstructPath(graphData, dijkstraResult, node.id);
      const coverage = classifyCoverage(route.totalDistance, COVERAGE_THRESHOLD_KM);
      const timing = estimateTravelTime(route.totalDistance, speedKmh);
      return {
        node,
        route,
        coverage,
        timing
      };
    });

    rows.sort((a, b) => a.route.totalDistance - b.route.totalDistance || a.node.id.localeCompare(b.node.id));

    const withinCount = rows.filter((r) => r.coverage.code === 'within').length;
    const outsideCount = rows.filter((r) => r.coverage.code === 'outside').length;
    const totalKelurahan = rows.length;
    const withinPercent = totalKelurahan > 0 ? Math.round((withinCount / totalKelurahan) * 1000) / 10 : 0;
    const outsidePercent = totalKelurahan > 0 ? Math.round((outsideCount / totalKelurahan) * 1000) / 10 : 0;

    return {
      rows,
      totalKelurahan,
      withinCount,
      outsideCount,
      withinPercent,
      outsidePercent,
      activeSources: dijkstraResult.sources,
      executionTimeMs: dijkstraResult.executionTimeMs
    };
  }

  return {
    COVERAGE_THRESHOLD_KM,
    PERMENDAGRI_STANDARD,
    roundDistance,
    MinHeap,
    buildAdjacencyList,
    runDijkstra,
    reconstructPath,
    classifyCoverage,
    estimateTravelTime,
    computeNetworkSummary
  };
}));
