import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaVideo,
  FaPenNib,
  FaUser,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaClock,
  FaExchangeAlt,
  FaMagic,
  FaTrain,
  FaImage,
  FaInfoCircle,
  FaPlay,
  FaPause,
  FaUndoAlt,
} from 'react-icons/fa';
import {
  stations,
  stationIndex,
  getJourneyPlan,
  toMinutes,
  formatClock,
  formatDuration,
  travelMinutesBetween,
} from '../utils/metroData';
import {
  drawCard,
  buildView,
  makeProjector,
  buildMapTexture,
  journeyDurationMs,
  CARD_WIDTH,
  CARD_HEIGHT,
  MAP_PANEL,
} from '../utils/journeyCanvas';
import { buildLiveMapCanvas } from '../utils/liveMapCanvas';

const MOODS = ['🚇', '😊', '🤩', '🌆', '🎧', '📸', '🌙'];
const PREVIEW_WIDTH = 560;
const PREVIEW_HEIGHT = Math.round((PREVIEW_WIDTH * CARD_HEIGHT) / CARD_WIDTH);

function dayKeyFromDate(dateString) {
  const day = new Date(`${dateString}T12:00:00`).getDay();
  if (day === 5) return 'friday';
  if (day === 6) return 'saturday';
  return 'weekday';
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function TravelDiary() {
  const [name, setName] = useState('Foysal Ahammed');
  const [fromId, setFromId] = useState('uttara-north');
  const [toId, setToId] = useState('motijheel');
  const [date, setDate] = useState(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
  );
  const [time, setTime] = useState('09:00');
  const [note, setNote] = useState('Rolling past the Buriganga at sunset. Dhaka looks new from up here.');
  const [mood, setMood] = useState('🚇');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [mapStyle, setMapStyle] = useState('story');
  const [liveMap, setLiveMap] = useState(null);
  const [liveLoading, setLiveLoading] = useState(false);

  const previewRef = useRef(null);
  const playStartRef = useRef(0);

  const fromIndex = stationIndex(fromId);
  const toIndex = stationIndex(toId);
  const from = stations[fromIndex];
  const to = stations[toIndex];

  const journeyStations = useMemo(() => {
    const start = Math.min(fromIndex, toIndex);
    const end = Math.max(fromIndex, toIndex);
    return stations.slice(start, end + 1);
  }, [fromIndex, toIndex]);

  const story = useMemo(() => {
    const dayKey = dayKeyFromDate(date);
    const fromMinutes = toMinutes(time);
    const plan = getJourneyPlan(dayKey, fromIndex, toIndex, fromMinutes);
    const rideMinutes = travelMinutesBetween(fromIndex, toIndex);

    const boardMinutes = plan && plan.available ? plan.boardTime : fromMinutes;
    const arriveMinutes = plan && plan.available ? plan.arriveTime : fromMinutes + rideMinutes;

    const dateObj = new Date(`${date}T12:00:00`);
    return {
      name: name.trim(),
      from: from ? from.name : '-',
      to: to ? to.name : '-',
      stops: journeyStations.length - 1,
      duration: formatDuration(rideMinutes),
      boardTime: formatClock(boardMinutes),
      arriveTime: formatClock(arriveMinutes),
      dateLabel: dateObj.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      note: note.trim(),
      mood,
      stations: journeyStations,
    };
  }, [name, from, to, fromIndex, toIndex, date, time, note, mood, journeyStations]);

  const panelAspect = MAP_PANEL.w / MAP_PANEL.h;

  const previewMap = useMemo(() => {
    const view = buildView(journeyStations, panelAspect);
    const texture = buildMapTexture(view, 1240, Math.round(1240 / panelAspect));
    const kmPerPx = ((view.maxY - view.minY) * 111) / MAP_PANEL.h;
    return { canvas: texture, project: makeProjector(view), kmPerPx };
  }, [journeyStations, panelAspect]);

  useEffect(() => {
    if (mapStyle !== 'live') {
      setLiveMap(null);
      return undefined;
    }

    let cancelled = false;
    setLiveLoading(true);
    setLiveMap(null);

    buildLiveMapCanvas(journeyStations, MAP_PANEL.w, MAP_PANEL.h)
      .then((result) => {
        if (!cancelled) setLiveMap(result);
      })
      .catch(() => {
        if (!cancelled) setLiveMap(null);
      })
      .finally(() => {
        if (!cancelled) setLiveLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mapStyle, journeyStations]);

  const activeMap = mapStyle === 'live' && liveMap ? liveMap : previewMap;

  const snapshot = useCallback(
    () => ({
      map: activeMap.canvas,
      project: activeMap.project,
      kmPerPx: activeMap.kmPerPx,
    }),
    [activeMap]
  );

  const duration = useMemo(() => journeyDurationMs(journeyStations.length), [journeyStations.length]);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;

    const loop = (now) => {
      if (!playStartRef.current) playStartRef.current = now;
      const elapsed = now - playStartRef.current;
      const raw = Math.min(1, elapsed / duration);
      setProgress(raw);
      drawCard(ctx, canvas.width, canvas.height, story, raw, snapshot());
      if (playing && raw < 1) {
        raf = requestAnimationFrame(loop);
      }
    };

    if (playing) {
      if (playStartRef.current) {
        playStartRef.current = performance.now() - progress * duration;
      }
      raf = requestAnimationFrame(loop);
    } else {
      drawCard(ctx, canvas.width, canvas.height, story, progress, snapshot());
    }

    return () => cancelAnimationFrame(raf);
  }, [playing, duration, story, snapshot]);

  useEffect(() => {
    playStartRef.current = 0;
    setProgress(0);
    setPlaying(true);
  }, [fromId, toId]);

  const currentStage = useMemo(() => {
    const scaled = Math.min(story.stations.length - 1, Math.max(0, progress * (story.stations.length - 1)));
    return Math.min(story.stations.length - 1, Math.round(scaled));
  }, [progress, story.stations.length]);

  const resolveMapAssets = async () => {
    if (mapStyle === 'live') {
      if (liveMap) return liveMap;
      return buildLiveMapCanvas(journeyStations, MAP_PANEL.w, MAP_PANEL.h);
    }
    const view = buildView(journeyStations, panelAspect);
    return {
      canvas: buildMapTexture(view, 1600, Math.round(1600 / panelAspect)),
      project: makeProjector(view),
      kmPerPx: ((view.maxY - view.minY) * 111) / MAP_PANEL.h,
    };
  };

  const downloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const ctx = canvas.getContext('2d');
    const mapAssets = await resolveMapAssets();
    drawCard(ctx, CARD_WIDTH, CARD_HEIGHT, story, 1, {
      map: mapAssets.canvas,
      project: mapAssets.project,
      kmPerPx: mapAssets.kmPerPx,
    });
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, `metro-travel-diary-${Date.now()}.png`);
    }, 'image/png');
  };

  const downloadVideo = () => {
    if (typeof MediaRecorder === 'undefined') {
      window.alert('Your browser does not support video capture. Please use the image download.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    canvas.style.position = 'fixed';
    canvas.style.left = '-10000px';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let stream;
    try {
      stream = canvas.captureStream(30);
    } catch (error) {
      canvas.remove();
      window.alert('Video capture is not available on this device. Please use the image download.');
      return;
    }

    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) =>
      MediaRecorder.isTypeSupported(type)
    );

    let recorder;
    try {
      recorder = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        videoBitsPerSecond: 9000000,
      });
    } catch (error) {
      stream.getTracks().forEach((track) => track.stop());
      canvas.remove();
      window.alert('Video recording is not supported here. Please use the image download.');
      return;
    }

    const chunks = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      triggerDownload(blob, `metro-travel-diary-${Date.now()}.webm`);
      stream.getTracks().forEach((track) => track.stop());
      canvas.remove();
      setRecording(false);
    };
    recorder.onerror = () => {
      stream.getTracks().forEach((track) => track.stop());
      canvas.remove();
      setRecording(false);
      window.alert('Something went wrong while rendering the video. Please use the image download.');
    };

    const videoAssets = snapshot();
    setRecording(true);
    recorder.start();

    const holdIn = 600;
    const holdOut = 900;
    const total = holdIn + duration + holdOut;
    const start = performance.now();

    const render = (now) => {
      const elapsed = now - start;
      let raw = 0;
      if (elapsed <= holdIn) raw = 0;
      else if (elapsed >= holdIn + duration) raw = 1;
      else raw = (elapsed - holdIn) / duration;

      drawCard(ctx, CARD_WIDTH, CARD_HEIGHT, story, raw, videoAssets);

      if (elapsed < total) {
        requestAnimationFrame(render);
      } else {
        if (recorder.state !== 'inactive') recorder.stop();
      }
    };
    requestAnimationFrame(render);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-green-50 via-white to-primary/5 py-12 sm:py-16">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute right-0 top-0 h-72 w-72 -translate-y-1/2 translate-x-1/2 rounded-full bg-primary/10 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute bottom-0 left-0 h-80 w-80 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary/10 blur-3xl sm:h-[32rem] sm:w-[32rem]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="mb-4 inline-flex items-center justify-center gap-2 rounded-full bg-primary/10 px-4 py-2">
            <FaPenNib className="text-primary" />
            <span className="text-sm font-semibold text-primary">Travel Diary</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl">
            Your full ride, <span className="text-primary">station by station</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-gray-600 sm:text-base">
            See your journey on a real map of Dhaka. Watch the train move from one station to the next,
            then download the card as an image or a short video and share it with your friends.
          </p>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="order-2 rounded-3xl border border-white/60 bg-white/85 p-5 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-6 lg:order-1"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 sm:text-lg">
              <FaMagic className="text-primary" /> Create your journey card
            </h2>

            
            <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50/70 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Map style</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { id: 'story', label: 'Drawn map' },
                  { id: 'live', label: 'Live map' },
                ].map((option) => {
                  const active = mapStyle === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setMapStyle(option.id)}
                      className={`rounded-xl border-2 px-3 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-primary/40'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[10px] text-gray-400">
                {mapStyle === 'live'
                  ? liveLoading
                    ? 'Loading map tiles...'
                    : 'Real map tiles in your image and video.'
                  : 'Drawn map of Dhaka. No internet needed.'}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <FaUser className="text-primary" /> Traveller name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={32}
                  placeholder="Your name"
                  className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-base"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FaMapMarkerAlt className="text-primary" /> From
                  </span>
                  <select
                    value={fromId}
                    onChange={(event) => setFromId(event.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {stations.map((station) => (
                      <option key={station.id} value={station.id} disabled={station.id === toId}>
                        {station.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setFromId(toId);
                    setToId(fromId);
                  }}
                  aria-label="Swap stations"
                  className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-200 bg-white text-primary transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <FaExchangeAlt className="rotate-90 sm:rotate-0" />
                </button>

                <label className="block">
                  <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FaMapMarkerAlt className="text-primary" /> To
                  </span>
                  <select
                    value={toId}
                    onChange={(event) => setToId(event.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {stations.map((station) => (
                      <option key={station.id} value={station.id} disabled={station.id === fromId}>
                        {station.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FaCalendarAlt className="text-primary" /> Date
                  </span>
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FaClock className="text-primary" /> Departure
                  </span>
                  <input
                    type="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value || '09:00')}
                    className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-gray-700">Mood</span>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setMood(emoji)}
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-xl transition-all ${
                        mood === emoji
                          ? 'border-primary bg-primary/10'
                          : 'border-gray-200 bg-white hover:border-primary/40'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <FaPenNib className="text-primary" /> Your note
                </span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  maxLength={120}
                  placeholder="Write something about this ride"
                  className="w-full resize-none rounded-xl border-2 border-gray-200 bg-white px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <span className="mt-1 block text-right text-[11px] text-gray-400">{note.length}/120</span>
              </label>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={downloadPng}
                disabled={mapStyle === 'live' && liveLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-xl disabled:cursor-wait disabled:opacity-60"
              >
                <FaImage /> {mapStyle === 'live' && liveLoading ? 'Preparing map…' : 'Download Image'}
              </button>
              <button
                type="button"
                onClick={downloadVideo}
                disabled={recording || (mapStyle === 'live' && liveLoading)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary bg-white px-4 py-3 text-sm font-semibold text-primary transition-all hover:bg-primary/5 disabled:cursor-wait disabled:opacity-60"
              >
                <FaVideo /> {recording ? 'Rendering…' : 'Download Video'}
              </button>
            </div>

            <p className="mt-3 flex items-start gap-2 text-[11px] text-gray-400">
              <FaInfoCircle className="mt-0.5 shrink-0" />
              Image size is 1080×1350. The video is saved as a short WebM clip. The live map uses
              map tiles from Esri and OpenStreetMap.
            </p>
          </motion.div>

          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="order-1 flex flex-col gap-4 lg:order-2"
          >
            <div className="rounded-3xl border border-white/60 bg-white/85 p-4 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <FaTrain className="text-primary" /> Journey preview
                </p>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                  {story.stops + 1} stages
                </span>
              </div>

              <div className="mx-auto max-w-[420px] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10">
                <canvas
                  ref={previewRef}
                  width={PREVIEW_WIDTH}
                  height={PREVIEW_HEIGHT}
                  className="block h-auto w-full"
                  aria-label="Animated travel diary preview"
                />
              </div>

              <div className="mx-auto mt-4 max-w-[420px]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((value) => !value)}
                    aria-label={playing ? 'Pause animation' : 'Play animation'}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary/90"
                  >
                    {playing ? <FaPause size={12} /> : <FaPlay size={12} className="translate-x-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playStartRef.current = 0;
                      setProgress(0);
                      setPlaying(true);
                    }}
                    aria-label="Replay animation"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-gray-200 bg-white text-primary transition-colors hover:border-primary/40"
                  >
                    <FaUndoAlt size={12} />
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={Math.round(progress * 1000)}
                    onChange={(event) => {
                      setPlaying(false);
                      setProgress(Number(event.target.value) / 1000);
                    }}
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-gray-200 accent-primary"
                    aria-label="Journey progress"
                  />
                </div>
                <p className="mt-2 text-center text-[11px] text-gray-400">
                  Currently near <span className="font-semibold text-primary">{journeyStations[currentStage]?.name}</span>
                </p>
              </div>
            </div>

            
            <div className="rounded-2xl border border-white/60 bg-white/85 p-3 shadow-sm backdrop-blur-lg sm:p-4">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Every stage of your ride
              </p>
              <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
                {journeyStations.map((station, index) => {
                  const active = index === currentStage;
                  const passed = index < currentStage;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        const nextProgress =
                          journeyStations.length > 1 ? index / (journeyStations.length - 1) : 0;
                        setProgress(nextProgress);
                      }}
                      className={`flex shrink-0 items-center gap-2 rounded-full border-2 px-3 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'border-primary bg-primary text-white'
                          : passed
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : 'border-gray-200 bg-white text-gray-500'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active ? 'bg-white' : passed ? 'bg-primary' : 'bg-gray-300'
                        }`}
                      />
                      {station.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
