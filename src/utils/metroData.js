
export const stations = [
  { id: 'uttara-north', name: 'Uttara North', bn: 'উত্তরা উত্তর', lat: 23.8697, lng: 90.3697 },
  { id: 'uttara-center', name: 'Uttara Center', bn: 'উত্তরা সেন্টার', lat: 23.8647, lng: 90.3663 },
  { id: 'uttara-south', name: 'Uttara South', bn: 'উত্তরা দক্ষিণ', lat: 23.8590, lng: 90.3627 },
  { id: 'pallabi', name: 'Pallabi', bn: 'পল্লবী', lat: 23.8279, lng: 90.3610 },
  { id: 'mirpur-11', name: 'Mirpur 11', bn: 'মিরপুর ১১', lat: 23.8167, lng: 90.3660 },
  { id: 'mirpur-10', name: 'Mirpur 10', bn: 'মিরপুর ১০', lat: 23.8064, lng: 90.3689 },
  { id: 'kazipara', name: 'Kazipara', bn: 'কাজীপাড়া', lat: 23.7976, lng: 90.3719 },
  { id: 'shewrapara', name: 'Shewrapara', bn: 'শেওড়াপাড়া', lat: 23.7873, lng: 90.3755 },
  { id: 'agargaon', name: 'Agargaon', bn: 'আগারগাঁও', lat: 23.7777, lng: 90.3795 },
  { id: 'bijoy-sarani', name: 'Bijoy Sarani', bn: 'বিজয় সরণি', lat: 23.7630, lng: 90.3860 },
  { id: 'farmgate', name: 'Farmgate', bn: 'ফার্মগেট', lat: 23.7573, lng: 90.3894 },
  { id: 'karwan-bazar', name: 'Karwan Bazar', bn: 'কাওরান বাজার', lat: 23.7510, lng: 90.3925 },
  { id: 'shahbag', name: 'Shahbag', bn: 'শাহবাগ', lat: 23.7389, lng: 90.3955 },
  { id: 'dhaka-university', name: 'Dhaka University', bn: 'ঢাকা বিশ্ববিদ্যালয়', lat: 23.7330, lng: 90.3955 },
  { id: 'secretariat', name: 'Bangladesh Secretariat', bn: 'বাংলাদেশ সচিবালয়', lat: 23.7274, lng: 90.4095 },
  { id: 'motijheel', name: 'Motijheel', bn: 'মতিঝিল', lat: 23.7285, lng: 90.4180 },
  { id: 'kamalapur', name: 'Kamalapur', bn: 'কমলাপুর', lat: 23.7320, lng: 90.4260 },
];

const segmentMinutes = [2, 3, 2, 3, 2, 2, 2, 3, 2, 2, 2, 3, 2, 2, 2, 3];

export const cumulativeFromNorth = segmentMinutes.reduce(
  (acc, minutes) => {
    acc.push(acc[acc.length - 1] + minutes);
    return acc;
  },
  [0]
);

export const totalRideMinutes = cumulativeFromNorth[cumulativeFromNorth.length - 1];

export const directions = {
  toMotijheel: {
    id: 'toMotijheel',
    label: 'Uttara North → Motijheel',
    short: 'Southbound',
    origin: 'Uttara North',
    destination: 'Motijheel',
  },
  toUttara: {
    id: 'toUttara',
    label: 'Motijheel → Uttara North',
    short: 'Northbound',
    origin: 'Motijheel',
    destination: 'Uttara North',
  },
};

export const schedule = {
  weekday: {
    id: 'weekday',
    label: 'Sun to Thu',
    fullLabel: 'Sunday to Thursday',
    bn: 'রবিবার থেকে বৃহস্পতিবার',
    toMotijheel: [
      { from: '06:30', to: '07:10', headway: 20 },
      { from: '07:11', to: '07:30', headway: 10 },
      { from: '07:31', to: '08:10', headway: 8 },
      { from: '08:11', to: '10:00', headway: 5 },
      { from: '10:01', to: '15:20', headway: 8 },
      { from: '15:21', to: '16:44', headway: 6 },
      { from: '16:44', to: '20:04', headway: 5 },
      { from: '20:05', to: '21:00', headway: 10 },
      { from: '21:01', to: '21:30', headway: 15 },
      { from: '21:31', to: '21:50', headway: 20 },
    ],
    toUttara: [
      { from: '07:15', to: '07:55', headway: 10 },
      { from: '07:56', to: '08:45', headway: 8 },
      { from: '08:46', to: '10:35', headway: 5 },
      { from: '10:36', to: '15:55', headway: 8 },
      { from: '15:56', to: '17:19', headway: 6 },
      { from: '17:20', to: '20:39', headway: 8 },
      { from: '20:39', to: '21:40', headway: 10 },
      { from: '21:41', to: '22:10', headway: 15 },
      { from: '22:11', to: '22:30', headway: 20 },
    ],
  },
  friday: {
    id: 'friday',
    label: 'Friday',
    fullLabel: 'Friday',
    bn: 'শুক্রবার',
    toMotijheel: [
      { from: '15:00', to: '16:36', headway: 8 },
      { from: '16:37', to: '18:42', headway: 6 },
      { from: '18:43', to: '20:18', headway: 8 },
      { from: '20:19', to: '21:00', headway: 10 },
      { from: '21:01', to: '21:30', headway: 15 },
      { from: '21:31', to: '21:50', headway: 20 },
    ],
    toUttara: [
      { from: '15:20', to: '17:11', headway: 8 },
      { from: '17:12', to: '19:17', headway: 6 },
      { from: '19:18', to: '20:53', headway: 8 },
      { from: '20:54', to: '21:40', headway: 10 },
      { from: '21:41', to: '22:10', headway: 15 },
      { from: '22:11', to: '22:30', headway: 20 },
    ],
  },
  saturday: {
    id: 'saturday',
    label: 'Saturday',
    fullLabel: 'Saturday',
    bn: 'শনিবার',
    toMotijheel: [
      { from: '06:30', to: '07:25', headway: 20 },
      { from: '07:26', to: '07:49', headway: 12 },
      { from: '07:50', to: '08:39', headway: 10 },
      { from: '08:40', to: '10:39', headway: 8 },
      { from: '10:40', to: '15:29', headway: 10 },
      { from: '15:30', to: '16:25', headway: 8 },
      { from: '16:26', to: '18:55', headway: 6 },
      { from: '18:56', to: '19:51', headway: 8 },
      { from: '19:52', to: '21:30', headway: 15 },
      { from: '21:31', to: '21:50', headway: 20 },
    ],
    toUttara: [
      { from: '07:15', to: '08:24', headway: 12 },
      { from: '08:25', to: '09:14', headway: 10 },
      { from: '09:15', to: '11:14', headway: 8 },
      { from: '11:15', to: '16:04', headway: 10 },
      { from: '16:05', to: '17:00', headway: 8 },
      { from: '17:01', to: '19:30', headway: 6 },
      { from: '19:31', to: '20:26', headway: 8 },
      { from: '20:27', to: '21:40', headway: 10 },
      { from: '21:41', to: '22:10', headway: 15 },
      { from: '22:11', to: '22:30', headway: 20 },
    ],
  },
};

export const dayOrder = ['weekday', 'friday', 'saturday'];

export const pad = (value) => String(value).padStart(2, '0');

export function toMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatClock(totalMinutes) {
  if (totalMinutes === null || totalMinutes === undefined || Number.isNaN(totalMinutes)) return '-';
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${pad(minutes)} ${suffix}`;
}

export function formatDuration(totalMinutes) {
  if (totalMinutes === null || totalMinutes === undefined) return '-';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round(totalMinutes % 60);
  if (hours <= 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;
  return `${hours} hr ${minutes} min`;
}

export function stationIndex(id) {
  return stations.findIndex((station) => station.id === id);
}

const MOTIJHEEL_INDEX = stations.findIndex((station) => station.id === 'motijheel');

export function getStation(id) {
  return stations[stationIndex(id)] || null;
}

export function getDhakaNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map = {};
  parts.forEach((part) => {
    map[part.type] = part.value;
  });

  let hour = parseInt(map.hour, 10);
  if (hour === 24) hour = 0;
  const minutes = hour * 60 + parseInt(map.minute, 10);
  const weekday = map.weekday;
  const dayKey = weekday === 'Fri' ? 'friday' : weekday === 'Sat' ? 'saturday' : 'weekday';

  return { minutes, weekday, dayKey, hour, minute: parseInt(map.minute, 10) };
}

export function getDepartures(dayKey, direction) {
  const day = schedule[dayKey] || schedule.weekday;
  const bands = day[direction] || [];

  const times = new Set();
  bands.forEach((band) => {
    const start = toMinutes(band.from);
    const end = toMinutes(band.to);
    for (let time = start; time <= end; time += band.headway) {
      times.add(time);
    }
  });

  if (bands.length) {
    times.add(toMinutes(bands[bands.length - 1].to));
  }

  return Array.from(times).sort((a, b) => a - b);
}

export function getServiceWindow(dayKey, direction) {
  const departures = getDepartures(dayKey, direction);
  if (!departures.length) return null;
  return { first: departures[0], last: departures[departures.length - 1] };
}

export function getHeadwayBands(dayKey, direction) {
  const day = schedule[dayKey] || schedule.weekday;
  return (day[direction] || []).map((band) => ({
    ...band,
    fromMinutes: toMinutes(band.from),
    toMinutes: toMinutes(band.to),
  }));
}

export function travelMinutesBetween(fromIndex, toIndex) {
  return Math.abs(cumulativeFromNorth[fromIndex] - cumulativeFromNorth[toIndex]);
}

export function fareForStops(stops) {
  return Math.max(20, Math.min(100, 20 + stops * 5));
}

export function offsetFromTerminal(direction, index) {
  if (direction === 'toUttara') {
    return cumulativeFromNorth[MOTIJHEEL_INDEX] - cumulativeFromNorth[index];
  }
  return cumulativeFromNorth[index];
}

export function getNextTrainAtStation(dayKey, direction, index, fromMinutes) {
  const departures = getDepartures(dayKey, direction);
  const offset = offsetFromTerminal(direction, index);

  for (const terminalDeparture of departures) {
    const arrival = terminalDeparture + offset;
    if (arrival >= fromMinutes) {
      return { arrival, terminalDeparture, offset };
    }
  }
  return null;
}

export function getJourneyPlan(dayKey, fromIndex, toIndex, fromMinutes) {
  if (fromIndex === toIndex) return null;
  const direction = toIndex > fromIndex ? 'toMotijheel' : 'toUttara';
  const nextTrain = getNextTrainAtStation(dayKey, direction, fromIndex, fromMinutes);
  if (!nextTrain) {
    return {
      direction,
      available: false,
      stops: Math.abs(toIndex - fromIndex),
      rideMinutes: travelMinutesBetween(fromIndex, toIndex),
      fare: fareForStops(Math.abs(toIndex - fromIndex)),
    };
  }

  const stops = Math.abs(toIndex - fromIndex);
  const rideMinutes = travelMinutesBetween(fromIndex, toIndex);
  const boardTime = nextTrain.arrival;
  const arriveTime = boardTime + rideMinutes;

  return {
    direction,
    available: true,
    boardTime,
    arriveTime,
    waitMinutes: boardTime - fromMinutes,
    terminalDeparture: nextTrain.terminalDeparture,
    rideMinutes,
    stops,
    fare: fareForStops(stops),
  };
}
