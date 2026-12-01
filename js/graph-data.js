/**
 * @fileoverview Single Source of Truth untuk dataset graf jaringan jalan
 * Pemadam Kebakaran Kota Kupang (1 pos + 51 kelurahan; OSM + OSRM + Google Maps).
 * Sinkron dengan data/kupang_graph.json.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KupangFire = root.KupangFire || {};
    root.KupangFire.GRAPH_DATA = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const GRAPH_DATA = {
    "metadata": {
      "title": "Graf Jaringan Jalan Pemadam Kebakaran Kota Kupang",
      "source": "Data Riil Google Maps (Single Source of Truth)",
      "regulation": "Permendagri No. 114 Tahun 2018",
      "maxResponseMinutes": 15,
      "prepMinutes": 5,
      "travelWindowMinutes": 5,
      "deployMinutes": 5,
      "coverageRadiusKm": 7.5,
      "defaultSpeedKmh": 40,
      "nodeCount": 52,
      "edgeCount": 113
    },
    "nodes": [
      {
        "id": "A",
        "name": "Pos Damkar Pasir Panjang",
        "shortName": "Damkar Pasir Panjang",
        "address": "Jl. Mandiri II No. 10, Pasir Panjang, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "station",
        "status": "operational",
        "isCandidateStation": false,
        "coords": [
          -10.15126,
          123.60698
        ]
      },
      {
        "id": "B",
        "name": "Kel. Kelapa Lima",
        "shortName": "Kelapa Lima",
        "address": "Kantor Kelurahan Kelapa Lima, Kec. Kelapa Lima, Kota Kupang",
        "kecamatan": "Kelapa Lima",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.15089,
          123.61775
        ]
      },
      {
        "id": "C",
        "name": "Kel. Oebobo",
        "shortName": "Oebobo",
        "address": "Kantor Kelurahan Oebobo, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": true,
        "candidateLabel": "Pos Kandidat Kec. Oebobo",
        "coords": [
          -10.16826,
          123.60004
        ]
      },
      {
        "id": "D",
        "name": "Kel. Kuanino",
        "shortName": "Kuanino",
        "address": "Kantor Kelurahan Kuanino, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.16957,
          123.59067
        ]
      },
      {
        "id": "E",
        "name": "Kel. Oesapa",
        "shortName": "Oesapa",
        "address": "Kantor Kelurahan Oesapa, Kec. Kelapa Lima, Kota Kupang",
        "kecamatan": "Kelapa Lima",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": true,
        "candidateLabel": "Pos Kandidat Oesapa (Timur)",
        "coords": [
          -10.15211,
          123.64514
        ]
      },
      {
        "id": "F",
        "name": "Kel. Liliba",
        "shortName": "Liliba",
        "address": "Kantor Kelurahan Liliba, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": true,
        "candidateLabel": "Pos Kandidat Liliba (Tengah-Timur)",
        "coords": [
          -10.16972,
          123.64015
        ]
      },
      {
        "id": "G",
        "name": "Kel. Lasiana",
        "shortName": "Lasiana",
        "address": "Kantor Kelurahan Lasiana, Kec. Kelapa Lima, Kota Kupang",
        "kecamatan": "Kelapa Lima",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.14068,
          123.66221
        ]
      },
      {
        "id": "H",
        "name": "Kel. Naimata",
        "shortName": "Naimata",
        "address": "Kantor Kelurahan Naimata, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": true,
        "candidateLabel": "Pos Kandidat Maulafa / Naimata",
        "coords": [
          -10.18646,
          123.63875
        ]
      },
      {
        "id": "I",
        "name": "Kel. Alak",
        "shortName": "Alak",
        "address": "Kantor Kelurahan Alak, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": true,
        "candidateLabel": "Pos Kandidat Kec. Alak (Barat-Selatan)",
        "coords": [
          -10.18764,
          123.54221
        ]
      },
      {
        "id": "J",
        "name": "Kel. Manulai II",
        "shortName": "Manulai II",
        "address": "Kantor Kelurahan Manulai II, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.23169,
          123.54159
        ]
      },
      {
        "id": "K11",
        "name": "Kel. Pasir Panjang",
        "shortName": "Pasir Panjang",
        "address": "Kelurahan Pasir Panjang, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1513276,
          123.6062289
        ]
      },
      {
        "id": "K12",
        "name": "Kel. Air Mata",
        "shortName": "Air Mata",
        "address": "Kelurahan Air Mata, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1684374,
          123.5787979
        ]
      },
      {
        "id": "K13",
        "name": "Kel. Bonipoi",
        "shortName": "Bonipoi",
        "address": "Kelurahan Bonipoi, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1618595,
          123.5805984
        ]
      },
      {
        "id": "K14",
        "name": "Kel. Fatubesi",
        "shortName": "Fatubesi",
        "address": "Kelurahan Fatubesi, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1575467,
          123.5980939
        ]
      },
      {
        "id": "K15",
        "name": "Kel. Lai-lai Bisi Kopan",
        "shortName": "Lai-lai Bisi Kopan",
        "address": "Kelurahan Lai-lai Bisi Kopan, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1615777,
          123.5776754
        ]
      },
      {
        "id": "K16",
        "name": "Kel. Merdeka",
        "shortName": "Merdeka",
        "address": "Kelurahan Merdeka, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1619922,
          123.586156
        ]
      },
      {
        "id": "K17",
        "name": "Kel. Nefonaek",
        "shortName": "Nefonaek",
        "address": "Kelurahan Nefonaek, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1565712,
          123.6040818
        ]
      },
      {
        "id": "K18",
        "name": "Kel. Oeba",
        "shortName": "Oeba",
        "address": "Kelurahan Oeba, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1600432,
          123.593454
        ]
      },
      {
        "id": "K19",
        "name": "Kel. Solor",
        "shortName": "Solor",
        "address": "Kelurahan Solor, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1589578,
          123.5823453
        ]
      },
      {
        "id": "K20",
        "name": "Kel. Tode Kisar",
        "shortName": "Tode Kisar",
        "address": "Kelurahan Tode Kisar, Kec. Kota Lama, Kota Kupang",
        "kecamatan": "Kota Lama",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1584065,
          123.584976
        ]
      },
      {
        "id": "K21",
        "name": "Kel. Batuplat",
        "shortName": "Batuplat",
        "address": "Kelurahan Batuplat, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.2016168,
          123.5840981
        ]
      },
      {
        "id": "K22",
        "name": "Kel. Fatufeto",
        "shortName": "Fatufeto",
        "address": "Kelurahan Fatufeto, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1635687,
          123.574529
        ]
      },
      {
        "id": "K23",
        "name": "Kel. Mantasi",
        "shortName": "Mantasi",
        "address": "Kelurahan Mantasi, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1715824,
          123.5802952
        ]
      },
      {
        "id": "K24",
        "name": "Kel. Manutapen",
        "shortName": "Manutapen",
        "address": "Kelurahan Manutapen, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1774558,
          123.5797828
        ]
      },
      {
        "id": "K25",
        "name": "Kel. Naioni",
        "shortName": "Naioni",
        "address": "Kelurahan Naioni, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.2565226,
          123.5936415
        ]
      },
      {
        "id": "K26",
        "name": "Kel. Namosain",
        "shortName": "Namosain",
        "address": "Kelurahan Namosain, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1743789,
          123.5538119
        ]
      },
      {
        "id": "K27",
        "name": "Kel. Nunbaun Delha",
        "shortName": "Nunbaun Delha",
        "address": "Kelurahan Nunbaun Delha, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.178544,
          123.5709995
        ]
      },
      {
        "id": "K28",
        "name": "Kel. Nunbaun Sabu",
        "shortName": "Nunbaun Sabu",
        "address": "Kelurahan Nunbaun Sabu, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1831141,
          123.5640268
        ]
      },
      {
        "id": "K29",
        "name": "Kel. Nunhila",
        "shortName": "Nunhila",
        "address": "Kelurahan Nunhila, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1675137,
          123.5746052
        ]
      },
      {
        "id": "K30",
        "name": "Kel. Penkase Oeleta",
        "shortName": "Penkase Oeleta",
        "address": "Kelurahan Penkase Oeleta, Kec. Alak, Kota Kupang",
        "kecamatan": "Alak",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1910013,
          123.555569
        ]
      },
      {
        "id": "K31",
        "name": "Kel. Oesapa Barat",
        "shortName": "Oesapa Barat",
        "address": "Kelurahan Oesapa Barat, Kec. Kelapa Lima, Kota Kupang",
        "kecamatan": "Kelapa Lima",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1476322,
          123.6315888
        ]
      },
      {
        "id": "K32",
        "name": "Kel. Oesapa Selatan",
        "shortName": "Oesapa Selatan",
        "address": "Kelurahan Oesapa Selatan, Kec. Kelapa Lima, Kota Kupang",
        "kecamatan": "Kelapa Lima",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1611382,
          123.6435995
        ]
      },
      {
        "id": "K33",
        "name": "Kel. Airnona",
        "shortName": "Airnona",
        "address": "Kelurahan Airnona, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1780875,
          123.5865044
        ]
      },
      {
        "id": "K34",
        "name": "Kel. Bakunase",
        "shortName": "Bakunase",
        "address": "Kelurahan Bakunase, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1907511,
          123.5920583
        ]
      },
      {
        "id": "K35",
        "name": "Kel. Bakunase II",
        "shortName": "Bakunase II",
        "address": "Kelurahan Bakunase II, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1869836,
          123.5835282
        ]
      },
      {
        "id": "K36",
        "name": "Kel. Fontein",
        "shortName": "Fontein",
        "address": "Kelurahan Fontein, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1656373,
          123.5829306
        ]
      },
      {
        "id": "K37",
        "name": "Kel. Naikoten I",
        "shortName": "Naikoten I",
        "address": "Kelurahan Naikoten I, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.181641,
          123.5978272
        ]
      },
      {
        "id": "K38",
        "name": "Kel. Naikoten II",
        "shortName": "Naikoten II",
        "address": "Kelurahan Naikoten II, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1744495,
          123.5974387
        ]
      },
      {
        "id": "K39",
        "name": "Kel. Nunleu",
        "shortName": "Nunleu",
        "address": "Kelurahan Nunleu, Kec. Kota Raja, Kota Kupang",
        "kecamatan": "Kota Raja",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.17343581,
          123.58923598
        ]
      },
      {
        "id": "K40",
        "name": "Kel. Belo",
        "shortName": "Belo",
        "address": "Kelurahan Belo, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.2204205,
          123.6287717
        ]
      },
      {
        "id": "K41",
        "name": "Kel. Fatukoa",
        "shortName": "Fatukoa",
        "address": "Kelurahan Fatukoa, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.2428519,
          123.6152948
        ]
      },
      {
        "id": "K42",
        "name": "Kel. Kolhua",
        "shortName": "Kolhua",
        "address": "Kelurahan Kolhua, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.2072315,
          123.6428391
        ]
      },
      {
        "id": "K43",
        "name": "Kel. Maulafa",
        "shortName": "Maulafa",
        "address": "Kelurahan Maulafa, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.187991,
          123.6248135
        ]
      },
      {
        "id": "K44",
        "name": "Kel. Naikolan",
        "shortName": "Naikolan",
        "address": "Kelurahan Naikolan, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1899432,
          123.603281
        ]
      },
      {
        "id": "K45",
        "name": "Kel. Oepura",
        "shortName": "Oepura",
        "address": "Kelurahan Oepura, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1884309,
          123.607381
        ]
      },
      {
        "id": "K46",
        "name": "Kel. Penfui",
        "shortName": "Penfui",
        "address": "Kelurahan Penfui, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1699559,
          123.6582249
        ]
      },
      {
        "id": "K47",
        "name": "Kel. Sikumana",
        "shortName": "Sikumana",
        "address": "Kelurahan Sikumana, Kec. Maulafa, Kota Kupang",
        "kecamatan": "Maulafa",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.2027536,
          123.6065881
        ]
      },
      {
        "id": "K48",
        "name": "Kel. Fatululi",
        "shortName": "Fatululi",
        "address": "Kelurahan Fatululi, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1617963,
          123.6087228
        ]
      },
      {
        "id": "K49",
        "name": "Kel. Kayu Putih",
        "shortName": "Kayu Putih",
        "address": "Kelurahan Kayu Putih, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1658739,
          123.6183097
        ]
      },
      {
        "id": "K50",
        "name": "Kel. Oebufu",
        "shortName": "Oebufu",
        "address": "Kelurahan Oebufu, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1773086,
          123.62218
        ]
      },
      {
        "id": "K51",
        "name": "Kel. Oetete",
        "shortName": "Oetete",
        "address": "Kelurahan Oetete, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1647112,
          123.5886453
        ]
      },
      {
        "id": "K52",
        "name": "Kel. Tuak Daun Merah",
        "shortName": "Tuak Daun Merah",
        "address": "Kelurahan Tuak Daun Merah, Kec. Oebobo, Kota Kupang",
        "kecamatan": "Oebobo",
        "role": "kelurahan",
        "status": "target",
        "isCandidateStation": false,
        "coords": [
          -10.1580706,
          123.6285707
        ]
      }
    ],
    "edges": [
      {
        "id": "E01",
        "source": "A",
        "target": "B",
        "corridor": "Jl. RA Kartini",
        "weight": 1.7
      },
      {
        "id": "E02",
        "source": "A",
        "target": "C",
        "corridor": "Jl. Nasional Trans-Timor & Jl. Nangka",
        "weight": 3.6
      },
      {
        "id": "E03",
        "source": "A",
        "target": "D",
        "corridor": "Jl. Nasional Trans-Timor & Jl. Nangka",
        "weight": 3.9
      },
      {
        "id": "E04",
        "source": "B",
        "target": "C",
        "corridor": "Jl. RA Kartini",
        "weight": 4.3
      },
      {
        "id": "E05",
        "source": "B",
        "target": "E",
        "corridor": "Jl. Samratulangi & Jl. Trans-Timor",
        "weight": 3.8
      },
      {
        "id": "E06",
        "source": "C",
        "target": "D",
        "corridor": "Jl. Cak Doko & Jl. Pemuda",
        "weight": 1.1
      },
      {
        "id": "E07",
        "source": "C",
        "target": "F",
        "corridor": "Jl. W. J. Lalamentik & Jl. Taebenu",
        "weight": 5.5
      },
      {
        "id": "E08",
        "source": "C",
        "target": "H",
        "corridor": "Jl. W. J. Lalamentik & Jl. Taebenu",
        "weight": 7
      },
      {
        "id": "E09",
        "source": "D",
        "target": "I",
        "corridor": "Jl. Yos Sudarso",
        "weight": 10
      },
      {
        "id": "E10",
        "source": "E",
        "target": "F",
        "corridor": "Jl. Adi Sucipto",
        "weight": 5.6
      },
      {
        "id": "E11",
        "source": "E",
        "target": "G",
        "corridor": "Jl. Nasional Trans-Timor",
        "weight": 2.6
      },
      {
        "id": "E12",
        "source": "F",
        "target": "G",
        "corridor": "Jl. Farmasi",
        "weight": 7
      },
      {
        "id": "E13",
        "source": "F",
        "target": "H",
        "corridor": "Jl. Taebenu",
        "weight": 1.4
      },
      {
        "id": "E14",
        "source": "G",
        "target": "H",
        "corridor": "Jl. Lingkar Luar Kota Kupang",
        "weight": 6.9
      },
      {
        "id": "E15",
        "source": "I",
        "target": "J",
        "corridor": "Jl. Lingkar Luar Kota Kupang",
        "weight": 8.6
      },
      {
        "id": "E16",
        "source": "A",
        "target": "K11",
        "corridor": "Jalan Mandiri II",
        "weight": 0.1
      },
      {
        "id": "E17",
        "source": "A",
        "target": "K17",
        "corridor": "Jalan Mandiri II",
        "weight": 0.8
      },
      {
        "id": "E18",
        "source": "A",
        "target": "K48",
        "corridor": "Jalan Mandiri II & Jalan Frans-Seda",
        "weight": 2.2
      },
      {
        "id": "E19",
        "source": "B",
        "target": "K11",
        "corridor": "Jalan R.A. Kartini & Jalan Mandiri II",
        "weight": 2
      },
      {
        "id": "E20",
        "source": "B",
        "target": "K31",
        "corridor": "Jalan Timor Raya & Jalan R.A. Kartini",
        "weight": 2.5
      },
      {
        "id": "E21",
        "source": "B",
        "target": "K52",
        "corridor": "Jalan Frans-Seda & Jalan Sam Ratulangi I",
        "weight": 2.7
      },
      {
        "id": "E22",
        "source": "C",
        "target": "K18",
        "corridor": "Jalan Nangka & Jalan Cak Doko",
        "weight": 1.6
      },
      {
        "id": "E23",
        "source": "C",
        "target": "K38",
        "corridor": "Jalan Herewila & Jalan R. Suprapto",
        "weight": 1
      },
      {
        "id": "E24",
        "source": "D",
        "target": "K38",
        "corridor": "Jalan Jenderal Sudirman & Jalan Herewila",
        "weight": 1.5
      },
      {
        "id": "E25",
        "source": "D",
        "target": "K39",
        "corridor": "Jalan Pemuda & Jalan Jenderal Sudirman",
        "weight": 0.6
      },
      {
        "id": "E26",
        "source": "D",
        "target": "K51",
        "corridor": "Jalan Pemuda & Jalan Cak Doko",
        "weight": 0.9
      },
      {
        "id": "E27",
        "source": "E",
        "target": "K31",
        "corridor": "Jalan Timor Raya & Jalan Bunda Hati Kudus",
        "weight": 1.8
      },
      {
        "id": "E28",
        "source": "E",
        "target": "K32",
        "corridor": "Jalan Piet A. Tallo & Jalan Bumi I",
        "weight": 1.6
      },
      {
        "id": "E29",
        "source": "E",
        "target": "K46",
        "corridor": "Jalan Adi Sucipto & Jalan Piet A. Tallo",
        "weight": 3.5
      },
      {
        "id": "E30",
        "source": "E",
        "target": "K52",
        "corridor": "Jalan Piet A. Tallo & Jalan Frans Lebu Raya",
        "weight": 2.7
      },
      {
        "id": "E31",
        "source": "F",
        "target": "K32",
        "corridor": "Jalan Aja Dulu & Jalan Bumi I",
        "weight": 1.3
      },
      {
        "id": "E32",
        "source": "F",
        "target": "K46",
        "corridor": "Jalan Fatudela & Jalan Aja Dulu",
        "weight": 3.2
      },
      {
        "id": "E33",
        "source": "F",
        "target": "K52",
        "corridor": "Jalan Piet A. Tallo & Jalan Kiuleu",
        "weight": 3
      },
      {
        "id": "E34",
        "source": "G",
        "target": "K32",
        "corridor": "Jalan Timor Raya & Jalan Piet A. Tallo",
        "weight": 4.7
      },
      {
        "id": "E35",
        "source": "G",
        "target": "K46",
        "corridor": "Jalan Adi Sucipto & Jalan Timor Raya",
        "weight": 4.6
      },
      {
        "id": "E36",
        "source": "H",
        "target": "K42",
        "corridor": "Jalan lokal",
        "weight": 2.5
      },
      {
        "id": "E37",
        "source": "H",
        "target": "K43",
        "corridor": "Jalan Taebenu & Jalan HTI Maulafa",
        "weight": 5.8
      },
      {
        "id": "E38",
        "source": "H",
        "target": "K50",
        "corridor": "Jalan Taebenu & Taibenu",
        "weight": 4.5
      },
      {
        "id": "E39",
        "source": "I",
        "target": "K26",
        "corridor": "Jalan Daud Djaha",
        "weight": 2.6
      },
      {
        "id": "E40",
        "source": "I",
        "target": "K28",
        "corridor": "Jalan Perum Oeleta & Jalan Daud Djaha",
        "weight": 4.1
      },
      {
        "id": "E41",
        "source": "I",
        "target": "K30",
        "corridor": "Jalan Daud Djaha",
        "weight": 1.7
      },
      {
        "id": "E42",
        "source": "J",
        "target": "K21",
        "corridor": "Jalur 40 & Jalan Alfons Nisnoni",
        "weight": 8.8
      },
      {
        "id": "E43",
        "source": "J",
        "target": "K30",
        "corridor": "Jalur 40",
        "weight": 7.6
      },
      {
        "id": "E44",
        "source": "K11",
        "target": "K14",
        "corridor": "Jalan Timor Raya & Jalan Mandiri II",
        "weight": 1.6
      },
      {
        "id": "E45",
        "source": "K11",
        "target": "K17",
        "corridor": "Jalan Mandiri II",
        "weight": 0.7
      },
      {
        "id": "E46",
        "source": "K12",
        "target": "K23",
        "corridor": "Jalan Trikora & Jalan Angklung",
        "weight": 0.6
      },
      {
        "id": "E47",
        "source": "K12",
        "target": "K29",
        "corridor": "Jalan Angklung & Jalan Tifa",
        "weight": 1.1
      },
      {
        "id": "E48",
        "source": "K12",
        "target": "K36",
        "corridor": "Jalan Tifa & Jalan Soekarno",
        "weight": 2.5
      },
      {
        "id": "E49",
        "source": "K13",
        "target": "K15",
        "corridor": "Jalan Nuri & Jalan Siliwangi",
        "weight": 0.6
      },
      {
        "id": "E50",
        "source": "K13",
        "target": "K19",
        "corridor": "Jalan Gunung Sunan Jati & Jalan A. Yani",
        "weight": 1
      },
      {
        "id": "E51",
        "source": "K13",
        "target": "K20",
        "corridor": "Jalan Garuda & Jalan Siliwangi",
        "weight": 1.3
      },
      {
        "id": "E52",
        "source": "K13",
        "target": "K22",
        "corridor": "Jalan Soekarno & Jalan Pahlawan",
        "weight": 1.2
      },
      {
        "id": "E53",
        "source": "K13",
        "target": "K36",
        "corridor": "Jalan Oerip Sumoharjo & Jalan Kakatua",
        "weight": 0.7
      },
      {
        "id": "E54",
        "source": "K14",
        "target": "K17",
        "corridor": "Jalan Supul Raya",
        "weight": 1
      },
      {
        "id": "E55",
        "source": "K14",
        "target": "K18",
        "corridor": "Jalan Nangka",
        "weight": 1.4
      },
      {
        "id": "E56",
        "source": "K15",
        "target": "K19",
        "corridor": "Jalan Soekarno & Jalan Oerip Sumoharjo",
        "weight": 1.7
      },
      {
        "id": "E57",
        "source": "K15",
        "target": "K22",
        "corridor": "Jalan Soekarno & Jalan Pahlawan",
        "weight": 0.7
      },
      {
        "id": "E58",
        "source": "K15",
        "target": "K29",
        "corridor": "Jalan Pahlawan & Jalan Soekarno",
        "weight": 1.5
      },
      {
        "id": "E59",
        "source": "K16",
        "target": "K18",
        "corridor": "Jalan Ahmad Yani",
        "weight": 1.2
      },
      {
        "id": "E60",
        "source": "K16",
        "target": "K19",
        "corridor": "Jalan Gunung Sunan Jati & Jalan Gunung Mutis",
        "weight": 0.7
      },
      {
        "id": "E61",
        "source": "K16",
        "target": "K20",
        "corridor": "Jalan Ahmad Yani & Jalan Sumatera",
        "weight": 1.6
      },
      {
        "id": "E62",
        "source": "K16",
        "target": "K36",
        "corridor": "Jalan Oerip Sumoharjo & Jalan A. Yani",
        "weight": 1
      },
      {
        "id": "E63",
        "source": "K16",
        "target": "K51",
        "corridor": "Jalan Kelimutu & Jalan Cak Doko",
        "weight": 0.6
      },
      {
        "id": "E64",
        "source": "K17",
        "target": "K48",
        "corridor": "Jalan Frans-Seda",
        "weight": 1.4
      },
      {
        "id": "E65",
        "source": "K18",
        "target": "K51",
        "corridor": "Jalan Nangka & Jalan Cak Doko",
        "weight": 1
      },
      {
        "id": "E66",
        "source": "K19",
        "target": "K20",
        "corridor": "Jalan Garuda & Jalan Gunung Sunan Jati",
        "weight": 1.2
      },
      {
        "id": "E67",
        "source": "K21",
        "target": "K34",
        "corridor": "Jalan Alfons Nisnoni & Jalan Nusa Indah",
        "weight": 3.2
      },
      {
        "id": "E68",
        "source": "K21",
        "target": "K35",
        "corridor": "Jalan Alfons Nisnoni",
        "weight": 2.2
      },
      {
        "id": "E69",
        "source": "K21",
        "target": "K47",
        "corridor": "Jalan Oe'bonik I & Jalan H.R. Koroh",
        "weight": 3.7
      },
      {
        "id": "E70",
        "source": "K22",
        "target": "K29",
        "corridor": "Jalan Pahlawan & Jalan Tifa",
        "weight": 0.9
      },
      {
        "id": "E71",
        "source": "K23",
        "target": "K24",
        "corridor": "Jalan Trikora",
        "weight": 1
      },
      {
        "id": "E72",
        "source": "K23",
        "target": "K27",
        "corridor": "Jalan Trikora",
        "weight": 1.6
      },
      {
        "id": "E73",
        "source": "K23",
        "target": "K33",
        "corridor": "Jalan Kelapa & Jalan Trikora",
        "weight": 3.3
      },
      {
        "id": "E74",
        "source": "K23",
        "target": "K36",
        "corridor": "Jalan Trikora & Jalan Soekarno",
        "weight": 2.8
      },
      {
        "id": "E75",
        "source": "K24",
        "target": "K27",
        "corridor": "Jalan lokal",
        "weight": 1.4
      },
      {
        "id": "E76",
        "source": "K24",
        "target": "K33",
        "corridor": "Jalan Kelapa & Jalan Kancil",
        "weight": 2.5
      },
      {
        "id": "E77",
        "source": "K24",
        "target": "K35",
        "corridor": "Jalan Kelapa",
        "weight": 2.5
      },
      {
        "id": "E78",
        "source": "K25",
        "target": "K40",
        "corridor": "Jalan H.R. Koroh & Jalan Jalur 40",
        "weight": 8.7
      },
      {
        "id": "E79",
        "source": "K25",
        "target": "K41",
        "corridor": "Jalan Jalur 40 & Jalan Sikib",
        "weight": 4.8
      },
      {
        "id": "E80",
        "source": "K25",
        "target": "K47",
        "corridor": "Jalur 40 & Jalan H.R. Koroh",
        "weight": 9.6
      },
      {
        "id": "E81",
        "source": "K26",
        "target": "K27",
        "corridor": "Jalan Pahlawan & Jalan Kecapi",
        "weight": 3.6
      },
      {
        "id": "E82",
        "source": "K26",
        "target": "K28",
        "corridor": "Jalan Perum Oeleta & Jalan Umum",
        "weight": 2
      },
      {
        "id": "E83",
        "source": "K26",
        "target": "K30",
        "corridor": "Jalan Oeleta Raya",
        "weight": 2.5
      },
      {
        "id": "E84",
        "source": "K27",
        "target": "K28",
        "corridor": "Jalan Sangkar Mas & Jalan Pahlawan",
        "weight": 3.3
      },
      {
        "id": "E85",
        "source": "K28",
        "target": "K30",
        "corridor": "Jalan Perum Oeleta & Jalan M.B. Mail",
        "weight": 2.7
      },
      {
        "id": "E86",
        "source": "K31",
        "target": "K52",
        "corridor": "Jalan Mesakh Amalo & Jalan Timor Raya",
        "weight": 1.9
      },
      {
        "id": "E87",
        "source": "K32",
        "target": "K46",
        "corridor": "Jalan Fatudela & Penfui - Baumata",
        "weight": 2.5
      },
      {
        "id": "E88",
        "source": "K32",
        "target": "K52",
        "corridor": "Jalan Piet A. Tallo & Jalan Bumi I",
        "weight": 2
      },
      {
        "id": "E89",
        "source": "K33",
        "target": "K35",
        "corridor": "Jalan Alfons Nisnoni & Jalan Ketapang",
        "weight": 1.6
      },
      {
        "id": "E90",
        "source": "K33",
        "target": "K39",
        "corridor": "Jalan Herewila & Jalan Jenderal Sudirman",
        "weight": 2.2
      },
      {
        "id": "E91",
        "source": "K34",
        "target": "K35",
        "corridor": "Jalan Nusa Indah & Jalan Alfons Nisnoni",
        "weight": 1.8
      },
      {
        "id": "E92",
        "source": "K34",
        "target": "K37",
        "corridor": "Jalan Oe'bonik I & Jalan Asoka",
        "weight": 1.8
      },
      {
        "id": "E93",
        "source": "K34",
        "target": "K44",
        "corridor": "Jalan Mengkudu & Jalan Kian Kalaki",
        "weight": 2.5
      },
      {
        "id": "E94",
        "source": "K34",
        "target": "K47",
        "corridor": "Jalan Mengkudu & Jalan H.R. Koroh",
        "weight": 3.5
      },
      {
        "id": "E95",
        "source": "K36",
        "target": "K51",
        "corridor": "Jalan Cak Doko & Jalan Moh Hatta",
        "weight": 1
      },
      {
        "id": "E96",
        "source": "K37",
        "target": "K38",
        "corridor": "Jalan Herewila & Jalan Jenderal Soeharto",
        "weight": 1.1
      },
      {
        "id": "E97",
        "source": "K37",
        "target": "K44",
        "corridor": "Jalan Jenderal Soeharto & Jalan Lontar",
        "weight": 2
      },
      {
        "id": "E98",
        "source": "K37",
        "target": "K45",
        "corridor": "Jalan Jenderal Soeharto & Jalan Amabi",
        "weight": 1.7
      },
      {
        "id": "E99",
        "source": "K38",
        "target": "K39",
        "corridor": "Jalan Jenderal Sudirman & Jalan Herewila",
        "weight": 1.4
      },
      {
        "id": "E100",
        "source": "K40",
        "target": "K41",
        "corridor": "Jalan H.R. Koroh & Jalur 40",
        "weight": 7.5
      },
      {
        "id": "E101",
        "source": "K40",
        "target": "K42",
        "corridor": "Jalur 40 & Jalan H.R. Koroh",
        "weight": 7.7
      },
      {
        "id": "E102",
        "source": "K40",
        "target": "K47",
        "corridor": "Jalan H.R. Koroh",
        "weight": 3.2
      },
      {
        "id": "E103",
        "source": "K41",
        "target": "K47",
        "corridor": "Jalur 40 & Jalan H.R. Koroh",
        "weight": 6.2
      },
      {
        "id": "E104",
        "source": "K42",
        "target": "K43",
        "corridor": "Jalan HTI Maulafa & Jalan Fetor Funai",
        "weight": 3.9
      },
      {
        "id": "E105",
        "source": "K43",
        "target": "K45",
        "corridor": "Jalan Fetor Funai & Jalan S.D. Laning",
        "weight": 2.3
      },
      {
        "id": "E106",
        "source": "K43",
        "target": "K50",
        "corridor": "Jalan HTI Maulafa & Jalan Amabi",
        "weight": 1.5
      },
      {
        "id": "E107",
        "source": "K44",
        "target": "K45",
        "corridor": "Jalan Amabi & Jalan Jenderal Soeharto",
        "weight": 0.6
      },
      {
        "id": "E108",
        "source": "K44",
        "target": "K47",
        "corridor": "Jalan H.R. Koroh & Jalan Jenderal Soeharto",
        "weight": 2.2
      },
      {
        "id": "E109",
        "source": "K45",
        "target": "K47",
        "corridor": "Jalan H.R. Koroh & Jalan Amabi",
        "weight": 1.8
      },
      {
        "id": "E110",
        "source": "K45",
        "target": "K50",
        "corridor": "Jalan Amabi",
        "weight": 2.2
      },
      {
        "id": "E111",
        "source": "K48",
        "target": "K49",
        "corridor": "Jalan Thamrin & Jalan Frans-Seda",
        "weight": 1.5
      },
      {
        "id": "E112",
        "source": "K49",
        "target": "K50",
        "corridor": "Jalan Thamrin & Jalan W.J. Lalamentik",
        "weight": 2.2
      },
      {
        "id": "E113",
        "source": "K49",
        "target": "K52",
        "corridor": "Jalan Frans-Seda & Jalan Thamrin",
        "weight": 3.4
      }
    ]
  };

  return Object.freeze(GRAPH_DATA);
}));
