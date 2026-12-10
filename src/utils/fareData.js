export const stations = [
  'Uttara North', 'Uttara Center', 'Uttara South', 'Pallabi',
  'Mirpur 11', 'Mirpur 10', 'Kazipara', 'Shewrapara',
  'Agargaon', 'Bijoy Sarani', 'Farmgate', 'Karwan Bazar',
  'Shahbag', 'Dhaka University', 'Bangladesh Secretariat',
  'Motijheel', 'Kamalapur'
];

export function calculateFare(start, destination) {
  if (!start || !destination) return null;
  
  const startIndex = stations.indexOf(start);
  const endIndex = stations.indexOf(destination);
  const stationCount = Math.abs(endIndex - startIndex);
  
  return Math.max(20, 20 + (stationCount * 5));
}

export function calculateTime(start, destination) {
  if (!start || !destination) return null;
  
  const startIndex = stations.indexOf(start);
  const endIndex = stations.indexOf(destination);
  const stationCount = Math.abs(endIndex - startIndex);
  
  return stationCount * 3;
}

export const MAX_TICKETS_PER_ORDER = 4;
export const CHILD_FARE_RATE = 0.5;

export function calculateChildFare(start, destination) {
  const fare = calculateFare(start, destination);
  return fare === null ? null : Math.round(fare * CHILD_FARE_RATE);
}

export function calculateTotalFare(start, destination, adults = 1, children = 0) {
  const adultFare = calculateFare(start, destination);
  const childFare = calculateChildFare(start, destination);

  if (adultFare === null) return null;

  return adultFare * adults + childFare * children;
}
