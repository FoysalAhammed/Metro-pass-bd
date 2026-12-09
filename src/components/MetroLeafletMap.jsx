import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { withAlpha } from '../utils/metroLines';

function stationIcon(color, selected, small) {
  return L.divIcon({
    className: `metro-station-marker${selected ? ' is-selected' : ''}${small ? ' is-small' : ''}`,
    html: `<span style="background:${color}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function trainIcon(color) {
  return L.divIcon({
    className: 'metro-live-marker',
    html: `<span class="metro-live-pulse" style="background:${withAlpha(color, 0.3)}"></span><span class="metro-live-dot" style="border-color:${color}">🚇</span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

export default function MetroLeafletMap({ lines, activeLineId, selection, onSelect, className = '' }) {
  const containerRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const isAll = activeLineId === 'all';
    const visibleLines = isAll ? lines : lines.filter((line) => line.id === activeLineId);
    if (visibleLines.length === 0) return undefined;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const allCoords = [];
    const trainMarkers = [];

    visibleLines.forEach((line) => {
      const coords = line.stations.map((station) => [station.lat, station.lng]);
      allCoords.push(...coords);

      L.polyline(coords, {
        color: '#FFFFFF',
        weight: isAll ? 9 : 13,
        opacity: 0.9,
        lineCap: 'round',
      }).addTo(map);
      L.polyline(coords, {
        color: line.color,
        weight: isAll ? 5 : 7,
        opacity: isAll ? 0.85 : 0.95,
        lineCap: 'round',
        dashArray: line.status === 'operational' ? null : '10 8',
      }).addTo(map);

      line.stations.forEach((station, index) => {
        const isEnd = index === 0 || index === line.stations.length - 1;
        const marker = L.marker([station.lat, station.lng], {
          icon: stationIcon(line.color, false, isAll && !isEnd),
          zIndexOffset: isEnd ? 50 : 0,
        }).addTo(map);

        if (isAll) {
          marker.bindTooltip(station.name, {
            direction: 'top',
            offset: [0, -10],
            className: 'metro-map-label',
          });
        } else {
          marker.bindTooltip(station.name, {
            permanent: true,
            direction: index % 2 === 0 ? 'right' : 'left',
            offset: index % 2 === 0 ? [12, 0] : [-12, 0],
            className: 'metro-map-label',
            opacity: 0.95,
          });
        }

        marker.bindPopup(
          `<div class="metro-popup">
            <p class="metro-popup-line" style="color:${line.color}">
              <span class="metro-popup-dot" style="background:${line.color}"></span>${line.short}
            </p>
            <p class="metro-popup-title">${station.name}</p>
            ${station.bn ? `<p class="metro-popup-sub">${station.bn}</p>` : ''}
            <a href="https://www.google.com/maps/search/?api=1&query=${station.lat},${station.lng}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
          </div>`
        );

        marker.on('click', () => {
          if (onSelect) onSelect(line.id, station.id);
        });

        markersRef.current[`${line.id}:${station.id}`] = {
          marker,
          lineId: line.id,
          stationId: station.id,
          color: line.color,
          small: isAll && !isEnd,
        };
      });

      const marker = L.marker(coords[0], {
        icon: trainIcon(line.color),
        zIndexOffset: 1400,
        interactive: false,
      }).addTo(map);

      marker.bindTooltip(
        `<span class="metro-train-tip" style="background:${line.color}">${line.short}</span>`,
        {
          permanent: true,
          direction: 'top',
          offset: [0, -16],
          className: 'metro-train-label',
          opacity: 1,
        }
      );

      trainMarkers.push({ marker, coords });
    });

    Object.values(markersRef.current).forEach((entry) => {
      const selected =
        selection && entry.lineId === selection.lineId && entry.stationId === selection.stationId;
      entry.marker.setIcon(stationIcon(entry.color, selected, entry.small));
      entry.marker.setZIndexOffset(selected ? 1200 : entry.small ? 0 : 100);
    });

    map.fitBounds(L.latLngBounds(allCoords), {
      paddingTopLeft: [40, 40],
      paddingBottomRight: [40, 40],
    });

    const prepared = trainMarkers.map(({ marker, coords }) => {
      const cumulative = [];
      let total = 0;
      for (let i = 1; i < coords.length; i += 1) {
        total += Math.hypot(coords[i][0] - coords[i - 1][0], coords[i][1] - coords[i - 1][1]);
        cumulative.push(total);
      }
      return { marker, coords, fractions: [0, ...cumulative.map((d) => d / total)] };
    });

    let raf = 0;
    const start = performance.now();
    const duration = 34000;

    const tick = (now) => {
      const loop = ((now - start) / duration) % 1;
      prepared.forEach(({ marker, coords, fractions }) => {
        let segment = 0;
        while (segment < fractions.length - 2 && loop > fractions[segment + 1]) segment += 1;
        const span = Math.max(1e-9, fractions[segment + 1] - fractions[segment]);
        const local = (loop - fractions[segment]) / span;
        const a = coords[segment];
        const b = coords[segment + 1] || coords[segment];
        marker.setLatLng([a[0] + (b[0] - a[0]) * local, a[1] + (b[1] - a[1]) * local]);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      map.remove();
      markersRef.current = {};
    };
  }, [lines, activeLineId, onSelect]);

  useEffect(() => {
    Object.values(markersRef.current).forEach((entry) => {
      const selected =
        selection && entry.lineId === selection.lineId && entry.stationId === selection.stationId;
      entry.marker.setIcon(stationIcon(entry.color, selected, entry.small));
      entry.marker.setZIndexOffset(selected ? 1200 : entry.small ? 0 : 100);
    });
  }, [selection]);

  return <div ref={containerRef} className={`h-full w-full ${className}`} aria-label="Dhaka MRT network live map" />;
}
