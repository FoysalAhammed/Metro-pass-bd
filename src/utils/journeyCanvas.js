export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

export const MAP_PANEL = { x: 44, y: 330, w: 992, h: 720 };

const COS_LAT = Math.cos((23.78 * Math.PI) / 180);
const WARP_TOP = 0.78;
const WARP_K = 0.72;

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const toMapXY = (lat, lng) => ({ x: lng * COS_LAT, y: -lat });

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fitFont(ctx, text, maxWidth, size, weight = '800', min = 18) {
  let current = size;
  do {
    ctx.font = `${weight} ${current}px "DM Sans", system-ui, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    current -= 2;
  } while (current > min);
  return current;
}

function drawSpacedText(ctx, text, x, y, spacing) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
  return cursor;
}

function rectsOverlap(a, b, pad = 0) {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

const RIVER_BURIGANGA = [
  [23.7220, 90.3480],
  [23.7150, 90.3750],
  [23.7085, 90.3990],
  [23.7045, 90.4210],
  [23.7068, 90.4430],
  [23.7135, 90.4650],
];

const RIVER_TURAG = [
  [23.8760, 90.3410],
  [23.8480, 90.3320],
  [23.8150, 90.3285],
  [23.7840, 90.3305],
  [23.7520, 90.3350],
  [23.7240, 90.3445],
  [23.7060, 90.3560],
];

const CANALS = [
  [[23.7620, 90.3720], [23.7480, 90.3800], [23.7350, 90.3870], [23.7230, 90.3930]],
  [[23.7880, 90.3900], [23.7700, 90.3980], [23.7560, 90.4040]],
];

const ROADS = [
  [[23.8745, 90.3585], [23.8420, 90.3605], [23.8120, 90.3625], [23.7880, 90.3685], [23.7620, 90.3805], [23.7420, 90.3915], [23.7290, 90.3995]],
  [[23.8735, 90.3905], [23.8460, 90.3965], [23.8180, 90.4000], [23.7880, 90.4010], [23.7600, 90.3990]],
  [[23.7600, 90.3990], [23.7520, 90.3945], [23.7465, 90.3905]],
  [[23.7420, 90.3900], [23.7330, 90.3990], [23.7230, 90.4080], [23.7130, 90.4180]],
  [[23.8700, 90.4085], [23.8200, 90.4115], [23.7800, 90.4120], [23.7480, 90.4110], [23.7300, 90.4140]],
  [[23.7800, 90.4010], [23.7780, 90.4065], [23.7740, 90.4095]],
  [[23.7520, 90.3720], [23.7440, 90.3745], [23.7360, 90.3775], [23.7290, 90.3810]],
  [[23.8160, 90.3625], [23.8050, 90.3455], [23.7900, 90.3390]],
  [[23.7290, 90.4130], [23.7250, 90.4210], [23.7215, 90.4300], [23.7180, 90.4390]],
];

const MOTORWAYS = [
  [[23.7650, 90.3760], [23.7585, 90.3840], [23.7525, 90.3925]],
  [[23.7565, 90.4005], [23.7515, 90.4052], [23.7468, 90.4078], [23.7418, 90.4038]],
  [[23.8350, 90.3740], [23.8320, 90.3860], [23.8260, 90.3980]],
];

const PARKS = [
  { lat: 23.7385, lng: 90.3965, rx: 0.0042, ry: 0.0032, label: 'RAMNA' },
  { lat: 23.7290, lng: 90.3948, rx: 0.0046, ry: 0.0034, label: 'CURZON' },
  { lat: 23.7635, lng: 90.3872, rx: 0.0032, ry: 0.0024 },
  { lat: 23.7628, lng: 90.3772, rx: 0.0036, ry: 0.0028 },
  { lat: 23.8080, lng: 90.3470, rx: 0.0064, ry: 0.0048, label: 'MIRPUR' },
  { lat: 23.7520, lng: 90.4062, rx: 0.0024, ry: 0.0018 },
  { lat: 23.8340, lng: 90.3560, rx: 0.0036, ry: 0.0028 },
  { lat: 23.8720, lng: 90.3760, rx: 0.0044, ry: 0.0030, label: 'UTTARA' },
  { lat: 23.7420, lng: 90.3820, rx: 0.0022, ry: 0.0018 },
];

const LAKES = [
  { lat: 23.7480, lng: 90.3728, rx: 0.0026, ry: 0.0018 },
  { lat: 23.7448, lng: 90.3762, rx: 0.0019, ry: 0.0013 },
  { lat: 23.7508, lng: 90.3710, rx: 0.0017, ry: 0.0011 },
  { lat: 23.7412, lng: 90.3698, rx: 0.0015, ry: 0.0010 },
  { lat: 23.7815, lng: 90.4058, rx: 0.0022, ry: 0.0014 },
];

const AREA_LABELS = [
  { text: 'UTTARA', lat: 23.8745, lng: 90.3965 },
  { text: 'MIRPUR', lat: 23.8205, lng: 90.3510 },
  { text: 'AGARGAON', lat: 23.7808, lng: 90.3712 },
  { text: 'DHANMONDI', lat: 23.7438, lng: 90.3690 },
  { text: 'MOTIJHEEL', lat: 23.7252, lng: 90.4215 },
  { text: 'OLD DHAKA', lat: 23.7128, lng: 90.4090 },
];

const LANDMARKS = [
  { lat: 23.7622, lng: 90.3790, w: 0.0026, h: 0.0019, type: 'capitol' },
  { lat: 23.7285, lng: 90.4102, w: 0.0018, h: 0.0014, type: 'mosque' },
  { lat: 23.7318, lng: 90.4042, w: 0.0016, h: 0.0012, type: 'stadium' },
];

export function corridorRotation(stations) {
  if (!stations || stations.length < 2) return 0;
  const first = toMapXY(stations[0].lat, stations[0].lng);
  const last = toMapXY(stations[stations.length - 1].lat, stations[stations.length - 1].lng);
  const routeAngle = Math.atan2(last.y - first.y, last.x - first.x);
  const target = Math.atan2(MAP_PANEL.h * 0.82, MAP_PANEL.w);
  return target - routeAngle;
}

function rotatePoint(point, cos, sin) {
  return {
    x: point.x * cos - point.y * sin,
    y: point.x * sin + point.y * cos,
  };
}

export function buildView(stations, aspect, rotation = 0) {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const points = stations.map((station) => rotatePoint(toMapXY(station.lat, station.lng), cos, sin));

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);

  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);

  const minSpan = 0.012;
  if (maxX - minX < minSpan) {
    const center = (minX + maxX) / 2;
    minX = center - minSpan / 2;
    maxX = center + minSpan / 2;
  }
  if (maxY - minY < minSpan) {
    const center = (minY + maxY) / 2;
    minY = center - minSpan / 2;
    maxY = center + minSpan / 2;
  }

  let spanX = (maxX - minX) * 1.45;
  let spanY = (maxY - minY) * 1.45;
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  if (spanX / spanY < aspect) spanX = spanY * aspect;
  else spanY = spanX / aspect;

  return {
    minX: centerX - spanX / 2,
    maxX: centerX + spanX / 2,
    minY: centerY - spanY / 2,
    maxY: centerY + spanY / 2,
    rotation,
  };
}

export function makeProjector(view) {
  const cos = Math.cos(view.rotation || 0);
  const sin = Math.sin(view.rotation || 0);
  const spanX = view.maxX - view.minX;
  const spanY = view.maxY - view.minY;
  return (lat, lng) => {
    const rotated = rotatePoint(toMapXY(lat, lng), cos, sin);
    return {
      u: (rotated.x - view.minX) / spanX,
      v: (rotated.y - view.minY) / spanY,
    };
  };
}

export function planeToScreen(rect, u, v) {
  return {
    x: rect.x + u * rect.w,
    y: rect.y + v * rect.h,
    scale: 1,
  };
}

export function buildMapTexture(view, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const project = makeProjector(view);
  const toPx = (lat, lng) => {
    const { u, v } = project(lat, lng);
    return { x: u * width, y: v * height };
  };
  const metresX = width * 0.0009;

  ctx.fillStyle = '#E8EDE3';
  ctx.fillRect(0, 0, width, height);

  const random = mulberry32(20260409);
  const cell = Math.max(26, Math.round(width / 26));
  for (let y = -cell; y < height + cell; y += cell) {
    for (let x = -cell; x < width + cell; x += cell) {
      const jitterX = (random() - 0.5) * 10;
      const jitterY = (random() - 0.5) * 10;
      const w = cell - 9 + random() * 6;
      const h = cell - 9 + random() * 6;
      const shade = random();

      ctx.fillStyle = 'rgba(150,164,148,0.16)';
      roundRect(ctx, x + jitterX + 1.5, y + jitterY + 2, w, h, 3);
      ctx.fill();

      const palette =
        shade > 0.78 ? '#D6DDD1' : shade > 0.5 ? '#DFE5DA' : shade > 0.24 ? '#E3E9DE' : '#E7ECE1';
      ctx.fillStyle = palette;
      roundRect(ctx, x + jitterX, y + jitterY, w, h, 3);
      ctx.fill();
    }
  }

  ctx.strokeStyle = 'rgba(250,251,247,0.45)';
  const gridStep = Math.round(width / 11);
  ctx.lineWidth = Math.max(3, width * 0.0042);
  for (let x = gridStep / 2; x < width; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x, height + 10);
    ctx.stroke();
  }
  for (let y = gridStep / 2; y < height; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(-10, y);
    ctx.lineTo(width + 10, y);
    ctx.stroke();
  }

  const laneRandom = mulberry32(60607);
  ctx.strokeStyle = 'rgba(250,251,247,0.42)';
  ctx.lineWidth = Math.max(2.5, width * 0.0034);
  for (let i = 0; i < 18; i += 1) {
    const x = laneRandom() * width;
    const y0 = laneRandom() * height * 0.7;
    const y1 = y0 + 60 + laneRandom() * 190;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (laneRandom() - 0.5) * 40, y1);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i += 1) {
    const y = laneRandom() * height;
    const x0 = laneRandom() * width * 0.6;
    const x1 = x0 + 70 + laneRandom() * 210;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y + (laneRandom() - 0.5) * 40);
    ctx.stroke();
  }

  const strokeLine = (points, outer, inner, casing, fill) => {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const trace = () => {
      ctx.beginPath();
      points.forEach(([lat, lng], index) => {
        const point = toPx(lat, lng);
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
    };
    trace();
    ctx.strokeStyle = casing;
    ctx.lineWidth = outer;
    ctx.stroke();
    trace();
    ctx.strokeStyle = fill;
    ctx.lineWidth = inner;
    ctx.stroke();
  };

  const roadScale = width / 1180;
  ROADS.forEach((points) => strokeLine(points, 17 * roadScale, 11 * roadScale, '#D2D9CD', '#FFFFFF'));
  MOTORWAYS.forEach((points) =>
    strokeLine(points, 21 * roadScale, 13 * roadScale, '#D9CFAE', '#F6E7BC')
  );

  const drawRiver = (points, riverWidth, light, dark) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const trace = () => {
      ctx.beginPath();
      points.forEach(([lat, lng], index) => {
        const point = toPx(lat, lng);
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
    };
    trace();
    ctx.strokeStyle = '#8FB9D2';
    ctx.lineWidth = riverWidth + 9;
    ctx.stroke();
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    trace();
    ctx.strokeStyle = gradient;
    ctx.lineWidth = riverWidth;
    ctx.stroke();
  };

  drawRiver(RIVER_BURIGANGA, width * 0.062, '#BFDDED', '#A3CBE3');
  drawRiver(RIVER_TURAG, width * 0.032, '#C9E1EE', '#B1D2E6');
  CANALS.forEach((canal) => drawRiver(canal, width * 0.012, '#CFE4EF', '#BEDAE8'));

  const treeRandom = mulberry32(4242);
  PARKS.forEach((park) => {
    const center = toPx(park.lat, park.lng);
    const edgeX = toPx(park.lat, park.lng + park.rx);
    const edgeY = toPx(park.lat + park.ry, park.lng);
    const radiusX = Math.abs(edgeX.x - center.x);
    const radiusY = Math.abs(edgeY.y - center.y);

    ctx.beginPath();
    ctx.ellipse(center.x, center.y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#C6E0B2';
    ctx.fill();
    ctx.strokeStyle = '#A9CF93';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(122,170,102,0.55)';
    const trees = Math.max(8, Math.round((radiusX * radiusY) / 150));
    for (let i = 0; i < trees; i += 1) {
      const angle = treeRandom() * Math.PI * 2;
      const radius = Math.sqrt(treeRandom());
      const x = center.x + Math.cos(angle) * radiusX * radius;
      const y = center.y + Math.sin(angle) * radiusY * radius;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (park.label) {
      ctx.fillStyle = 'rgba(93,140,74,0.75)';
      ctx.font = '700 15px "DM Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      const labelWidth = park.label.length * 12;
      drawSpacedText(ctx, park.label, center.x - labelWidth / 2, center.y, 2);
    }
  });

  LAKES.forEach((lake) => {
    const center = toPx(lake.lat, lake.lng);
    const edgeX = toPx(lake.lat, lake.lng + lake.rx);
    const edgeY = toPx(lake.lat + lake.ry, lake.lng);
    ctx.beginPath();
    ctx.ellipse(
      center.x,
      center.y,
      Math.abs(edgeX.x - center.x),
      Math.abs(edgeY.y - center.y),
      0.2,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = '#B4D6EA';
    ctx.fill();
    ctx.strokeStyle = '#9DC4DB';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  LANDMARKS.forEach((landmark) => {
    const center = toPx(landmark.lat, landmark.lng);
    const edgeX = toPx(landmark.lat, landmark.lng + landmark.w);
    const edgeY = toPx(landmark.lat + landmark.h, landmark.lng);
    const w = Math.abs(edgeX.x - center.x) * 2;
    const h = Math.abs(edgeY.y - center.y) * 2;

    ctx.fillStyle = '#D8D3C4';
    ctx.strokeStyle = '#C3BCA9';
    ctx.lineWidth = 1.5;
    if (landmark.type === 'stadium') {
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      roundRect(ctx, center.x - w / 2, center.y - h / 2, w, h, 3);
      ctx.fill();
      ctx.stroke();
    }
  });

  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(122,138,120,0.85)';
  ctx.font = `700 ${Math.max(14, Math.round(metresX * 0.00004))}px "DM Sans", system-ui, sans-serif`;
  AREA_LABELS.forEach((label) => {
    const point = toPx(label.lat, label.lng);
    if (point.x < 40 || point.x > width - 40 || point.y < 30 || point.y > height - 20) return;
    ctx.save();
    ctx.translate(point.x, point.y);
    drawSpacedText(ctx, label.text, 0, 0, 3.5);
    ctx.restore();
  });

  const buriganga = toPx(23.7072, 90.4145);
  ctx.save();
  ctx.translate(buriganga.x, buriganga.y);
  ctx.rotate(0.08);
  ctx.fillStyle = 'rgba(85,140,171,0.95)';
  ctx.font = 'italic 700 16px "DM Sans", system-ui, sans-serif';
  drawSpacedText(ctx, 'BURIGANGA', 0, 0, 4);
  ctx.restore();

  const grain = mulberry32(97531);
  ctx.fillStyle = 'rgba(96,116,94,0.05)';
  for (let i = 0; i < 2400; i += 1) {
    ctx.fillRect(grain() * width, grain() * height, 2, 2);
  }

  return canvas;
}

export function buildWarpedMap(texture, rect) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(rect.w));
  canvas.height = Math.max(1, Math.round(rect.h));
  const ctx = canvas.getContext('2d');
  const slices = 280;

  for (let i = 0; i < slices; i += 1) {
    const v0 = i / slices;
    const v1 = (i + 1) / slices;
    const t0 = v0 / (1 + (1 - v0) * WARP_K);
    const t1 = v1 / (1 + (1 - v1) * WARP_K);
    const y0 = t0 * rect.h;
    const y1 = t1 * rect.h;
    const scale0 = WARP_TOP + (1 - WARP_TOP) * t0;
    const scale1 = WARP_TOP + (1 - WARP_TOP) * t1;
    const w0 = rect.w * scale0;
    const w1 = rect.w * scale1;

    ctx.drawImage(
      texture,
      0,
      v0 * texture.height,
      texture.width,
      Math.max(1, (v1 - v0) * texture.height),
      rect.w / 2 - w0 / 2,
      y0,
      w0,
      Math.max(0.6, y1 - y0) + 0.8
    );
  }

  const shade = ctx.createLinearGradient(0, 0, 0, rect.h);
  shade.addColorStop(0, 'rgba(14,52,24,0.22)');
  shade.addColorStop(0.3, 'rgba(14,52,24,0.03)');
  shade.addColorStop(0.82, 'rgba(14,52,24,0)');
  shade.addColorStop(1, 'rgba(14,52,24,0.18)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, rect.w, rect.h);

  return canvas;
}

function journeyState(points, progress) {
  const count = points.length;
  if (count < 2) {
    return { point: points[0] || { x: 0, y: 0 }, segment: 0, eased: 0, activeIndex: 0 };
  }
  const scaled = clamp01(progress) * (count - 1);
  const segment = Math.min(count - 2, Math.floor(scaled));
  const local = clamp01(scaled - segment);
  const eased = easeInOutCubic(local);
  const from = points[segment];
  const to = points[segment + 1];
  const point = { x: lerp(from.x, to.x, eased), y: lerp(from.y, to.y, eased) };

  return {
    point,
    segment,
    eased,
    activeIndex: segment + (eased > 0.6 ? 1 : 0),
    direction: Math.atan2(to.y - from.y, to.x - from.x),
  };
}

export function drawCard(ctx, width, height, data, progress, assets = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / CARD_WIDTH, height / CARD_HEIGHT);

  
  const background = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  background.addColorStop(0, '#0A2F15');
  background.addColorStop(0.42, '#12451D');
  background.addColorStop(1, '#1D5A26');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  let glow = ctx.createRadialGradient(940, 40, 20, 940, 40, 640);
  glow.addColorStop(0, 'rgba(102,187,106,0.4)');
  glow.addColorStop(1, 'rgba(102,187,106,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  glow = ctx.createRadialGradient(80, 1300, 20, 80, 1300, 560);
  glow.addColorStop(0, 'rgba(46,125,50,0.5)');
  glow.addColorStop(1, 'rgba(46,125,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= CARD_WIDTH; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CARD_HEIGHT);
    ctx.stroke();
  }

  const margin = 64;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  
  ctx.font = '600 21px "DM Sans", system-ui, sans-serif';
  const chipText = 'DHAKA METRO · MRT-6';
  const chipWidth = ctx.measureText(chipText).width + 56;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, margin, 58, chipWidth, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#E9F6EA';
  ctx.fillText(chipText, margin + 28, 84);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '500 21px "DM Sans", system-ui, sans-serif';
  ctx.fillText(data.dateLabel, CARD_WIDTH - margin, 84);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
  drawSpacedText(ctx, 'TRAVEL DIARY', margin, 160, 6);

  const nameSize = fitFont(ctx, data.name || 'A Metro Traveller', CARD_WIDTH - margin * 2, 56, '800', 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${nameSize}px "DM Sans", system-ui, sans-serif`;
  ctx.fillText(data.name || 'A Metro Traveller', margin, 216);

  const routeText = `${data.from}  →  ${data.to}`;
  const routeSize = fitFont(ctx, routeText, CARD_WIDTH - margin * 2, 30, '700', 18);
  ctx.fillStyle = 'rgba(214,240,217,0.92)';
  ctx.font = `700 ${routeSize}px "DM Sans", system-ui, sans-serif`;
  ctx.fillText(routeText, margin, 266);

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`MRT Line-6 · Dhaka, Bangladesh`, margin, 306);

  
  const panel = MAP_PANEL;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#0f3d1c';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 34);
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 34);
  ctx.clip();

  if (assets.map) {
    ctx.drawImage(assets.map, panel.x, panel.y, panel.w, panel.h);
  } else {
    const fallback = ctx.createLinearGradient(panel.x, panel.y, panel.x, panel.y + panel.h);
    fallback.addColorStop(0, '#9fb6a0');
    fallback.addColorStop(1, '#d7e3d2');
    ctx.fillStyle = fallback;
    ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  }

  const stations = data.stations || [];
  const projected = stations.map((station) => {
    const { u, v } = assets.project ? assets.project(station.lat, station.lng) : { u: 0.5, v: 0.5 };
    return { ...station, ...planeToScreen(panel, u, v), u, v };
  });

  const state = journeyState(projected, progress);
  const activeIndex = state.activeIndex;

  let routeDir = { x: 0, y: 1 };
  if (projected.length > 1) {
    const first = projected[0];
    const last = projected[projected.length - 1];
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const len = Math.hypot(dx, dy) || 1;
    routeDir = { x: dx / len, y: dy / len };
  }

  const buildPath = (endIndex, endPoint) => {
    ctx.beginPath();
    projected.slice(0, endIndex + 1).forEach((station, index) => {
      if (index === 0) ctx.moveTo(station.x, station.y);
      else ctx.lineTo(station.x, station.y);
    });
    if (endPoint) ctx.lineTo(endPoint.x, endPoint.y);
  };

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  buildPath(projected.length - 1, null);
  ctx.strokeStyle = 'rgba(12,48,22,0.32)';
  ctx.lineWidth = 20;
  ctx.stroke();

  buildPath(projected.length - 1, null);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 13;
  ctx.stroke();

  buildPath(projected.length - 1, null);
  ctx.strokeStyle = 'rgba(27,94,32,0.5)';
  ctx.lineWidth = 7;
  ctx.stroke();

  if (state.segment > 0 || state.eased > 0.001) {
    buildPath(state.segment, state.point);
    ctx.strokeStyle = '#2E7D32';
    ctx.lineWidth = 8;
    ctx.shadowColor = 'rgba(46,125,50,0.8)';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  
  projected.forEach((station, index) => {
    const isOrigin = index === 0;
    const isDestination = index === projected.length - 1;
    const passed = index < activeIndex;
    const current = index === activeIndex;
    const radius = isOrigin || isDestination ? 11 : 7.5;

    if (current) {
      const pulse = 24 + Math.sin(progress * Math.PI * 14) * 3;
      ctx.beginPath();
      ctx.arc(station.x, station.y, pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(46,125,50,0.2)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(station.x, station.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = passed || current ? '#1B5E20' : '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    if (isOrigin || isDestination) {
      ctx.beginPath();
      ctx.arc(station.x, station.y, radius - 4.5, 0, Math.PI * 2);
      ctx.fillStyle = passed || current ? '#7BD389' : '#2E7D32';
      ctx.fill();
    }
  });

  
  const currentStation = projected[Math.min(activeIndex, projected.length - 1)];
  const total = projected.length;

  let chipRects = [];
  if (currentStation) {
    ctx.font = '700 19px "DM Sans", system-ui, sans-serif';
    const statusText = `Now at ${currentStation.name}`;
    const statusW = ctx.measureText(statusText).width + 52;
    const chipX = panel.x + 20;
    const chipY = panel.y + 20;

    ctx.font = '700 17px "DM Sans", system-ui, sans-serif';
    const counterText = `${activeIndex + 1} / ${total}`;
    const counterW = ctx.measureText(counterText).width + 34;
    const counterX = panel.x + panel.w - counterW - 20;

    chipRects = [
      { x: chipX, y: chipY, w: statusW, h: 42 },
      { x: counterX, y: chipY, w: counterW, h: 42 },
    ];
  }

  const markerLength = 60;
  const markerWidth = 26;
  const trainAngle = projected.length > 1 ? state.direction ?? Math.atan2(routeDir.y, routeDir.x) : 0;
  const trainBox = projected.length > 1
    ? {
        x: state.point.x - markerLength / 2 - 10,
        y: state.point.y - markerLength / 2 - 10,
        w: markerLength + 20,
        h: markerLength + 20,
      }
    : null;

  const scaleRect = { x: panel.x + 26, y: panel.y + panel.h - 62, w: 150, h: 40 };
  const compassRect = { x: panel.x + panel.w - 78, y: panel.y + panel.h - 82, w: 56, h: 62 };

  const insetLeft = panel.x + 12;
  const insetRight = panel.x + panel.w - 12;
  const insetBottom = panel.y + panel.h - 12;

  const order = projected
    .map((station, index) => index)
    .sort((a, b) => projected[a].y - projected[b].y);

  const laneTop = panel.y + 82;
  const laneCursor = { left: laneTop, right: laneTop };
  const laneLabels = [];
  const occupied = [];

  order.forEach((index) => {
    const station = projected[index];
    const isOrigin = index === 0;
    const isDestination = index === total - 1;
    const isEndpoint = isOrigin || isDestination;

    const label = isOrigin
      ? `${station.name} · Start`
      : isDestination
      ? `${station.name} · End`
      : station.name;

    const fontSize = isEndpoint ? 20 : 18;
    ctx.font = `${isEndpoint ? '800' : '600'} ${fontSize}px "DM Sans", system-ui, sans-serif`;
    const textWidth = ctx.measureText(label).width;
    const pillW = textWidth + (isEndpoint ? 28 : 20);
    const pillH = isEndpoint ? 36 : 30;

    const roomRight = insetRight - (station.x + 20);
    const roomLeft = station.x - 20 - insetLeft;
    const preferred = index % 2 === 0 ? 'right' : 'left';
    let side = preferred;
    if (side === 'right' && roomRight < pillW && roomLeft > roomRight) side = 'left';
    if (side === 'left' && roomLeft < pillW && roomRight > roomLeft) side = 'right';

    const x = side === 'right' ? station.x + 20 : station.x - 20 - pillW;
    const altX = Math.max(insetLeft, Math.min(side === 'right' ? station.x - 20 - pillW : station.x + 20, insetRight - pillW));

    const blockers = [...occupied];
    if (trainBox) blockers.push(trainBox);
    const isFree = (rect) =>
      !blockers.some((other) => rectsOverlap(other, rect, 3)) &&
      rect.x >= insetLeft - 0.5 &&
      rect.y >= laneTop - 0.5 &&
      rect.x + rect.w <= insetRight + 0.5 &&
      rect.y + rect.h <= insetBottom + 0.5;

    const anchorY = station.y - pillH / 2;
    const step = pillH + 5;
    const candidatesY = [0];
    for (let i = 1; i <= 14; i += 1) {
      candidatesY.push(i * step, -i * step);
    }

    let placedRect = null;
    const trySide = (cx) => {
      for (const delta of candidatesY) {
        const cy = Math.max(laneTop, Math.min(anchorY + delta, insetBottom - pillH));
        const rect = { x: cx, y: cy, w: pillW, h: pillH };
        if (isFree(rect)) return rect;
      }
      return null;
    };

    placedRect = trySide(x) || trySide(altX);

    if (!placedRect) {
      const laneStart = Math.max(laneTop, laneCursor[side]);
      for (let probe = laneStart; probe <= insetBottom - pillH; probe += step) {
        const rect = { x, y: probe, w: pillW, h: pillH };
        if (isFree(rect)) {
          placedRect = rect;
          break;
        }
      }
    }

    if (!placedRect) {
      let best = { x, y: Math.max(laneTop, Math.min(anchorY, insetBottom - pillH)), w: pillW, h: pillH };
      let bestScore = Infinity;
      for (const cx of [x, altX]) {
        for (const delta of candidatesY) {
          const cy = Math.max(laneTop, Math.min(anchorY + delta, insetBottom - pillH));
          const rect = { x: cx, y: cy, w: pillW, h: pillH };
          const score = blockers.reduce((sum, other) => {
            const ox = Math.min(rect.x + rect.w, other.x + other.w) - Math.max(rect.x, other.x);
            const oy = Math.min(rect.y + rect.h, other.y + other.h) - Math.max(rect.y, other.y);
            return ox > 0 && oy > 0 ? sum + ox * oy : sum;
          }, 0);
          if (score < bestScore) {
            bestScore = score;
            best = rect;
          }
        }
      }
      placedRect = best;
    }

    occupied.push(placedRect);
    laneCursor[side] = Math.max(laneCursor[side], placedRect.y + placedRect.h);

    laneLabels.push({
      index,
      label,
      x: placedRect.x,
      y: placedRect.y,
      pillW,
      pillH,
      isEndpoint,
      passes: index < activeIndex,
      current: index === activeIndex,
      station,
      side,
    });
  });

  laneLabels.forEach((item) => {
    const { station, x, y, pillW, pillH } = item;

    const anchorX = Math.max(x, Math.min(station.x, x + pillW));
    const anchorY = Math.max(y, Math.min(station.y, y + pillH));
    const distance = Math.hypot(anchorX - station.x, anchorY - station.y);
    if (distance > 6) {
      ctx.beginPath();
      ctx.moveTo(station.x, station.y);
      ctx.lineTo(anchorX, anchorY);
      ctx.strokeStyle = item.current ? 'rgba(27,94,32,0.7)' : 'rgba(27,94,32,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.save();
    ctx.shadowColor = 'rgba(6,32,14,0.22)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = item.current || item.isEndpoint ? 'rgba(16,61,26,0.95)' : 'rgba(255,255,255,0.94)';
    roundRect(ctx, x, y, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = item.current || item.isEndpoint ? '#EAF8EC' : item.passes ? '#1B5E20' : '#4B5563';
    ctx.fillText(item.label, x + (item.isEndpoint ? 14 : 10), y + pillH / 2 + 1);
  });

  
  ctx.save();
  const barY = scaleRect.y + 26;
  const kmPerPx = assets.kmPerPx;
  let barKm = 2;
  if (kmPerPx && kmPerPx > 0) {
    const options = [0.25, 0.5, 1, 2, 5, 10, 20];
    barKm = options.find((km) => km / kmPerPx >= 50 && km / kmPerPx <= 150) || options[options.length - 1];
  }
  const barLen = kmPerPx ? Math.max(28, Math.min(170, barKm / kmPerPx)) : 96;
  ctx.strokeStyle = 'rgba(16,61,26,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(scaleRect.x, barY);
  ctx.lineTo(scaleRect.x + barLen, barY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(scaleRect.x, barY - 5);
  ctx.lineTo(scaleRect.x, barY + 5);
  ctx.moveTo(scaleRect.x + barLen, barY - 5);
  ctx.lineTo(scaleRect.x + barLen, barY + 5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(16,61,26,0.85)';
  ctx.font = '700 13px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`${barKm} km`, scaleRect.x + barLen + 12, barY + 1);
  ctx.fillStyle = 'rgba(16,61,26,0.55)';
  ctx.font = '600 11px "DM Sans", system-ui, sans-serif';
  ctx.fillText('MRT-6 · DHAKA', scaleRect.x, barY + 22);
  ctx.restore();

  ctx.save();
  ctx.translate(compassRect.x + compassRect.w / 2, compassRect.y + 30);
  ctx.fillStyle = 'rgba(16,61,26,0.82)';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(8, 8);
  ctx.lineTo(0, 2);
  ctx.lineTo(-8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.font = '800 13px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, 28);
  ctx.textAlign = 'left';
  ctx.restore();

  
  if (projected.length > 1) {
    const { x, y } = state.point;

    const halo = ctx.createRadialGradient(x, y, 6, x, y, 78);
    halo.addColorStop(0, 'rgba(123,211,137,0.45)');
    halo.addColorStop(1, 'rgba(123,211,137,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 78, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1B5E20';
    ctx.stroke();

    const pulse = 17 + Math.sin(progress * Math.PI * 18) * 3;
    ctx.beginPath();
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(123,211,137,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(trainAngle);

    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;

    const l = markerLength;
    const w = markerWidth;
    const bodyGradient = ctx.createLinearGradient(-l / 2, 0, l / 2, 0);
    bodyGradient.addColorStop(0, '#FFFFFF');
    bodyGradient.addColorStop(1, '#E7F1E4');
    ctx.fillStyle = bodyGradient;
    roundRect(ctx, -l / 2, -w / 2, l, w, 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1B5E20';
    roundRect(ctx, -l / 2, -w / 2, l, w, 8);
    ctx.stroke();

    ctx.fillStyle = '#8FB9C8';
    roundRect(ctx, -l / 2 + 7, -w / 2 + 2.5, l - 16, 2.5, 1.25);
    ctx.fill();
    roundRect(ctx, -l / 2 + 7, w / 2 - 5, l - 16, 2.5, 1.25);
    ctx.fill();

    ctx.strokeStyle = 'rgba(46,125,50,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-l / 2 + 6, 0);
    ctx.lineTo(l / 2 - 9, 0);
    ctx.stroke();

    ctx.fillStyle = '#2E7D32';
    roundRect(ctx, l / 2 - 8, -w / 2 + 2, 5, w - 4, 2.5);
    ctx.fill();
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.arc(l / 2 - 1.5, -w / 2 + 5, 1.6, 0, Math.PI * 2);
    ctx.arc(l / 2 - 1.5, w / 2 - 5, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  
  if (currentStation) {
    const [statusRect, counterRect] = chipRects;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(16,61,26,0.94)';
    roundRect(ctx, statusRect.x, statusRect.y, statusRect.w, statusRect.h, 21);
    ctx.fill();
    ctx.restore();

    const pulseAlpha = 0.55 + 0.45 * Math.sin(progress * Math.PI * 16);
    ctx.save();
    ctx.globalAlpha = pulseAlpha;
    ctx.fillStyle = '#7BD389';
    ctx.beginPath();
    ctx.arc(statusRect.x + 22, statusRect.y + 21, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = '700 19px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = '#EAF8EC';
    ctx.fillText(`Now at ${currentStation.name}`, statusRect.x + 36, statusRect.y + 22);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.24)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    roundRect(ctx, counterRect.x, counterRect.y, counterRect.w, counterRect.h, 21);
    ctx.fill();
    ctx.restore();

    ctx.font = '700 17px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = '#1B5E20';
    ctx.fillText(`${activeIndex + 1} / ${total}`, counterRect.x + 17, counterRect.y + 22);
  }

  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();

  
  const stats = [
    { label: 'DEPARTED', value: data.boardTime },
    { label: 'ARRIVED', value: data.arriveTime },
    { label: 'RIDE', value: data.duration },
  ];
  const statGap = 16;
  const statWidth = (CARD_WIDTH - margin * 2 - statGap * (stats.length - 1)) / stats.length;
  stats.forEach((stat, index) => {
    const x = margin + index * (statWidth + statGap);
    const y = 1068;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(ctx, x, y, statWidth, 92, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '700 16px "DM Sans", system-ui, sans-serif';
    drawSpacedText(ctx, stat.label, x + 24, y + 28, 3);

    const valueSize = fitFont(ctx, stat.value, statWidth - 48, 32, '800', 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${valueSize}px "DM Sans", system-ui, sans-serif`;
    ctx.fillText(stat.value, x + 24, y + 64);
  });

  
  if (data.note) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
    drawSpacedText(ctx, 'JOURNEY NOTE', margin, 1200, 4);

    ctx.fillStyle = 'rgba(236,248,238,0.94)';
    ctx.font = '500 27px "DM Sans", system-ui, sans-serif';
    ctx.textBaseline = 'alphabetic';
    const words = `“${data.note}”`.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > CARD_WIDTH - margin * 2 && line) {
        lines.push(line);
        if (lines.length === 2) break;
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line && lines.length < 2) lines.push(line);
    lines.forEach((content, index) => ctx.fillText(content, margin, 1246 + index * 36));
    ctx.textBaseline = 'middle';
  }

  
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(margin, 1306);
  ctx.lineTo(CARD_WIDTH - margin, 1306);
  ctx.stroke();

  ctx.font = '42px "DM Sans", system-ui, sans-serif';
  ctx.fillText(data.mood, margin, 1332);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 21px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`${data.stops} stops · ${data.duration} ride`, margin + 58, 1332);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '600 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Made with Metro Pass BD', CARD_WIDTH - margin, 1332);
  ctx.textAlign = 'left';

  ctx.restore();
}

export function journeyDurationMs(stationCount) {
  const segments = Math.max(1, stationCount - 1);
  return Math.min(11500, Math.max(2800, segments * 820));
}
