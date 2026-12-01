// Generator sekali-jalan: node tools/build-data.js
// Koordinat: OpenStreetMap (place node / Kantor Lurah). Daftar 51 kelurahan: Wikipedia (Kemendagri 53.71).
// Bobot sisi baru: jarak jalan riil OSRM (OSM). 15 sisi asli Google Maps dipertahankan.
const fs = require('fs');
const path = require('path');
const old = require('../js/graph-data.js');

// [id, nama, kecamatan, lat, lon] — 9 simpul asli (B-J) memakai koordinat asli proyek.
const NEW = [
  ['Pasir Panjang','Kota Lama',-10.1513276,123.6062289],['Air Mata','Kota Lama',-10.1684374,123.5787979],
  ['Bonipoi','Kota Lama',-10.1618595,123.5805984],['Fatubesi','Kota Lama',-10.1575467,123.5980939],
  ['Lai-lai Bisi Kopan','Kota Lama',-10.1615777,123.5776754],['Merdeka','Kota Lama',-10.1619922,123.586156],
  ['Nefonaek','Kota Lama',-10.1565712,123.6040818],['Oeba','Kota Lama',-10.1600432,123.593454],
  ['Solor','Kota Lama',-10.1589578,123.5823453],['Tode Kisar','Kota Lama',-10.1584065,123.584976],
  ['Batuplat','Alak',-10.2016168,123.5840981],['Fatufeto','Alak',-10.1635687,123.574529],
  ['Mantasi','Alak',-10.1715824,123.5802952],['Manutapen','Alak',-10.1774558,123.5797828],
  ['Naioni','Alak',-10.2565226,123.5936415],['Namosain','Alak',-10.1743789,123.5538119],
  ['Nunbaun Delha','Alak',-10.178544,123.5709995],['Nunbaun Sabu','Alak',-10.1831141,123.5640268],
  ['Nunhila','Alak',-10.1675137,123.5746052],['Penkase Oeleta','Alak',-10.1910013,123.555569],
  ['Oesapa Barat','Kelapa Lima',-10.1476322,123.6315888],['Oesapa Selatan','Kelapa Lima',-10.1611382,123.6435995],
  ['Airnona','Kota Raja',-10.1780875,123.5865044],['Bakunase','Kota Raja',-10.1907511,123.5920583],
  ['Bakunase II','Kota Raja',-10.1869836,123.5835282],['Fontein','Kota Raja',-10.1656373,123.5829306],
  ['Naikoten I','Kota Raja',-10.181641,123.5978272],['Naikoten II','Kota Raja',-10.1744495,123.5974387],
  ['Nunleu','Kota Raja',-10.17343581,123.58923598],
  ['Belo','Maulafa',-10.2204205,123.6287717],['Fatukoa','Maulafa',-10.2428519,123.6152948],
  ['Kolhua','Maulafa',-10.2072315,123.6428391],['Maulafa','Maulafa',-10.187991,123.6248135],
  ['Naikolan','Maulafa',-10.1899432,123.603281],['Oepura','Maulafa',-10.1884309,123.607381],
  ['Penfui','Maulafa',-10.1699559,123.6582249],['Sikumana','Maulafa',-10.2027536,123.6065881],
  ['Fatululi','Oebobo',-10.1617963,123.6087228],['Kayu Putih','Oebobo',-10.1658739,123.6183097],
  ['Oebufu','Oebobo',-10.1773086,123.62218],['Oetete','Oebobo',-10.1647112,123.5886453],
  ['Tuak Daun Merah','Oebobo',-10.1580706,123.6285707]
];

const nodes = old.nodes.map((n) => ({ ...n }));
NEW.forEach(([name, kec, lat, lon], i) => {
  const id = 'K' + (11 + i);
  nodes.push({
    id, name: 'Kel. ' + name, shortName: name,
    address: `Kelurahan ${name}, Kec. ${kec}, Kota Kupang`,
    kecamatan: kec, role: 'kelurahan', status: 'target', isCandidateStation: false, coords: [lat, lon]
  });
});

const rad = (d) => (d * Math.PI) / 180;
const hav = (a, b) => {
  const dLa = rad(b[0] - a[0]), dLo = rad(b[1] - a[1]);
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLo / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const have = new Set(old.edges.map((e) => key(e.source, e.target)));
const want = new Set();

// k=3 tetangga terdekat (mutual union) + MST agar graf pasti terhubung
nodes.forEach((n) => {
  nodes.filter((m) => m.id !== n.id)
    .sort((p, q) => hav(n.coords, p.coords) - hav(n.coords, q.coords)).slice(0, 3)
    .forEach((m) => want.add(key(n.id, m.id)));
});
const comp = new Map(nodes.map((n) => [n.id, n.id]));
const find = (x) => (comp.get(x) === x ? x : (comp.set(x, find(comp.get(x))), comp.get(x)));
const all = [];
nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => all.push([hav(a.coords, b.coords), a.id, b.id])));
all.sort((x, y) => x[0] - y[0]);
const union = (a, b) => comp.set(find(a), find(b));
old.edges.forEach((e) => union(e.source, e.target));
for (const [, a, b] of all) if (find(a) !== find(b)) { union(a, b); want.add(key(a, b)); }
for (const k of have) want.delete(k);

const byId = new Map(nodes.map((n) => [n.id, n]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function osrm(a, b, tries = 4) {
  const u = `https://router.project-osrm.org/route/v1/driving/${a.coords[1]},${a.coords[0]};${b.coords[1]},${b.coords[0]}?overview=false&steps=true`;
  for (let t = 0; t < tries; t++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'kupang-damkar-student/1.0' } });
      const j = await r.json();
      if (j.code === 'Ok') return j.routes[0];
    } catch (e) { /* retry */ }
    await sleep(1500);
  }
  throw new Error('OSRM gagal ' + a.id + '-' + b.id);
}

(async () => {
  const edges = old.edges.map((e) => ({ ...e }));
  let n = edges.length;
  for (const k of [...want].sort()) {
    const [s, t] = k.split('|');
    const route = await osrm(byId.get(s), byId.get(t));
    const len = {};
    route.legs[0].steps.forEach((st) => { if (st.name) len[st.name] = (len[st.name] || 0) + st.distance; });
    const names = Object.entries(len).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]);
    edges.push({
      id: 'E' + String(++n).padStart(2, '0'), source: s, target: t,
      corridor: names.join(' & ') || 'Jalan lokal', weight: Math.max(0.1, Math.round(route.distance / 100) / 10)
    });
    process.stdout.write('.');
    await sleep(350);
  }
  const meta = { ...old.metadata, nodeCount: nodes.length, edgeCount: edges.length };
  const data = { metadata: meta, nodes, edges };
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'kupang_graph.json'), JSON.stringify(data, null, 2));
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'graph-data.js'), 'utf8');
  const start = src.indexOf('const GRAPH_DATA = {');
  const end = src.indexOf('return Object.freeze');
  fs.writeFileSync(path.join(__dirname, '..', 'js', 'graph-data.js'),
    src.slice(0, start) + 'const GRAPH_DATA = ' + JSON.stringify(data, null, 2).replace(/\n/g, '\n  ') + ';\n\n  ' + src.slice(end));
  console.log('\nnodes', nodes.length, 'edges', edges.length);
})();
