import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaMapMarkedAlt,
  FaTrain,
  FaLocationArrow,
  FaRoute,
  FaSubway,
  FaInfoCircle,
  FaExternalLinkAlt,
  FaProjectDiagram,
} from 'react-icons/fa';
import MetroLeafletMap from '../components/MetroLeafletMap';
import { metroLines, lineById, networkTotals, withAlpha } from '../utils/metroLines';

const MAP_W = 900;
const MAP_H = 780;
const PAD = 54;
const COS_LAT = Math.cos((23.78 * Math.PI) / 180);

function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function SchematicNetworkMap({ lines, activeLineId, selection, onSelect }) {
  const isAll = activeLineId === 'all';
  const visibleLines = isAll ? lines : lines.filter((line) => line.id === activeLineId);

  const { projected, pathById } = useMemo(() => {
    const raw = [];
    visibleLines.forEach((line) => {
      line.stations.forEach((station) => raw.push({ lat: station.lat, lng: station.lng }));
    });

    const xs = raw.map((p) => p.lng * COS_LAT);
    const ys = raw.map((p) => p.lat);
    let minX = Math.min(...xs);
    let maxX = Math.max(...xs);
    let minY = Math.min(...ys);
    let maxY = Math.max(...ys);

    const padX = Math.max((maxX - minX) * 0.08, 0.004);
    const padY = Math.max((maxY - minY) * 0.08, 0.004);
    minX -= padX;
    maxX += padX;
    minY -= padY;
    maxY += padY;

    const project = (station) => ({
      ...station,
      x: PAD + ((station.lng * COS_LAT - minX) / (maxX - minX)) * (MAP_W - PAD * 2),
      y: PAD + ((maxY - station.lat) / (maxY - minY)) * (MAP_H - PAD * 2),
    });

    const linesProjected = visibleLines.map((line) => {
      const stations = line.stations.map(project);
      return { ...line, projected: stations, path: smoothPath(stations) };
    });

    return {
      projected: linesProjected,
      pathById: Object.fromEntries(linesProjected.map((l) => [l.id, l.path])),
    };
  }, [visibleLines]);

  return (
    <div className="hide-scrollbar overflow-x-auto">
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="h-auto w-full min-w-[520px]"
        role="img"
        aria-label="Schematic map of Dhaka MRT lines"
      >
        <defs>
          <filter id="stationShadow" x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.22" />
          </filter>
        </defs>

        <rect x="0" y="0" width={MAP_W} height={MAP_H} rx="18" fill="#eef2ec" />

        <g stroke="#dbe6da" strokeWidth="1" opacity="0.8">
          {Array.from({ length: 12 }).map((_, index) => (
            <line key={`v-${index}`} x1={60 + index * 70} y1="24" x2={60 + index * 70} y2={MAP_H - 24} />
          ))}
          {Array.from({ length: 10 }).map((_, index) => (
            <line key={`h-${index}`} x1="24" y1={60 + index * 72} x2={MAP_W - 24} y2={60 + index * 72} />
          ))}
        </g>

        <path
          d={`M 20 ${MAP_H - 90} C 220 ${MAP_H - 130}, 420 ${MAP_H - 40}, 640 ${MAP_H - 110} S 820 ${MAP_H - 150}, ${MAP_W} ${MAP_H - 100}`}
          fill="none"
          stroke="#c9e2f1"
          strokeWidth="30"
          strokeLinecap="round"
          opacity="0.7"
        />

        {projected.map((line) => (
          <g key={line.id}>
            <path
              d={line.path}
              fill="none"
              stroke="#ffffff"
              strokeWidth={isAll ? 9 : 14}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={line.path}
              fill="none"
              stroke={line.color}
              strokeWidth={isAll ? 5 : 7}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={line.status === 'operational' ? undefined : '10 8'}
              opacity={isAll ? 0.9 : 1}
            />
          </g>
        ))}

        {projected.map((line) =>
          line.projected.map((station, index) => {
            const isEnd = index === 0 || index === line.projected.length - 1;
            const selected =
              selection && selection.lineId === line.id && selection.stationId === station.id;
            const radius = isAll ? (isEnd ? 6 : 4.5) : isEnd ? 8 : 6;

            return (
              <g
                key={`${line.id}:${station.id}`}
                onClick={() => onSelect(line.id, station.id)}
                style={{ cursor: 'pointer' }}
              >
                {selected && (
                  <circle cx={station.x} cy={station.y} r={radius + 8} fill={withAlpha(line.color, 0.18)}>
                    <animate attributeName="r" values={`${radius + 5};${radius + 11};${radius + 5}`} dur="2.4s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  cx={station.x}
                  cy={station.y}
                  r={selected ? radius + 2 : radius}
                  fill={line.color}
                  stroke="#ffffff"
                  strokeWidth={isAll ? 2 : 2.5}
                  filter={isAll ? undefined : 'url(#stationShadow)'}
                />
                {!isAll && (
                  <>
                    <text
                      x={index % 2 === 0 ? station.x + 12 : station.x - 12}
                      y={station.y + 4}
                      textAnchor={index % 2 === 0 ? 'start' : 'end'}
                      fontSize="11"
                      fontWeight={selected ? 800 : 600}
                      fill={selected ? line.color : '#475569'}
                      style={{ paintOrder: 'stroke', stroke: '#f4f7f2', strokeWidth: 3 }}
                    >
                      {station.name}
                    </text>
                  </>
                )}
              </g>
            );
          })
        )}

        {isAll &&
          projected.map((line) => {
            const middle = line.projected[Math.floor(line.projected.length / 2)];
            return (
              <text
                key={`label-${line.id}`}
                x={middle.x}
                y={middle.y - 12}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill={line.color}
                style={{ paintOrder: 'stroke', stroke: '#f4f7f2', strokeWidth: 4 }}
              >
                {line.short}
              </text>
            );
          })}

        <text x="26" y="34" fill="#94a3a0" fontSize="12" fontWeight="700" letterSpacing="2">
          DHAKA · MRT NETWORK
        </text>
      </svg>
    </div>
  );
}

export default function RouteMap() {
  const [view, setView] = useState('live');
  const [activeLineId, setActiveLineId] = useState('all');
  const [selection, setSelection] = useState(null);

  const activeLine = activeLineId === 'all' ? null : lineById(activeLineId);
  const selectedLine = selection ? lineById(selection.lineId) : null;
  const selectedStation = selectedLine
    ? selectedLine.stations.find((station) => station.id === selection.stationId) || null
    : null;
  const selectedIndex = selectedLine && selectedStation
    ? selectedLine.stations.findIndex((station) => station.id === selectedStation.id)
    : -1;
  const previousStation = selectedLine && selectedIndex > 0 ? selectedLine.stations[selectedIndex - 1] : null;
  const nextStation =
    selectedLine && selectedIndex >= 0 && selectedIndex < selectedLine.stations.length - 1
      ? selectedLine.stations[selectedIndex + 1]
      : null;

  const handleSelect = (lineId, stationId) => {
    setActiveLineId(lineId);
    setSelection({ lineId, stationId });
  };

  const chooseLine = (id) => {
    setActiveLineId(id);
    setSelection(null);
  };

  const shownLines = activeLineId === 'all' ? metroLines : [activeLine].filter(Boolean);
  const googleMapsUrl = selectedStation
    ? `https://www.google.com/maps/search/?api=1&query=${selectedStation.lat},${selectedStation.lng}`
    : null;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-green-50 via-white to-primary/5 py-10 sm:py-16">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute right-0 top-0 h-72 w-72 -translate-y-1/2 translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-72 w-72 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5">
            <FaMapMarkedAlt className="text-primary" />
            <span className="text-xs font-semibold text-primary sm:text-sm">Dhaka Metro Network</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
            All metro lines, <span className="text-primary">on the real map</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-gray-600 sm:text-base">
            You can see one line or the full network. MRT-6 is running now. Line 1, Line 5 North and
            Line 5 South are under construction.
          </p>
        </motion.div>

        
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => chooseLine('all')}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
              activeLineId === 'all'
                ? 'border-primary bg-white text-primary shadow-sm'
                : 'border-gray-200 bg-white/70 text-gray-600 hover:border-primary/40'
            }`}
          >
            <FaProjectDiagram className="text-primary" /> All lines
          </button>

          {metroLines.map((line) => {
            const active = activeLineId === line.id;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => chooseLine(line.id)}
                className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active ? 'bg-white shadow-sm' : 'bg-white/70 hover:bg-white'
                }`}
                style={{ borderColor: active ? line.color : '#e5e7eb', color: active ? line.color : '#4b5563' }}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: line.color }} />
                {line.short}
                <span
                  className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                  style={{ background: withAlpha(line.color, 0.14), color: line.color }}
                >
                  {line.status === 'operational' ? 'Live' : 'U/C'}
                </span>
              </button>
            );
          })}
        </div>

        
        <div className="mt-4 flex justify-center">
          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            {[
              { id: 'live', label: 'Live Map', icon: FaMapMarkedAlt },
              { id: 'schematic', label: 'Schematic', icon: FaRoute },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  view === tab.id ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon /> {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-3xl border border-white/60 bg-white/85 shadow-xl shadow-black/5 backdrop-blur-xl"
          >
            {view === 'live' ? (
              <div className="relative h-[480px] sm:h-[600px]">
                <MetroLeafletMap
                  lines={metroLines}
                  activeLineId={activeLineId}
                  selection={selection}
                  onSelect={handleSelect}
                  className="h-full w-full"
                />

                <div className="pointer-events-none absolute right-3 top-3 z-[900] flex flex-col items-end gap-1.5">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-gray-700 shadow-md">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: activeLine ? activeLine.color : '#2E7D32' }}
                    />
                    {activeLine ? activeLine.short : 'All lines'}
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                      style={{
                        background: withAlpha(activeLine ? activeLine.color : '#2E7D32', 0.14),
                        color: activeLine ? activeLine.color : '#2E7D32',
                      }}
                    >
                      {activeLine ? activeLine.statusLabel : `${networkTotals.lines} lines`}
                    </span>
                  </span>
                </div>

                
                <div className="pointer-events-none absolute bottom-3 left-3 z-[900] rounded-xl bg-white/95 px-3 py-2 shadow-md">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Lines</p>
                  <div className="mt-1 flex flex-col gap-1">
                    {shownLines.map((line) => (
                      <span key={line.id} className="flex items-center gap-1.5 text-[10px] font-medium text-gray-600">
                        <span className="h-2 w-2 rounded-full" style={{ background: line.color }} />
                        {line.short}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 sm:p-4">
                <SchematicNetworkMap
                  lines={metroLines}
                  activeLineId={activeLineId}
                  selection={selection}
                  onSelect={handleSelect}
                />
              </div>
            )}
          </motion.div>

          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex flex-col gap-4"
          >
            
            {selectedStation && selectedLine ? (
              <div
                className="rounded-3xl border border-white/20 p-5 text-white shadow-xl"
                style={{ background: `linear-gradient(135deg, ${selectedLine.color}, ${withAlpha(selectedLine.color, 0.78)})` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">
                      {selectedLine.short} · Station {selectedIndex + 1} of {selectedLine.stations.length}
                    </p>
                    <h2 className="mt-1 text-2xl font-bold leading-tight">{selectedStation.name}</h2>
                    {selectedStation.bn && <p className="text-sm text-white/80">{selectedStation.bn}</p>}
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
                    <FaSubway className="text-xl" />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-black/10 px-3 py-2">
                    <p className="text-white/70">Previous</p>
                    <p className="mt-0.5 font-semibold">{previousStation ? previousStation.name : '-'}</p>
                  </div>
                  <div className="rounded-xl bg-black/10 px-3 py-2">
                    <p className="text-white/70">Next</p>
                    <p className="mt-0.5 font-semibold">{nextStation ? nextStation.name : '-'}</p>
                  </div>
                </div>

                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/30"
                >
                  <FaLocationArrow /> Open in Google Maps
                </a>
              </div>
            ) : (
              <div className="rounded-3xl border border-white/60 bg-gradient-to-br from-primary via-[#388E3C] to-[#1B5E20] p-5 text-white shadow-xl shadow-primary/25">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
                      Network overview
                    </p>
                    <h2 className="mt-1 text-2xl font-bold leading-tight">
                      {activeLine ? activeLine.name : 'All Dhaka Metro lines'}
                    </h2>
                    <p className="text-sm text-white/80">
                      {activeLine
                        ? activeLine.terminals
                        : `${networkTotals.lines} lines · ${networkTotals.stations} stations`}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                    <FaTrain className="text-xl" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-xl bg-white/10 px-2 py-2 text-center">
                    <p className="text-white/60">Operational</p>
                    <p className="mt-0.5 font-semibold">{networkTotals.operational}</p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-2 py-2 text-center">
                    <p className="text-white/60">Building</p>
                    <p className="mt-0.5 font-semibold">{networkTotals.construction}</p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-2 py-2 text-center">
                    <p className="text-white/60">Stations</p>
                    <p className="mt-0.5 font-semibold">{networkTotals.stations}</p>
                  </div>
                </div>
              </div>
            )}

            
            <div className="rounded-2xl border border-white/60 bg-white/85 p-3 shadow-sm backdrop-blur-lg">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Metro lines
              </p>
              <div className="space-y-1">
                {metroLines.map((line) => {
                  const active = activeLineId === line.id;
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => chooseLine(line.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                        active ? 'bg-gray-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className="h-8 w-1.5 rounded-full" style={{ background: line.color }} />
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm font-semibold ${active ? 'text-gray-900' : 'text-gray-700'}`}>
                          {line.name}
                        </span>
                        <span className="block truncate text-[10px] text-gray-400">
                          {line.terminals} · {line.stations.length} stations
                        </span>
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                        style={{
                          background: line.status === 'operational' ? withAlpha(line.color, 0.14) : '#eef2f6',
                          color: line.status === 'operational' ? line.color : '#64748b',
                        }}
                      >
                        {line.status === 'operational' ? 'Live' : 'U/C'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            
            {activeLine ? (
              <div className="rounded-2xl border border-white/60 bg-white/85 p-3 shadow-sm backdrop-blur-lg">
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  All stations · {activeLine.short}
                </p>
                <div className="hide-scrollbar max-h-64 space-y-1 overflow-y-auto pr-1">
                  {activeLine.stations.map((station, index) => {
                    const active =
                      selection && selection.lineId === activeLine.id && selection.stationId === station.id;
                    return (
                      <button
                        key={station.id}
                        type="button"
                        onClick={() => handleSelect(activeLine.id, station.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                          active ? 'bg-gray-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                          style={{ background: activeLine.color }}
                        >
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-gray-800">{station.name}</span>
                          {station.bn && (
                            <span className="block truncate text-[10px] text-gray-400">{station.bn}</span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/60 bg-white/85 p-4 shadow-sm backdrop-blur-lg">
                <p className="text-xs leading-relaxed text-gray-500">
                  Choose a line above to see its stations, or tap a station on the map.
                </p>
              </div>
            )}
          </motion.div>
        </div>

        <p className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-center text-[11px] text-gray-400">
          <FaInfoCircle /> Map data from OpenStreetMap contributors. Line 1, Line 5 North and Line 5 South
          are under construction, so their routes may change.
          <a
            href="https://www.google.com/maps/search/?api=1&query=Dhaka+Metro+MRT"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            Open in Google Maps <FaExternalLinkAlt className="text-[9px]" />
          </a>
        </p>
      </div>
    </div>
  );
}
