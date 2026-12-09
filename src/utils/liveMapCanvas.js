const TILE_SIZE = 256;
const EARTH_CIRCUMFERENCE_M = 40075016.686;
const MAX_TILES = 30;

const tileUrl = (z, x, y) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`;

const lonToWorld = (lng) => (lng + 180) / 360;
const latToWorld = (lat) => {
  const rad = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(Math.PI / 4 + rad / 2)) / Math.PI) / 2;
};

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function buildLiveMapCanvas(stations, width, height) {
  const lats = stations.map((station) => station.lat);
  const lngs = stations.map((station) => station.lng);

  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  let minLng = Math.min(...lngs);
  let maxLng = Math.max(...lngs);

  const latSpan = Math.max(maxLat - minLat, 0.006);
  const lngSpan = Math.max(maxLng - minLng, 0.006);
  minLat -= latSpan * 0.18;
  maxLat += latSpan * 0.18;
  minLng -= lngSpan * 0.18;
  maxLng += lngSpan * 0.18;

  const aspect = width / height;

  let viewBox = null;
  for (let z = 17; z >= 9; z -= 1) {
    const world = TILE_SIZE * 2 ** z;
    let x0 = lonToWorld(minLng) * world;
    let x1 = lonToWorld(maxLng) * world;
    let y0 = latToWorld(maxLat) * world;
    let y1 = latToWorld(minLat) * world;

    let bw = x1 - x0;
    let bh = y1 - y0;
    if (bw / bh < aspect) bw = bh * aspect;
    else bh = bw / aspect;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    x0 = cx - bw / 2;
    x1 = cx + bw / 2;
    y0 = cy - bh / 2;
    y1 = cy + bh / 2;

    const tiles =
      (Math.floor(x1 / TILE_SIZE) - Math.floor(x0 / TILE_SIZE) + 1) *
      (Math.floor(y1 / TILE_SIZE) - Math.floor(y0 / TILE_SIZE) + 1);

    viewBox = { zoom: z, x0, x1, y0, y1, bw, bh };

    if (tiles <= MAX_TILES) break;
  }

  const { zoom, x0, x1, y0, y1, bw } = viewBox;
  const world = TILE_SIZE * 2 ** zoom;
  const scale = width / bw;
  const offsetX = 0;
  const offsetY = 0;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e9e6dc';
  ctx.fillRect(0, 0, width, height);

  const startX = Math.floor(x0 / TILE_SIZE);
  const endX = Math.floor((x1 - 0.01) / TILE_SIZE);
  const startY = Math.floor(y0 / TILE_SIZE);
  const endY = Math.floor((y1 - 0.01) / TILE_SIZE);

  const jobs = [];
  for (let ty = startY; ty <= endY; ty += 1) {
    for (let tx = startX; tx <= endX; tx += 1) {
      jobs.push({ tx, ty, promise: loadImage(tileUrl(zoom, tx, ty)) });
    }
  }

  const loaded = await Promise.all(jobs.map(async (job) => ({ ...job, img: await job.promise })));

  loaded.forEach(({ img, tx, ty }) => {
    if (!img) return;
    const dx = (tx * TILE_SIZE - x0) * scale + offsetX;
    const dy = (ty * TILE_SIZE - y0) * scale + offsetY;
    ctx.drawImage(img, dx, dy, TILE_SIZE * scale + 1, TILE_SIZE * scale + 1);
  });

  ctx.fillStyle = 'rgba(46,125,50,0.06)';
  ctx.fillRect(0, 0, width, height);

  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, 'rgba(12,48,22,0.22)');
  shade.addColorStop(0.16, 'rgba(12,48,22,0)');
  shade.addColorStop(0.84, 'rgba(12,48,22,0)');
  shade.addColorStop(1, 'rgba(12,48,22,0.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  ctx.font = '600 11px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillText('© Esri · OpenStreetMap', width - 10, height - 9);
  ctx.textAlign = 'left';

  const project = (lat, lng) => ({
    u: (lonToWorld(lng) * world - x0) * scale / width,
    v: (latToWorld(lat) * world - y0) * scale / height,
  });

  const centerLat = (minLat + maxLat) / 2;
  const metersPerPixel =
    (EARTH_CIRCUMFERENCE_M / (TILE_SIZE * 2 ** zoom)) * Math.cos((centerLat * Math.PI) / 180);

  return { canvas, project, kmPerPx: metersPerPixel / 1000 / scale };
}
