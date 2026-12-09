import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaCalendarAlt,
  FaClock,
  FaTrain,
  FaExchangeAlt,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaArrowRight,
  FaChevronDown,
  FaBolt,
} from 'react-icons/fa';
import {
  stations,
  schedule,
  dayOrder,
  directions,
  stationIndex,
  getDepartures,
  getServiceWindow,
  getHeadwayBands,
  getJourneyPlan,
  getNextTrainAtStation,
  getDhakaNow,
  formatClock,
  formatDuration,
} from '../utils/metroData';

function formatWait(minutes) {
  if (minutes === null || minutes === undefined) return '';
  if (minutes <= 0) return 'now';
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `in ${hours}h${mins ? ` ${mins}m` : ''}`;
}

function DayTabs({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {dayOrder.map((key) => {
        const day = schedule[key];
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`rounded-xl border-2 px-2 py-2.5 text-center text-xs font-semibold transition-all sm:text-sm ${
              active
                ? 'border-primary bg-primary text-white shadow-md shadow-primary/20'
                : 'border-gray-200 bg-white text-gray-600 hover:border-primary/40'
            }`}
          >
            {day.label}
          </button>
        );
      })}
    </div>
  );
}

function DirectionToggle({ value, onChange }) {
  return (
    <div className="inline-flex w-full rounded-xl bg-gray-100 p-1">
      {Object.values(directions).map((direction) => {
        const active = value === direction.id;
        return (
          <button
            key={direction.id}
            type="button"
            onClick={() => onChange(direction.id)}
            className={`flex-1 rounded-lg px-2 py-2 text-center text-[11px] font-semibold transition-all sm:text-xs ${
              active ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {direction.short} · {direction.label}
          </button>
        );
      })}
    </div>
  );
}

function StationSelect({ label, value, onChange, exclude, icon }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
        {icon}
        {label}
      </span>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full cursor-pointer appearance-none rounded-xl border-2 border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-gray-900 focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          {stations.map((station) => (
            <option key={station.id} value={station.id} disabled={station.id === exclude}>
              {station.name}
            </option>
          ))}
        </select>
        <FaChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
      </div>
    </label>
  );
}

function SmallStat({ label, value }) {
  return (
    <div className="rounded-xl bg-gray-50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-gray-900">{value}</p>
    </div>
  );
}

export default function Schedule() {
  const initialNow = getDhakaNow();
  const [now, setNow] = useState(initialNow);
  const [dayKey, setDayKey] = useState(initialNow.dayKey);
  const [direction, setDirection] = useState('toMotijheel');
  const [fromId, setFromId] = useState(stations[0].id);
  const [toId, setToId] = useState(stations[15].id);

  useEffect(() => {
    const timer = setInterval(() => setNow(getDhakaNow()), 20000);
    return () => clearInterval(timer);
  }, []);

  const fromIndex = stationIndex(fromId);
  const toIndex = stationIndex(toId);
  const from = stations[fromIndex] || stations[0];
  const to = stations[toIndex] || stations[1];

  const originIndex = direction === 'toMotijheel' ? 0 : stationIndex('motijheel');
  const origin = stations[originIndex];

  const serviceWindow = getServiceWindow(dayKey, direction);
  const nextTrain = getNextTrainAtStation(dayKey, direction, originIndex, now.minutes);
  const minutesAway = nextTrain ? nextTrain.arrival - now.minutes : null;

  const status = !serviceWindow
    ? 'No service'
    : now.minutes < serviceWindow.first
    ? 'First train of the day'
    : now.minutes > serviceWindow.last
    ? 'Service ended'
    : 'Running now';

  const bands = useMemo(() => getHeadwayBands(dayKey, direction), [dayKey, direction]);
  const fastest = bands.length ? Math.min(...bands.map((band) => band.headway)) : null;

  const departures = useMemo(() => getDepartures(dayKey, direction), [dayKey, direction]);
  const upcoming = useMemo(
    () =>
      departures
        .filter((time) => time >= now.minutes)
        .slice(0, 6),
    [departures, now.minutes]
  );

  const plan = fromIndex !== toIndex ? getJourneyPlan(dayKey, fromIndex, toIndex, now.minutes) : null;

  const todayLabel = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-green-50 via-white to-primary/5 py-10 sm:py-16">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute right-0 top-0 h-72 w-72 -translate-y-1/2 translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-72 w-72 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        
        <div className="text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5">
            <FaCalendarAlt className="text-primary" />
            <span className="text-xs font-semibold text-primary sm:text-sm">Metro Schedule</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
            Know exactly when your train leaves
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-gray-600 sm:text-base">
            Times for MRT Line-6 in Dhaka time. Select a day and direction to see the next train and
            the full timetable.
          </p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-gray-500 shadow-sm">
            <FaClock className="text-primary" /> {todayLabel}, {formatClock(now.minutes)} (Dhaka time)
          </p>
        </div>

        
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-7 rounded-3xl border border-white/60 bg-white/85 p-5 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Next train</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                  {status}
                </span>
              </div>
              <p className="mt-1 font-mono text-3xl font-bold leading-none text-gray-900 sm:text-4xl">
                {nextTrain ? formatClock(nextTrain.arrival) : '-'}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                {minutesAway !== null && minutesAway >= 0 ? (
                  <>
                    from <span className="font-semibold text-gray-800">{origin.name}</span>
                    <span className="ml-1 text-primary">· {formatWait(minutesAway)}</span>
                  </>
                ) : (
                  <>
                    Service ended today
                    {serviceWindow ? ` · first train tomorrow at ${formatClock(serviceWindow.first)}` : ''}
                  </>
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <SmallStat label="First" value={serviceWindow ? formatClock(serviceWindow.first) : '-'} />
              <SmallStat label="Last" value={serviceWindow ? formatClock(serviceWindow.last) : '-'} />
              <SmallStat label="Most frequent" value={fastest ? `every ${fastest} min` : '-'} />
              <SmallStat label="Day" value={schedule[dayKey].label} />
            </div>
          </div>
        </motion.div>

        
        <div className="mt-4 grid gap-3 rounded-3xl border border-white/60 bg-white/80 p-4 shadow-sm backdrop-blur-xl sm:grid-cols-2 sm:p-5">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Choose day</p>
            <DayTabs value={dayKey} onChange={setDayKey} />
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Direction</p>
            <DirectionToggle value={direction} onChange={setDirection} />
          </div>
        </div>

        
        <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:items-start">
          
          <div className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
            <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
              <FaBolt className="text-primary" /> Plan your trip
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
              <StationSelect
                label="From"
                value={fromId}
                onChange={setFromId}
                exclude={toId}
                icon={<FaMapMarkerAlt className="text-primary" />}
              />
              <button
                type="button"
                onClick={() => {
                  setFromId(toId);
                  setToId(fromId);
                }}
                aria-label="Swap stations"
                className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 border-gray-200 bg-white text-primary transition-colors hover:border-primary/40"
              >
                <FaExchangeAlt className="rotate-90 text-xs sm:rotate-0" />
              </button>
              <StationSelect
                label="To"
                value={toId}
                onChange={setToId}
                exclude={fromId}
                icon={<FaMapMarkerAlt className="text-primary" />}
              />
            </div>

            <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
              {!plan ? (
                <p className="text-sm text-gray-500">Choose two different stations to see your trip.</p>
              ) : !plan.available ? (
                <p className="text-sm text-amber-700">
                  No more trains today in this direction. Check the first train times below.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Board at</p>
                      <p className="font-mono text-xl font-bold text-gray-900">{formatClock(plan.boardTime)}</p>
                      <p className="text-xs text-gray-500">{from.name}</p>
                    </div>
                    <div className="flex flex-col items-center px-2 text-primary">
                      <FaTrain className="text-sm" />
                      <span className="mt-1 text-[10px] text-gray-400">{formatDuration(plan.rideMinutes)}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Arrive at</p>
                      <p className="font-mono text-xl font-bold text-primary">{formatClock(plan.arriveTime)}</p>
                      <p className="text-xs text-gray-500">{to.name}</p>
                    </div>
                  </div>
                  <p className="mt-3 border-t border-gray-200 pt-2 text-[11px] text-gray-500">
                    {plan.stops} stops · fare ৳{plan.fare}
                  </p>
                </>
              )}
            </div>
          </div>

          
          <div className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
                <FaClock className="text-primary" /> Full timetable
              </h2>
              <span className="text-[11px] text-gray-400">{schedule[dayKey].fullLabel}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Trains depart from <span className="font-semibold text-gray-700">{directions[direction].origin}</span> between:
            </p>

            <div className="mt-3 overflow-hidden rounded-2xl border border-gray-100">
              {bands.map((band, index) => (
                <div
                  key={`${band.from}-${index}`}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm ${
                    index % 2 ? 'bg-white' : 'bg-gray-50/60'
                  }`}
                >
                  <span className="font-mono text-gray-900">
                    {formatClock(band.fromMinutes)} to {formatClock(band.toMinutes)}
                  </span>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    every {band.headway} min
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-[11px] text-gray-400">
              <FaInfoCircle className="mt-0.5 shrink-0" />
              Friday service starts at 3:00 PM. Times are approximate and may vary by a minute.
            </p>
          </div>
        </div>

        
        <div className="mt-4 rounded-3xl border border-white/60 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-gray-900">Next departures</h2>
            <span className="text-[11px] text-gray-400">from {directions[direction].origin}</span>
          </div>

          {upcoming.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">
              No more trains today. First train tomorrow at{' '}
              {serviceWindow ? formatClock(serviceWindow.first) : '-'}.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {upcoming.map((time, index) => {
                const inMinutes = time - now.minutes;
                return (
                  <div
                    key={time}
                    className={`rounded-xl border px-2 py-2 text-center ${
                      index === 0 ? 'border-primary bg-primary/10' : 'border-gray-100 bg-gray-50'
                    }`}
                  >
                    <p className="font-mono text-sm font-bold text-gray-900">{formatClock(time)}</p>
                    <p className="mt-0.5 text-[10px] text-gray-500">{formatWait(inMinutes)}</p>
                  </div>
                );
              })}
            </div>
          )}

          <a
            href="https://www.rapidpass.com.bd/en/metro-schedule"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Official schedule <FaArrowRight className="text-[10px]" />
          </a>
        </div>
      </div>
    </div>
  );
}
