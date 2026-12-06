// Simplified equirectangular continent/island polygons [lon, lat] in degrees.
// Bundled inline so the monochrome Earth texture renders instantaneously offline.
const LANDMASSES: [number, number][][] = [
  // North & Central America
  [
    [-168, 65], [-162, 70], [-140, 70], [-125, 71], [-110, 70], [-95, 72],
    [-82, 70], [-78, 62], [-64, 60], [-56, 52], [-60, 46], [-67, 45],
    [-70, 42], [-75, 36], [-81, 31], [-80, 25], [-83, 29], [-90, 29],
    [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-88, 16], [-83, 15],
    [-84, 10], [-78, 8], [-82, 8], [-86, 11], [-92, 15], [-105, 19],
    [-110, 24], [-114, 31], [-117, 32], [-122, 37], [-124, 42], [-124, 48],
    [-130, 54], [-138, 59], [-150, 60], [-161, 56], [-166, 60],
  ],
  // Greenland
  [
    [-52, 60], [-44, 60], [-36, 65], [-22, 70], [-18, 77], [-28, 82],
    [-46, 82], [-64, 78], [-58, 70], [-52, 65],
  ],
  // Cuba / Caribbean
  [[-85, 22], [-79, 23], [-74, 20], [-78, 20], [-83, 21]],
  // South America
  [
    [-78, 9], [-72, 12], [-63, 10], [-52, 5], [-49, 0], [-40, -3],
    [-35, -6], [-38, -13], [-40, -21], [-46, -24], [-49, -28], [-53, -33],
    [-58, -38], [-64, -41], [-67, -46], [-68, -52], [-70, -55], [-74, -52],
    [-75, -45], [-72, -37], [-71, -30], [-70, -18], [-77, -12], [-81, -5],
    [-79, 2],
  ],
  // Europe (mainland + Scandinavia)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [6, 53], [8, 56],
    [11, 58], [6, 61], [10, 65], [16, 69], [26, 71], [31, 70], [42, 67],
    [40, 64], [30, 60], [22, 60], [18, 59], [14, 55], [20, 55], [24, 57],
    [28, 60], [32, 60], [45, 58], [55, 55], [48, 46], [38, 45], [33, 46],
    [29, 41], [26, 40], [23, 38], [21, 40], [18, 41], [16, 38], [13, 41],
    [10, 44], [5, 43], [0, 39], [-5, 36],
  ],
  // Great Britain & Ireland
  [[-5, 50], [-3, 55], [-5, 58], [-1, 58], [1, 53], [1, 51]],
  [[-10, 52], [-8, 55], [-6, 54], [-7, 52]],
  // Africa
  [
    [-6, 36], [10, 37], [12, 33], [20, 32], [32, 31], [35, 27], [40, 18],
    [43, 12], [51, 12], [49, 4], [41, -2], [40, -10], [35, -20], [33, -26],
    [28, -33], [19, -35], [15, -28], [12, -16], [12, -6], [9, 4], [2, 6],
    [-8, 5], [-14, 10], [-17, 15], [-16, 21], [-12, 28], [-8, 33],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [45, -16], [44, -21]],
  // Asia (Middle East, India, Russia, East & SE Asia)
  [
    [27, 41], [36, 41], [41, 42], [48, 46], [53, 52], [60, 62], [68, 70],
    [82, 73], [104, 77], [122, 73], [140, 72], [162, 69], [178, 66], [170, 60],
    [160, 56], [156, 51], [142, 54], [136, 45], [129, 40], [128, 35],
    [126, 38], [122, 40], [118, 39], [122, 32], [120, 26], [114, 22],
    [108, 21], [109, 13], [104, 10], [100, 13], [103, 2], [100, 5],
    [98, 12], [96, 16], [92, 21], [86, 20], [80, 13], [77, 8], [73, 16],
    [70, 22], [66, 25], [58, 25], [56, 23], [52, 24], [49, 29], [56, 26],
    [60, 22], [53, 16], [44, 13], [40, 19], [35, 29], [35, 36], [30, 36],
  ],
  // Japan
  [[130, 31], [134, 34], [139, 35], [142, 40], [145, 44], [141, 45], [138, 39], [132, 35]],
  // Sumatra & Java & Borneo
  [[95, 5], [100, 1], [105, -6], [103, -6], [98, 0]],
  [[106, -6], [114, -8], [114, -7], [106, -6]],
  [[109, 1], [115, 6], [118, 4], [117, -3], [111, -3]],
  // Philippines & Sulawesi & New Guinea
  [[120, 18], [123, 14], [126, 7], [122, 6], [120, 13]],
  [[131, -2], [141, -3], [150, -10], [145, -8], [136, -5]],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [136, -15], [141, -16],
    [142, -11], [146, -18], [153, -26], [151, -34], [146, -39], [138, -36],
    [131, -32], [122, -34], [115, -34], [113, -26],
  ],
  // New Zealand
  [[167, -46], [173, -41], [178, -38], [175, -35], [172, -41], [167, -45]],
  // Antarctica (subtle polar cap)
  [
    [-180, -72], [-120, -74], [-60, -68], [-55, -75], [0, -70],
    [60, -68], [120, -67], [170, -72], [180, -72], [180, -90], [-180, -90],
  ],
];

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

/**
 * Creates a monochrome dark-first equirectangular Earth canvas texture:
 * deep matte ocean (#050507), dark-zinc continents (#1e1e24), crisp coastlines (#2f2f37),
 * and faint latitude/longitude graticules.
 */
export function createEarthCanvasTexture(): HTMLCanvasElement {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Deep matte ocean
  ctx.fillStyle = "#050508";
  ctx.fillRect(0, 0, width, height);

  // Subtle lat/lon graticule grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
  ctx.lineWidth = 1;

  for (let lon = -150; lon <= 180; lon += 30) {
    const x = lonToX(lon, width);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let lat = -60; lat <= 60; lat += 30) {
    const y = latToY(lat, height);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Continents (#32323a–#3f3f46) with crisp thin coastline border
  ctx.fillStyle = "#36363f";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 1.6;
  ctx.lineJoin = "round";

  for (const poly of LANDMASSES) {
    if (poly.length < 3) continue;
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = lonToX(lon, width);
      const y = latToY(lat, height);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Subtle dot-matrix overlay on landmasses for technical texture
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
  const step = 12;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.globalCompositeOperation = "source-over";

  return canvas;
}

/**
 * Creates a minimalist dark placeholder canvas texture (16:10) for upcoming/building projects.
 */
export function createPlaceholderPatchCanvas(): HTMLCanvasElement {
  const width = 512;
  const height = 320;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, width, height);

  // Subtle top bar & skeleton lines
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(36, 40, 120, 12);
  ctx.fillRect(36, 120, 320, 22);
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fillRect(36, 158, 220, 12);

  // Bottom 3 skeleton blocks
  ctx.fillRect(36, 220, 132, 58);
  ctx.fillRect(190, 220, 132, 58);
  ctx.fillRect(344, 220, 132, 58);

  // Status dot
  ctx.fillStyle = "rgba(251, 191, 36, 0.75)";
  ctx.beginPath();
  ctx.arc(width - 44, 46, 7, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}
