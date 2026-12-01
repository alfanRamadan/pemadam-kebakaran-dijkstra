/**
 * @fileoverview Pengendali UI & State Aplikasi Pemadam Kebakaran Kupang.
 * Menghubungkan GRAPH_DATA, DijkstraEngine, dan KupangMapController.
 */
(function (root) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { GRAPH_DATA, DijkstraEngine, KupangMapController } = root.KupangFire || {};
    if (!GRAPH_DATA || !DijkstraEngine || !KupangMapController) {
      return;
    }

    const {
      COVERAGE_THRESHOLD_KM,
      PERMENDAGRI_STANDARD,
      runDijkstra,
      reconstructPath,
      classifyCoverage,
      estimateTravelTime,
      computeNetworkSummary
    } = DijkstraEngine;

    const nodeMap = new Map(GRAPH_DATA.nodes.map((n) => [n.id, n]));
    const kelurahanNodes = GRAPH_DATA.nodes.filter((n) => n.role === 'kelurahan');
    const candidateNodes = GRAPH_DATA.nodes.filter((n) => n.id === 'A' || n.isCandidateStation);

    const state = {
      mode: 'single', // 'single' | 'multi'
      activeSources: ['A'],
      selectedTargetId: 'E', // Default: Oesapa (5,5 km - contoh multi-hop dalam cakupan)
      speedKmh: GRAPH_DATA.metadata.defaultSpeedKmh || 40,
      showNetwork: true,
      showWeights: true,
      showRadius: true,
      activeView: 'map', // 'map' | 'table' | 'trace'
      traceIndex: 0,
      traceTimer: null,
      traceOverlay: false, // gambar langkah trace di atas peta
      basemapVisible: true,
      tableFull: false,
      traceLayout: 'both', // 'both' | 'graph' | 'table'
      dijkstraResult: null,
      summary: null
    };

    // DOM Elements
    const el = {
      targetSelect: document.getElementById('target-select'),
      speedSelect: document.getElementById('speed-select'),
      btnFitRoute: document.getElementById('btn-fit-route'),
      btnResetMap: document.getElementById('btn-reset-map'),
      btnToggleBasemap: document.getElementById('btn-toggle-basemap'),
      toggleDots: document.getElementById('toggle-dots'),
      toggleNames: document.getElementById('toggle-names'),
      btnTableFull: document.getElementById('btn-table-full'),
      traceLayoutBtns: document.querySelectorAll('button[data-trace-layout]'),
      graphChip: document.getElementById('graph-chip'),
      toggleNetwork: document.getElementById('toggle-network'),
      toggleWeights: document.getElementById('toggle-weights'),
      toggleRadius: document.getElementById('toggle-radius'),
      stageArea: document.getElementById('stage-area'),
      viewTabs: document.querySelectorAll('.view-tab'),
      closePanelBtns: document.querySelectorAll('[data-close-view]'),
      btnOpenTable: document.getElementById('btn-open-table'),
      btnOpenTrace: document.getElementById('btn-open-trace'),
      mobileQuickPills: document.querySelectorAll('.quick-pill'),

      // Route detail card
      routeStatusBadge: document.getElementById('route-status-badge'),
      detailSource: document.getElementById('detail-source'),
      detailTarget: document.getElementById('detail-target'),
      detailDistance: document.getElementById('detail-distance'),
      detailThresholdNote: document.getElementById('detail-threshold-note'),
      detailTravelTime: document.getElementById('detail-travel-time'),
      detailTotalResponse: document.getElementById('detail-total-response'),
      detailNodeSequence: document.getElementById('detail-node-sequence'),
      detailCorridors: document.getElementById('detail-corridors'),

      // Multi-station controls
      modeSingleBtn: document.getElementById('mode-single-btn'),
      modeMultiBtn: document.getElementById('mode-multi-btn'),
      modeIndicatorBadge: document.getElementById('mode-indicator-badge'),
      multiStationPanel: document.getElementById('multi-station-panel'),
      stationToggles: document.getElementById('station-toggles'),
      presetBtns: document.querySelectorAll('[data-preset]'),

      // Coverage KPI
      execTimeChip: document.getElementById('exec-time-chip'),
      kpiWithinCount: document.getElementById('kpi-within-count'),
      kpiWithinPct: document.getElementById('kpi-within-pct'),
      kpiOutsideCount: document.getElementById('kpi-outside-count'),
      kpiOutsidePct: document.getElementById('kpi-outside-pct'),
      coverageBarWithin: document.getElementById('coverage-bar-within'),

      // Table
      tableSummaryChip: document.getElementById('table-summary-chip'),
      summaryTableBody: document.getElementById('summary-table-body'),

      // Trace
      traceStepCounter: document.getElementById('trace-step-counter'),
      traceSlider: document.getElementById('trace-slider'),
      traceFirst: document.getElementById('trace-first'),
      tracePrev: document.getElementById('trace-prev'),
      tracePlay: document.getElementById('trace-play'),
      traceNext: document.getElementById('trace-next'),
      traceLast: document.getElementById('trace-last'),
      traceStepBanner: document.getElementById('trace-step-banner'),
      traceHeapView: document.getElementById('trace-heap-view'),
      traceRelaxList: document.getElementById('trace-relax-list'),
      traceStateBody: document.getElementById('trace-state-body'),

      // Legend
      btnToggleLegend: document.getElementById('btn-toggle-legend'),
      legendBody: document.getElementById('legend-body')
    };

    function formatIdNumber(num, decimals = 1) {
      if (!Number.isFinite(num)) return '∞';
      return num.toFixed(decimals).replace('.', ',');
    }

    // Initialize Map Controller
    const mapController = new KupangMapController('kupang-map', {
      onSelectNode: (nodeId) => {
        state.selectedTargetId = nodeId;
        el.targetSelect.value = nodeId;
        renderRouteDetail();
        renderSummaryTable();
        renderMap();
      }
    });
    mapController.init();

    // Populate Kelurahan Select Dropdown
    function populateTargetSelect() {
      el.targetSelect.innerHTML = '';
      const groups = new Map();
      for (const node of kelurahanNodes) {
        if (!groups.has(node.kecamatan)) {
          const g = document.createElement('optgroup');
          g.label = `Kecamatan ${node.kecamatan}`;
          groups.set(node.kecamatan, g);
        }
        const opt = document.createElement('option');
        opt.value = node.id;
        opt.textContent = `${node.shortName} (${node.id})`;
        groups.get(node.kecamatan).appendChild(opt);
      }
      [...groups.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .forEach(([, g]) => el.targetSelect.appendChild(g));
      el.targetSelect.value = state.selectedTargetId;
    }

    // Populate Station Checkboxes for Multi-Source Mode
    function renderStationToggles() {
      el.stationToggles.innerHTML = '';
      const activeSet = new Set(state.activeSources);

      for (const node of candidateNodes) {
        const isChecked = activeSet.has(node.id);
        const label = document.createElement('label');
        label.className = `station-check-item${isChecked ? ' is-active' : ''}`;

        const left = document.createElement('span');
        left.className = 'station-check-left';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = node.id;
        checkbox.checked = isChecked;

        checkbox.addEventListener('change', () => {
          const nextSources = new Set(state.activeSources);
          if (checkbox.checked) {
            nextSources.add(node.id);
          } else {
            if (nextSources.size <= 1) {
              checkbox.checked = true;
              return;
            }
            nextSources.delete(node.id);
          }
          state.activeSources = [...nextSources];
          recomputeAndRender(true);
        });

        const title = document.createElement('span');
        title.className = 'station-check-title';
        title.textContent =
          node.id === 'A'
            ? `${node.id} — ${node.shortName} (Utama)`
            : `${node.id} — ${node.candidateLabel || node.name}`;

        left.appendChild(checkbox);
        left.appendChild(title);

        const tag = document.createElement('span');
        tag.className = 'station-check-tag';
        tag.textContent = isChecked ? 'AKTIF' : 'NONAKTIF';

        label.appendChild(left);
        label.appendChild(tag);
        el.stationToggles.appendChild(label);
      }
    }

    function stopTracePlayback() {
      if (state.traceTimer) {
        clearInterval(state.traceTimer);
        state.traceTimer = null;
      }
      el.tracePlay.textContent = 'Putar Otomatis';
    }

    function recomputeAndRender(resetTrace = false) {
      state.dijkstraResult = runDijkstra(GRAPH_DATA, state.activeSources);
      state.summary = computeNetworkSummary(GRAPH_DATA, state.dijkstraResult, state.speedKmh);

      if (resetTrace) {
        stopTracePlayback();
        state.traceIndex = 0;
      }

      updateModeUI();
      renderRouteDetail();
      renderCoverageKPI();
      renderSummaryTable();
      renderTraceStep();
      renderMap();
    }

    function updateModeUI() {
      const isMulti = state.mode === 'multi';
      el.modeSingleBtn.classList.toggle('active', !isMulti);
      el.modeMultiBtn.classList.toggle('active', isMulti);
      el.multiStationPanel.classList.toggle('hidden', !isMulti);

      if (!isMulti) {
        el.modeIndicatorBadge.textContent = '1 Posko Faktual (A)';
      } else {
        el.modeIndicatorBadge.textContent = `${state.activeSources.length} Posko Aktif (${state.activeSources.join(', ')})`;
      }
      renderStationToggles();
    }

    function renderRouteDetail() {
      const route = reconstructPath(GRAPH_DATA, state.dijkstraResult, state.selectedTargetId);
      const coverage = classifyCoverage(route.totalDistance, COVERAGE_THRESHOLD_KM);
      const timing = estimateTravelTime(route.totalDistance, state.speedKmh);

      // Badge status
      el.routeStatusBadge.textContent = coverage.label;
      el.routeStatusBadge.className = `status-badge ${
        coverage.code === 'within' ? 'status-within' : 'status-outside'
      }`;

      // Endpoints
      el.detailSource.textContent = route.sourceNode
        ? `${route.sourceNode.id} — ${route.sourceNode.shortName}`
        : '—';
      el.detailTarget.textContent = route.targetNode
        ? `${route.targetNode.id} — ${route.targetNode.name}`
        : '—';

      // Distance & Time
      el.detailDistance.textContent = `${formatIdNumber(route.totalDistance, 1)} km`;
      el.detailThresholdNote.textContent =
        coverage.code === 'within'
          ? `Memenuhi batas ≤ 7,5 km`
          : `Melebihi radius (+${formatIdNumber(coverage.excessKm, 1)} km)`;

      el.detailTravelTime.textContent = `${formatIdNumber(timing.travelMinutes, 1)} mnt`;
      el.detailTotalResponse.textContent = `Total respons (${state.speedKmh} km/j): ${formatIdNumber(
        timing.totalResponseMinutes,
        1
      )} mnt (batas ${PERMENDAGRI_STANDARD.maxResponseMinutes} mnt)`;

      // Node sequence pills
      el.detailNodeSequence.innerHTML = '';
      route.path.forEach((nodeId, idx) => {
        const pill = document.createElement('span');
        let cls = 'seq-node';
        if (idx === 0) cls += ' seq-source';
        else if (idx === route.path.length - 1) {
          cls += coverage.code === 'within' ? ' seq-target-within' : ' seq-target-outside';
        }
        pill.className = cls;
        pill.textContent = `${nodeId} (${nodeMap.get(nodeId).shortName})`;
        el.detailNodeSequence.appendChild(pill);

        if (idx < route.path.length - 1) {
          const arrow = document.createElement('span');
          arrow.className = 'seq-arrow';
          arrow.innerHTML = '&rarr;';
          el.detailNodeSequence.appendChild(arrow);
        }
      });

      // Road corridors list
      el.detailCorridors.innerHTML = '';
      if (route.segments.length === 0) {
        const li = document.createElement('li');
        li.textContent = `Lokasi tujuan sama dengan posko aktif (${route.sourceStationId}, jarak 0,0 km).`;
        el.detailCorridors.appendChild(li);
      } else {
        for (const seg of route.segments) {
          const li = document.createElement('li');
          li.innerHTML = `<strong>${seg.from} &rarr; ${seg.to}:</strong> ${seg.corridor} <span class="corridor-weight">(${formatIdNumber(seg.weight, 1)} km)</span>`;
          el.detailCorridors.appendChild(li);
        }
      }
    }

    function renderCoverageKPI() {
      const s = state.summary;
      el.execTimeChip.textContent = `Dijkstra: ${s.executionTimeMs.toFixed(2).replace('.', ',')} ms`;
      el.kpiWithinCount.textContent = `${s.withinCount} / ${s.totalKelurahan}`;
      el.kpiWithinPct.textContent = `${formatIdNumber(s.withinPercent, 1)}%`;
      el.kpiOutsideCount.textContent = `${s.outsideCount} / ${s.totalKelurahan}`;
      el.kpiOutsidePct.textContent = `${formatIdNumber(s.outsidePercent, 1)}%`;
      el.coverageBarWithin.style.width = `${s.withinPercent}%`;
      el.tableSummaryChip.textContent = `${s.withinCount} Aman (${formatIdNumber(
        s.withinPercent,
        1
      )}%) • ${s.outsideCount} Di Luar`;
    }

    function renderSummaryTable() {
      el.summaryTableBody.innerHTML = '';
      for (const item of state.summary.rows) {
        const { node, route, coverage, timing } = item;
        const tr = document.createElement('tr');
        if (node.id === state.selectedTargetId) {
          tr.classList.add('row-selected');
        }

        const badgeHtml =
          coverage.code === 'within'
            ? `<span class="status-badge status-within">Dalam Cakupan</span>`
            : `<span class="status-badge status-outside">Di Luar (+${formatIdNumber(
                coverage.excessKm,
                1
              )} km)</span>`;

        tr.innerHTML = `
          <td class="mono-cell">${node.id}</td>
          <td><strong>${node.shortName}</strong><br/><small style="color:var(--text-muted);">Kec. ${node.kecamatan}</small></td>
          <td class="mono-cell">${route.sourceStationId || '—'}</td>
          <td class="mono-cell">${route.path.join(' → ')}</td>
          <td class="mono-cell">${formatIdNumber(route.totalDistance, 1)} km</td>
          <td class="mono-cell">${formatIdNumber(timing.travelMinutes, 1)} mnt</td>
          <td>${badgeHtml}</td>
          <td><button type="button" class="btn-table-route">Lihat Rute</button></td>
        `;

        const selectRow = () => {
          state.selectedTargetId = node.id;
          el.targetSelect.value = node.id;
          renderRouteDetail();
          renderSummaryTable();
          renderMap();
          mapController.fitToRoute(route);
          if (window.innerWidth < 1024) {
            document.getElementById('map-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        };

        tr.addEventListener('click', selectRow);
        el.summaryTableBody.appendChild(tr);
      }
    }

    function renderTraceStep() {
      const trace = state.dijkstraResult.trace;
      const maxIndex = Math.max(0, trace.length - 1);
      state.traceIndex = Math.max(0, Math.min(state.traceIndex, maxIndex));

      el.traceSlider.max = String(maxIndex);
      el.traceSlider.value = String(state.traceIndex);
      el.traceStepCounter.textContent = `Langkah ${state.traceIndex} / ${maxIndex}`;

      const step = trace[state.traceIndex];
      el.traceStepBanner.textContent = `[Langkah ${step.step}] ${step.description}`;

      // Min-Heap Priority Queue Pills
      el.traceHeapView.innerHTML = '';
      if (!step.queueSnapshot || step.queueSnapshot.length === 0) {
        const emptySpan = document.createElement('span');
        emptySpan.className = 'field-hint';
        emptySpan.textContent = 'Antrean prioritas (Min-Heap) kosong — seluruh simpul terjangkau telah diproses.';
        el.traceHeapView.appendChild(emptySpan);
      } else {
        step.queueSnapshot.forEach((item, idx) => {
          const chip = document.createElement('span');
          chip.className = `heap-pill${idx === 0 ? ' heap-min' : ''}`;
          chip.textContent = `(${item.id}, ${formatIdNumber(item.dist, 1)} km, pos:${item.sourceStation})`;
          el.traceHeapView.appendChild(chip);
        });
      }

      // Edge Relaxations
      el.traceRelaxList.innerHTML = '';
      if (!step.relaxations || step.relaxations.length === 0) {
        const emptyRelax = document.createElement('div');
        emptyRelax.className = 'relax-item relax-skipped';
        emptyRelax.textContent =
          step.action === 'init'
            ? 'Belum ada evaluasi sisi pada tahap inisialisasi.'
            : 'Tidak ada relaksasi sisi pada langkah ini.';
        el.traceRelaxList.appendChild(emptyRelax);
      } else {
        for (const rel of step.relaxations) {
          const div = document.createElement('div');
          div.className = `relax-item ${rel.updated ? 'relax-updated' : 'relax-skipped'}`;
          div.innerHTML =
            `<strong>Sisi ke ${rel.neighborId}</strong> (${rel.corridor}, ${formatIdNumber(rel.edgeWeight, 1)} km): ` +
            `${rel.reason}`;
          el.traceRelaxList.appendChild(div);
        }
      }

      // State Array Table (dist[], prev[], sourceStation[])
      const changedSet = new Set(step.changedNodes || []);
      const settledSet = new Set(step.settledSnapshot || []);
      el.traceStateBody.innerHTML = '';

      for (const node of GRAPH_DATA.nodes) {
        const dVal = step.distSnapshot[node.id];
        const pVal = step.prevSnapshot[node.id];
        const sVal = step.sourceSnapshot[node.id];
        const isChanged = changedSet.has(node.id);
        const isSettled = settledSet.has(node.id);
        const isExtracted = step.extractedNode === node.id;

        const tr = document.createElement('tr');
        if (isExtracted) {
          tr.classList.add('row-selected');
        }

        const statusLabel = isExtracted
          ? 'Diekstrak (Min)'
          : isSettled
            ? 'Final (Settled)'
            : Number.isFinite(dVal)
              ? 'Dalam Antrean'
              : 'Belum Dijangkau';

        tr.innerHTML = `
          <td class="mono-cell">${node.id}</td>
          <td>${node.shortName}</td>
          <td class="mono-cell ${isChanged ? 'cell-changed' : ''}">${Number.isFinite(dVal) ? `${formatIdNumber(dVal, 1)} km` : '∞'}</td>
          <td class="mono-cell ${isChanged ? 'cell-changed' : ''}">${pVal || '—'}</td>
          <td class="mono-cell ${isChanged ? 'cell-changed' : ''}">${sVal || '—'}</td>
          <td class="${isSettled ? 'cell-settled' : ''}">${statusLabel}</td>
        `;
        el.traceStateBody.appendChild(tr);
      }

      mapController.renderTrace(state.traceOverlay ? step : null, GRAPH_DATA);

      el.traceFirst.disabled = state.traceIndex === 0;
      el.tracePrev.disabled = state.traceIndex === 0;
      el.traceNext.disabled = state.traceIndex >= maxIndex;
      el.traceLast.disabled = state.traceIndex >= maxIndex;
    }

    function renderMap() {
      const activeRoute = reconstructPath(GRAPH_DATA, state.dijkstraResult, state.selectedTargetId);
      mapController.render({
        graphData: GRAPH_DATA,
        dijkstraResult: state.dijkstraResult,
        activeSources: state.activeSources,
        selectedTargetId: state.selectedTargetId,
        activeRoute,
        coverageThresholdKm: COVERAGE_THRESHOLD_KM,
        showNetwork: state.showNetwork,
        showWeights: state.showWeights,
        showRadius: state.showRadius
      });
    }

    function setDesktopView(viewName) {
      state.activeView = viewName;
      state.traceOverlay = viewName === 'trace';
      renderTraceStep();
      el.stageArea.setAttribute('data-active-view', viewName);
      el.viewTabs.forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.view === viewName);
      });
      mapController.invalidateSize();
      // peta menyusut saat trace dibuka: muat ulang agar seluruh graf terlihat
      if (viewName === 'trace') setTimeout(() => mapController.resetView(GRAPH_DATA.nodes), 120);
    }

    // Event Listeners
    el.targetSelect.addEventListener('change', (e) => {
      state.selectedTargetId = e.target.value;
      renderRouteDetail();
      renderSummaryTable();
      renderMap();
    });

    el.speedSelect.addEventListener('change', (e) => {
      state.speedKmh = Number(e.target.value) || 40;
      state.summary = computeNetworkSummary(GRAPH_DATA, state.dijkstraResult, state.speedKmh);
      renderRouteDetail();
      renderSummaryTable();
    });

    el.btnFitRoute.addEventListener('click', () => {
      const route = reconstructPath(GRAPH_DATA, state.dijkstraResult, state.selectedTargetId);
      if (window.innerWidth >= 1024 && state.activeView === 'trace') {
        setDesktopView('map');
      }
      mapController.fitToRoute(route);
      if (window.innerWidth < 1024) {
        document.getElementById('map-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    el.btnResetMap.addEventListener('click', () => {
      mapController.resetView(GRAPH_DATA.nodes);
    });

    el.btnToggleBasemap.addEventListener('click', () => {
      state.basemapVisible = !state.basemapVisible;
      mapController.setBasemapVisible(state.basemapVisible);
      el.btnToggleBasemap.textContent = state.basemapVisible ? 'Sembunyikan Peta' : 'Tampilkan Peta';
      el.btnToggleBasemap.setAttribute('aria-pressed', String(!state.basemapVisible));
    });

    el.toggleDots.addEventListener('change', (e) => {
      mapController.setDotsOnly(e.target.checked);
    });

    el.toggleNames.addEventListener('change', (e) => {
      mapController.setNamesVisible(e.target.checked);
    });

    el.btnTableFull.addEventListener('click', () => {
      state.tableFull = !state.tableFull;
      el.stageArea.setAttribute('data-table-full', String(state.tableFull));
      el.btnTableFull.textContent = state.tableFull ? 'Tampilkan Peta' : 'Tabel Layar Penuh';
      el.btnTableFull.setAttribute('aria-pressed', String(state.tableFull));
      mapController.invalidateSize();
    });

    el.traceLayoutBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.traceLayout = btn.dataset.traceLayout;
        el.stageArea.setAttribute('data-trace-layout', state.traceLayout);
        el.traceLayoutBtns.forEach((b) => b.classList.toggle('active', b === btn));
        mapController.invalidateSize();
        if (state.traceLayout !== 'table') setTimeout(() => mapController.resetView(GRAPH_DATA.nodes), 120);
      });
    });

    el.toggleNetwork.addEventListener('change', (e) => {
      state.showNetwork = e.target.checked;
      renderMap();
    });

    el.toggleWeights.addEventListener('change', (e) => {
      state.showWeights = e.target.checked;
      renderMap();
    });

    el.toggleRadius.addEventListener('change', (e) => {
      state.showRadius = e.target.checked;
      renderMap();
    });

    el.modeSingleBtn.addEventListener('click', () => {
      state.mode = 'single';
      state.activeSources = ['A'];
      recomputeAndRender(true);
    });

    el.modeMultiBtn.addEventListener('click', () => {
      state.mode = 'multi';
      if (state.activeSources.length === 1 && state.activeSources[0] === 'A') {
        state.activeSources = ['A', 'I'];
      }
      recomputeAndRender(true);
    });

    el.presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.preset;
        if (preset === 'alak') {
          state.activeSources = ['A', 'I'];
        } else if (preset === 'oesapa-alak') {
          state.activeSources = ['A', 'E', 'I'];
        } else {
          state.activeSources = ['A'];
        }
        recomputeAndRender(true);
      });
    });

    el.viewTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        setDesktopView(tab.dataset.view);
      });
    });

    el.closePanelBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setDesktopView(btn.dataset.closeView || 'map');
      });
    });

    el.btnOpenTable.addEventListener('click', () => {
      if (window.innerWidth >= 1024) {
        setDesktopView('table');
      } else {
        document.getElementById('table-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    el.btnOpenTrace.addEventListener('click', () => {
      if (window.innerWidth >= 1024) {
        setDesktopView('trace');
      } else {
        document.getElementById('trace-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    el.mobileQuickPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        el.mobileQuickPills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
      });
    });

    // Trace Controls
    el.traceFirst.addEventListener('click', () => {
      stopTracePlayback();
      state.traceOverlay = true;
      state.traceIndex = 0;
      renderTraceStep();
    });

    el.tracePrev.addEventListener('click', () => {
      stopTracePlayback();
      state.traceOverlay = true;
      state.traceIndex = Math.max(0, state.traceIndex - 1);
      renderTraceStep();
    });

    el.traceNext.addEventListener('click', () => {
      stopTracePlayback();
      state.traceOverlay = true;
      const maxIdx = state.dijkstraResult.trace.length - 1;
      state.traceIndex = Math.min(maxIdx, state.traceIndex + 1);
      renderTraceStep();
    });

    el.traceLast.addEventListener('click', () => {
      stopTracePlayback();
      state.traceOverlay = true;
      state.traceIndex = state.dijkstraResult.trace.length - 1;
      renderTraceStep();
    });

    el.traceSlider.addEventListener('input', (e) => {
      stopTracePlayback();
      state.traceOverlay = true;
      state.traceIndex = Number(e.target.value) || 0;
      renderTraceStep();
    });

    el.tracePlay.addEventListener('click', () => {
      if (state.traceTimer) {
        stopTracePlayback();
        return;
      }
      const maxIdx = state.dijkstraResult.trace.length - 1;
      if (state.traceIndex >= maxIdx) {
        state.traceIndex = 0;
        renderTraceStep();
      }
      state.traceOverlay = true;
      el.tracePlay.textContent = 'Jeda';
      state.traceTimer = setInterval(() => {
        if (state.traceIndex >= maxIdx) {
          stopTracePlayback();
          return;
        }
        state.traceIndex += 1;
        renderTraceStep();
      }, 800);
    });

    // Legend collapse toggle
    el.btnToggleLegend.addEventListener('click', () => {
      const hidden = el.legendBody.classList.toggle('hidden');
      el.btnToggleLegend.textContent = hidden ? '+' : '−';
    });

    window.addEventListener('resize', () => {
      mapController.invalidateSize();
    });

    // Initial Boot
    populateTargetSelect();
    el.graphChip.textContent = `G = (${GRAPH_DATA.nodes.length}V, ${GRAPH_DATA.edges.length}E)`;
    recomputeAndRender(true);
    mapController.resetView(GRAPH_DATA.nodes);
  });
})(window);
