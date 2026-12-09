import { stations as line6Stations } from './metroData';

export const metroLines = [
  {
    id: 'mrt-6',
    name: 'MRT Line 6',
    short: 'MRT-6',
    color: '#2E7D32',
    status: 'operational',
    statusLabel: 'Operational',
    terminals: 'Uttara North ↔ Kamalapur',
    length: '21.3 km',
    stations: line6Stations,
  },
  {
    id: 'mrt-1',
    name: 'MRT Line 1',
    short: 'MRT-1',
    color: '#E11D48',
    status: 'construction',
    statusLabel: 'Under construction',
    terminals: 'Airport ↔ Kamalapur',
    length: '31.2 km',
    stations: [
      { id: 'airport', name: 'Shahjalal Airport', lat: 23.8433, lng: 90.3978 },
      { id: 'airport-t3', name: 'Airport Terminal 3', lat: 23.8392, lng: 90.4045 },
      { id: 'khilkhet', name: 'Khilkhet', lat: 23.8280, lng: 90.4210 },
      { id: 'nadda', name: 'Nadda', lat: 23.8185, lng: 90.4235 },
      { id: 'notun-bazar', name: 'Notun Bazar', lat: 23.8080, lng: 90.4150 },
      { id: 'north-badda', name: 'North Badda', lat: 23.7920, lng: 90.4270 },
      { id: 'badda', name: 'Badda', lat: 23.7830, lng: 90.4280 },
      { id: 'aftabnagar', name: 'Aftabnagar', lat: 23.7660, lng: 90.4490 },
      { id: 'rampura', name: 'Rampura', lat: 23.7620, lng: 90.4210 },
      { id: 'malibagh', name: 'Malibagh', lat: 23.7480, lng: 90.4130 },
      { id: 'rajarbagh', name: 'Rajarbagh', lat: 23.7400, lng: 90.4145 },
      { id: 'kamalapur', name: 'Kamalapur', lat: 23.7320, lng: 90.4260 },
    ],
  },
  {
    id: 'mrt-5n',
    name: 'MRT Line 5 North',
    short: 'MRT-5N',
    color: '#7C3AED',
    status: 'construction',
    statusLabel: 'Under construction',
    terminals: 'Hemayetpur ↔ Vatara',
    length: '20.0 km',
    stations: [
      { id: 'hemayetpur', name: 'Hemayetpur', lat: 23.8050, lng: 90.2690 },
      { id: 'baliarpur', name: 'Baliarpur', lat: 23.8090, lng: 90.2870 },
      { id: 'bilamalia', name: 'Bilamalia', lat: 23.8130, lng: 90.3040 },
      { id: 'amin-bazar', name: 'Amin Bazar', lat: 23.8170, lng: 90.3230 },
      { id: 'gabtoli', name: 'Gabtoli', lat: 23.7807, lng: 90.3425 },
      { id: 'darus-salam', name: 'Darus-Salam', lat: 23.7880, lng: 90.3520 },
      { id: 'mirpur-1', name: 'Mirpur 1', lat: 23.7950, lng: 90.3600 },
      { id: 'mirpur-10', name: 'Mirpur 10', lat: 23.8064, lng: 90.3689 },
      { id: 'mirpur-14', name: 'Mirpur 14', lat: 23.8130, lng: 90.3745 },
      { id: 'kachukhet', name: 'Kachukhet', lat: 23.8190, lng: 90.3920 },
      { id: 'banani', name: 'Banani', lat: 23.7930, lng: 90.4040 },
      { id: 'gulshan-2', name: 'Gulshan 2', lat: 23.7920, lng: 90.4150 },
      { id: 'notun-bazar-5n', name: 'Notun Bazar', lat: 23.8080, lng: 90.4150 },
      { id: 'vatara', name: 'Vatara', lat: 23.8220, lng: 90.4260 },
    ],
  },
  {
    id: 'mrt-5s',
    name: 'MRT Line 5 South',
    short: 'MRT-5S',
    color: '#F59E0B',
    status: 'construction',
    statusLabel: 'Under construction',
    terminals: 'Gabtoli ↔ Dasherkandi',
    length: '17.3 km',
    stations: [
      { id: 'gabtoli', name: 'Gabtoli', lat: 23.7807, lng: 90.3425 },
      { id: 'technical-circle', name: 'Technical Circle', lat: 23.7770, lng: 90.3550 },
      { id: 'kallyanpur', name: 'Kallyanpur', lat: 23.7760, lng: 90.3620 },
      { id: 'shyamoli', name: 'Shyamoli', lat: 23.7745, lng: 90.3690 },
      { id: 'college-gate', name: 'College Gate', lat: 23.7710, lng: 90.3760 },
      { id: 'asad-gate', name: 'Asad Gate', lat: 23.7660, lng: 90.3820 },
      { id: 'rasel-square', name: 'Rasel Square', lat: 23.7600, lng: 90.3880 },
      { id: 'karwan-bazar', name: 'Karwan Bazar', lat: 23.7510, lng: 90.3925 },
      { id: 'hatirjheel', name: 'Hatirjheel', lat: 23.7520, lng: 90.4055 },
      { id: 'tejgaon', name: 'Tejgaon', lat: 23.7590, lng: 90.4010 },
      { id: 'aftabnagar-5s', name: 'Aftabnagar', lat: 23.7660, lng: 90.4490 },
      { id: 'aftabnagar-centre', name: 'Aftabnagar Centre', lat: 23.7690, lng: 90.4560 },
      { id: 'aftabnagar-east', name: 'Aftabnagar East', lat: 23.7720, lng: 90.4630 },
      { id: 'nasirabad', name: 'Nasirabad', lat: 23.7900, lng: 90.4770 },
      { id: 'dasherkandi', name: 'Dasherkandi', lat: 23.7980, lng: 90.4850 },
    ],
  },
];

export const lineById = (id) => metroLines.find((line) => line.id === id) || null;

export const networkTotals = {
  lines: metroLines.length,
  operational: metroLines.filter((line) => line.status === 'operational').length,
  construction: metroLines.filter((line) => line.status === 'construction').length,
  stations: metroLines.reduce((sum, line) => sum + line.stations.length, 0),
};

export function withAlpha(hex, alpha) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
