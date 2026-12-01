/**
 * @fileoverview Pengelola Peta Interaktif Leaflet.js + OpenStreetMap untuk Kota Kupang.
 * Menangani rendering marker posko & 9 kelurahan, radius 7,5 km, 15 ruas jalan,
 * label bobot, serta sorotan polyline rute terpendek.
 */
(function (root) {
  'use strict';

  root.KupangFire = root.KupangFire || {};

  const KUPANG_CENTER = [-10.172, 123.605];
  const KUPANG_ZOOM = 12;

  function formatKm(num) {
    if (!Number.isFinite(num)) return '∞';
    return num.toFixed(1).replace('.', ',');
  }

  class KupangMapController {
    /**
     * @param {string} containerId
     * @param {{ onSelectNode?: (nodeId: string) => void }} callbacks
     */
    constructor(containerId, callbacks = {}) {
      this.containerId = containerId;
      this.onSelectNode = callbacks.onSelectNode || function () {};
      this.map = null;
      this.layers = null;
      this.initialized = false;
    }

    init() {
      const container = document.getElementById(this.containerId);
      if (!container) return false;

      if (typeof L === 'undefined') {
        container.innerHTML =
          '<div style="padding:1.5rem;text-align:center;color:var(--text-secondary);">Peta Leaflet gagal dimuat. Periksa koneksi internet untuk memuat tile OpenStreetMap.</div>';
        return false;
      }

      this.map = L.map(this.containerId, {
        center: KUPANG_CENTER,
        zoom: KUPANG_ZOOM,
        zoomControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
      }).addTo(this.map);

      this.layers = {
        radius: L.layerGroup().addTo(this.map),
        network: L.layerGroup().addTo(this.map),
        weights: L.layerGroup().addTo(this.map),
        route: L.layerGroup().addTo(this.map),
        trace: L.layerGroup().addTo(this.map),
        markers: L.layerGroup().addTo(this.map)
      };

      const syncZoomClass = () => {
        const z = this.map.getZoom();
        const c = this.map.getContainer();
        c.classList.toggle('kf-z-names', z >= 14);
        // zoom jauh (atau diminta manual): simpul hanya titik berwarna
        c.classList.toggle('kf-dots', this._dotsManual || z < 13);
      };
      this._syncZoom = syncZoomClass;
      this.map.on('zoomend', syncZoomClass);
      // ukuran cincin trace bergantung zoom, gambar ulang saat zoom berubah
      this.map.on('zoomend', () => {
        if (this._trace) this.renderTrace(this._trace.step, this._trace.graphData);
      });
      syncZoomClass();

      this.initialized = true;
      return true;
    }

    invalidateSize() {
      if (this.initialized && this.map) {
        setTimeout(() => {
          this.map.invalidateSize({ animate: false });
        }, 60);
      }
    }

    resetView(nodes = []) {
      if (!this.initialized || !this.map) return;
      if (nodes.length > 0) {
        const bounds = L.latLngBounds(nodes.map((n) => n.coords));
        this.map.fitBounds(bounds, { padding: [36, 36] });
      } else {
        this.map.setView(KUPANG_CENTER, KUPANG_ZOOM);
      }
    }

    fitToRoute(route) {
      if (!this.initialized || !this.map || !route || !route.reachable || !route.path.length) return;
      const coords = route.path
        .map((id) => this._lastNodeMap && this._lastNodeMap.get(id))
        .filter(Boolean)
        .map((node) => node.coords);

      if (coords.length === 1) {
        this.map.setView(coords[0], 14);
      } else if (coords.length > 1) {
        const bounds = L.latLngBounds(coords);
        this.map.fitBounds(bounds, { padding: [55, 55], maxZoom: 15 });
      }
    }

    setBasemapVisible(visible) {
      if (!this.initialized) return;
      this.map.getContainer().parentElement.classList.toggle('map-hidden', !visible);
    }

    /**
     * Menggambar langkah trace Dijkstra di atas graf (null = hapus overlay).
     * @param {object|null} step - elemen dijkstraResult.trace
     * @param {{nodes: Array}} graphData
     */
    setDotsOnly(on) {
      this._dotsManual = on;
      if (this._syncZoom) this._syncZoom();
    }

    setNamesVisible(visible) {
      if (!this.initialized) return;
      this.map.getContainer().classList.toggle('kf-hide-names', !visible);
    }

    renderTrace(step, graphData) {
      if (!this.initialized) return;
      this.layers.trace.clearLayers();
      this._trace = step ? { step, graphData } : null;
      if (!step) return;
      // zoom jauh: cincin kecil & tipis agar garis graf tetap terlihat
      const far = this.map.getZoom() < 14;

      const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));
      const settled = new Set(step.settledSnapshot || []);
      const layer = this.layers.trace;

      // Pohon lintasan sementara: prev[v] -> v (biru = final, kuning putus = masih di antrean)
      for (const node of graphData.nodes) {
        const p = step.prevSnapshot[node.id];
        if (!p) continue;
        L.polyline([nodeMap.get(p).coords, node.coords], {
          color: settled.has(node.id) ? '#6C8FCB' : '#D8A650',
          weight: settled.has(node.id) ? 5 : 3,
          opacity: 0.9,
          dashArray: settled.has(node.id) ? null : '6, 6',
          interactive: false
        }).addTo(layer);
      }

      // Sisi yang dievaluasi pada langkah ini (relaksasi)
      const u = step.extractedNode && nodeMap.get(step.extractedNode);
      if (u) {
        for (const rel of step.relaxations || []) {
          const v = nodeMap.get(rel.neighborId);
          if (!v) continue;
          L.polyline([u.coords, v.coords], {
            color: rel.updated ? '#5FB383' : '#94A3B8',
            weight: rel.updated ? 6 : 2,
            opacity: rel.updated ? 0.95 : 0.8,
            dashArray: rel.updated ? null : '2, 6',
            interactive: false
          }).addTo(layer);
        }
      }

      // Cincin status simpul + label dist[]
      for (const node of graphData.nodes) {
        const d = step.distSnapshot[node.id];
        if (!Number.isFinite(d)) continue;
        const isMin = step.extractedNode === node.id;
        const isSettled = settled.has(node.id);
        const ring = L.circleMarker(node.coords, {
          radius: far ? (isMin ? 9 : 5) : isMin ? 18 : 11,
          color: isMin ? '#6C8FCB' : isSettled ? '#5FB383' : '#D8A650',
          weight: far ? 2 : isMin ? 4 : 3,
          fill: false,
          interactive: false,
          className: isMin ? 'kf-trace-pulse' : ''
        });
        ring.addTo(layer);
        L.marker(node.coords, {
          icon: L.divIcon({
            className: 'kf-marker-wrap',
            html: `<span class="kf-trace-dist">${formatKm(d)}</span>`,
            iconSize: [0, 0]
          }),
          interactive: false,
          keyboard: false
        }).addTo(layer);
      }

      if (u) this.map.panInside(u.coords, { padding: [60, 60], animate: true });
    }

    /**
     * Memperbarui seluruh layer peta sesuai state terbaru.
     * @param {object} state
     */
    render(state) {
      if (!this.initialized) return;

      const {
        graphData,
        dijkstraResult,
        activeSources,
        selectedTargetId,
        activeRoute,
        coverageThresholdKm,
        showNetwork,
        showWeights,
        showRadius
      } = state;

      const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));
      this._lastNodeMap = nodeMap;
      const sourceSet = new Set(activeSources);

      this.layers.radius.clearLayers();
      this.layers.network.clearLayers();
      this.layers.weights.clearLayers();
      this.layers.route.clearLayers();
      this.layers.markers.clearLayers();

      // 1. Jangkauan menurut JARAK JALAN (bukan garis lurus): dari tiap simpul dengan
      // dist <= ambang, ruas diwarnai sepanjang sisa jarak (ambang - dist) ke arah tetangga.
      if (showRadius) {
        for (const edge of graphData.edges) {
          const u = nodeMap.get(edge.source);
          const v = nodeMap.get(edge.target);
          if (!u || !v) continue;
          for (const [from, to] of [[u, v], [v, u]]) {
            const d = dijkstraResult.dist[from.id];
            if (!Number.isFinite(d) || d > coverageThresholdKm) continue;
            const f = Math.min(1, (coverageThresholdKm - d) / edge.weight);
            const end = [
              from.coords[0] + (to.coords[0] - from.coords[0]) * f,
              from.coords[1] + (to.coords[1] - from.coords[1]) * f
            ];
            L.polyline([from.coords, end], {
              color: '#5FA27A',
              weight: 12,
              opacity: 0.38,
              lineCap: 'round',
              interactive: false
            }).addTo(this.layers.radius);
          }
        }
      }

      // 2. Seluruh 15 ruas jalan graf & label bobot (km)
      const activeSegmentKeys = new Set();
      if (activeRoute && activeRoute.segments) {
        for (const seg of activeRoute.segments) {
          activeSegmentKeys.add(`${seg.from}-${seg.to}`);
          activeSegmentKeys.add(`${seg.to}-${seg.from}`);
        }
      }

      for (const edge of graphData.edges) {
        const u = nodeMap.get(edge.source);
        const v = nodeMap.get(edge.target);
        if (!u || !v) continue;

        const isRouteEdge = activeSegmentKeys.has(`${edge.source}-${edge.target}`);

        if (showNetwork) {
          const line = L.polyline([u.coords, v.coords], {
            color: isRouteEdge ? '#1B365D' : '#64748B',
            weight: isRouteEdge ? 4 : 3,
            opacity: isRouteEdge ? 0.4 : 0.65,
            dashArray: isRouteEdge ? null : '5, 5'
          }).addTo(this.layers.network);

          line.bindPopup(
            `<strong>Ruas ${edge.source} &ndash; ${edge.target}</strong><br/>` +
              `Koridor: ${edge.corridor}<br/>` +
              `Bobot Jarak: <strong>${formatKm(edge.weight)} km</strong>`
          );
        }

        if (showWeights && (showNetwork || isRouteEdge)) {
          const midLat = (u.coords[0] + v.coords[0]) / 2;
          const midLng = (u.coords[1] + v.coords[1]) / 2;
          const weightIcon = L.divIcon({
            className: 'kf-marker-wrap',
            html: `<span class="kf-edge-weight">${formatKm(edge.weight)} km</span>`,
            iconSize: [0, 0]
          });
          L.marker([midLat, midLng], {
            icon: weightIcon,
            interactive: false
          }).addTo(this.layers.weights);
        }
      }

      // 3. Sorotan Polyline Rute Terpendek Aktif
      if (activeRoute && activeRoute.reachable && activeRoute.path.length >= 2) {
        const routeCoords = activeRoute.path.map((id) => nodeMap.get(id).coords);

        // Casing Deep Navy agar kontras di atas peta OSM
        L.polyline(routeCoords, {
          color: '#0B1018',
          weight: 9,
          opacity: 0.9,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(this.layers.route);

        // Garis inti warna kontras (Emerald jika dalam cakupan, Amber-Red jika di luar)
        const isWithin = activeRoute.totalDistance <= coverageThresholdKm;
        L.polyline(routeCoords, {
          color: isWithin ? '#5FB383' : '#D8A650',
          weight: 4.5,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(this.layers.route);
      }

      // 4. Marker Posko Damkar & 9 Kantor Kelurahan
      for (const node of graphData.nodes) {
        const isStation = sourceSet.has(node.id);
        const isSelected = node.id === selectedTargetId;
        const distVal = dijkstraResult.dist[node.id];
        const isWithin = Number.isFinite(distVal) && distVal <= coverageThresholdKm;

        let pinClass = 'kf-pin-outside';
        if (isStation) {
          pinClass = 'kf-pin-station';
        } else if (isWithin) {
          pinClass = 'kf-pin-within';
        }
        if (isSelected) {
          pinClass += ' kf-pin-selected';
        }

        const badgeText = isStation
          ? `${node.id} • POS`
          : `${node.id} • ${formatKm(distVal)} km`;

        const icon = L.divIcon({
          className: 'kf-marker-wrap',
          html: `<div class="kf-node-pin ${pinClass}"><span class="kf-pin-code">${node.id}</span><span class="kf-pin-name">${node.shortName}</span></div>`,
          iconSize: [0, 0]
        });

        const marker = L.marker(node.coords, {
          icon,
          zIndexOffset: isStation ? 500 : isSelected ? 400 : 100
        }).addTo(this.layers.markers);

        const statusText = isStation
          ? 'Posko Damkar Aktif (0,0 km)'
          : isWithin
            ? `Dalam Cakupan (${formatKm(distVal)} km ≤ 7,5 km)`
            : `Di Luar Cakupan (${formatKm(distVal)} km > 7,5 km)`;

        marker.bindTooltip(`${node.shortName} &bull; ${badgeText}`, { direction: 'top', offset: [0, -14] });
        marker.bindPopup(
          `<div style="min-width:190px;">` +
            `<strong>Simpul ${node.id}: ${node.name}</strong><br/>` +
            `<small style="color:var(--text-secondary);">${node.address}</small><hr style="margin:6px 0;border:none;border-top:1px solid var(--border);"/>` +
            `<div>Status: <strong>${statusText}</strong></div>` +
            (node.role === 'kelurahan'
              ? `<div style="margin-top:4px;font-size:12px;color:var(--navy);">Klik marker untuk memilih kelurahan tujuan.</div>`
              : '') +
          `</div>`
        );

        marker.on('click', () => {
          if (node.role === 'kelurahan') {
            this.onSelectNode(node.id);
          }
        });
      }
    }
  }

  root.KupangFire.KupangMapController = KupangMapController;
})(window);
