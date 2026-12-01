/**
 * @fileoverview Beranda: menu awal, halaman info, dan isi penjelasan yang dihitung dari data nyata.
 */
(function (root) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { GRAPH_DATA, DijkstraEngine } = root.KupangFire || {};
    const home = document.getElementById('home-screen');
    if (!home) return;

    const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

    function showPage(name) {
      home.querySelectorAll('.home-page').forEach((p) => p.classList.toggle('is-active', p.dataset.page === name));
      home.scrollTop = 0;
      const first = home.querySelector('.home-page.is-active button');
      if (first) first.focus({ preventScroll: true });
    }

    function openHome() {
      home.hidden = false;
      document.body.classList.add('home-open');
      requestAnimationFrame(() => home.classList.remove('is-hidden'));
      showPage('menu');
    }

    function closeHome() {
      home.classList.add('is-hidden');
      document.body.classList.remove('home-open');
      setTimeout(() => { home.hidden = true; }, 300);
      root.dispatchEvent(new Event('resize')); // peta dimuat di balik overlay
    }

    home.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-go]');
      if (!btn) return;
      if (btn.dataset.go === 'start') closeHome();
      else showPage(btn.dataset.go);
    });
    document.getElementById('btn-home').addEventListener('click', openHome);
    document.body.classList.add('home-open');
    showPage('menu');

    if (!GRAPH_DATA || !DijkstraEngine) return;

    // 1. Rekap data (dihitung dari GRAPH_DATA)
    const kel = GRAPH_DATA.nodes.filter((n) => n.role === 'kelurahan');
    const perKec = {};
    kel.forEach((n) => { perKec[n.kecamatan] = (perKec[n.kecamatan] || 0) + 1; });
    const kecRows = Object.entries(perKec).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, c]) => `<tr><td>${k}</td><td>${c}</td></tr>`).join('');
    document.getElementById('guide-data').innerHTML =
      `<div class="guide-kpis">
         <div><strong>${GRAPH_DATA.nodes.length}</strong><span>simpul (1 pos + ${kel.length} kelurahan)</span></div>
         <div><strong>${Object.keys(perKec).length}</strong><span>kecamatan</span></div>
         <div><strong>${GRAPH_DATA.edges.length}</strong><span>ruas jalan (sisi berbobot km)</span></div>
         <div><strong>7,5 km</strong><span>radius layanan</span></div>
       </div>
       <table class="guide-table"><thead><tr><th>Kecamatan</th><th>Jumlah kelurahan</th></tr></thead><tbody>${kecRows}</tbody></table>
       <p>Sumber: daftar 51 kelurahan dari Wikipedia (kode Kemendagri 53.71); koordinat dari OpenStreetMap; 15 ruas awal dari Google Maps; ruas tambahan memakai jarak jalan OSRM (data OpenStreetMap). Graf tak berarah, bobot = jarak (km).</p>`;

    // 4. Contoh satu data: kelurahan multi-simpul terjauh yang masih memenuhi 15 menit (60 km/jam)
    const { runDijkstra, reconstructPath, classifyCoverage, estimateTravelTime } = DijkstraEngine;
    const res = runDijkstra(GRAPH_DATA, ['A']);
    const SPEED = 60;
    const cands = kel
      .map((n) => reconstructPath(GRAPH_DATA, res, n.id))
      .filter((r) => r.segments.length >= 2 && estimateTravelTime(r.totalDistance, SPEED).withinTotalResponse)
      .sort((a, b) => b.totalDistance - a.totalDistance);
    const route = cands[0];
    if (!route) return;
    const target = route.targetNode;
    const cov = classifyCoverage(route.totalDistance);
    const t = estimateTravelTime(route.totalDistance, SPEED);
    const names = new Map(GRAPH_DATA.nodes.map((n) => [n.id, n.shortName]));
    const steps = route.segments
      .map((s) => `${names.get(s.from)} &rarr; ${names.get(s.to)}: <strong>${fmt(s.weight)} km</strong> (${s.corridor})`)
      .join('<br/>');
    document.getElementById('guide-example').innerHTML =
      `<div class="guide-example">
         <p>Pos <strong>${names.get('A')}</strong> (A) ke kelurahan <strong>${target.shortName}</strong> (${target.id}), kecepatan ${SPEED} km/jam:</p>
         <p>${steps}</p>
         <p>Total = <strong>${fmt(route.totalDistance)} km</strong> &rarr; ${cov.code === 'within' ? 'dalam cakupan (&le; 7,5 km)' : 'di luar cakupan (&gt; 7,5 km)'}.</p>
         <p><strong>Waktu tempuh</strong><br/>
            Rumus: <code>t = (jarak / kecepatan) &times; 60</code> &nbsp;&rArr;&nbsp; <small>60 = 1 jam</small><br/>
            Substitusi: <code>t = (${fmt(route.totalDistance)} km / ${SPEED} km/jam) &times; 60 = ${fmt(t.travelMinutes)} menit</code></p>
         <p><strong>Total waktu respons</strong><br/>
            Rumus: <code>respons = persiapan + t + gelar peralatan</code><br/>
            Substitusi: <code>respons = 5 + ${fmt(t.travelMinutes)} + 5 = ${fmt(t.totalResponseMinutes)} menit</code><br/>
            <small>Persiapan 5 menit dan gelar peralatan 5 menit (Permendagri No. 114/2018).</small></p>
         <p>Batas 15 menit &rarr; <strong>${t.withinTotalResponse ? 'terpenuhi' : 'tidak terpenuhi'}</strong>.</p>
       </div>`;
  });
})(window);
