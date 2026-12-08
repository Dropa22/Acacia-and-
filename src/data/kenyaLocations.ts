export interface KenyaAreaPreset {
  county: string;
  neighborhoods: {
    name: string;
    lat: number;
    lng: number;
  }[];
}

export const KENYA_LOCATIONS: KenyaAreaPreset[] = [
  {
    county: 'Nairobi',
    neighborhoods: [
      { name: 'Karen', lat: -1.3192, lng: 36.7073 },
      { name: 'Westlands', lat: -1.2673, lng: 36.811 },
      { name: 'Runda', lat: -1.2135, lng: 36.8132 },
      { name: 'Kilimani', lat: -1.2921, lng: 36.7848 },
      { name: 'Lavington', lat: -1.2782, lng: 36.7704 },
      { name: 'Kileleshwa', lat: -1.2816, lng: 36.7867 },
      { name: 'Gigiri', lat: -1.2336, lng: 36.8055 },
      { name: 'Upper Hill', lat: -1.2981, lng: 36.8155 },
      { name: 'Muthaiga', lat: -1.2512, lng: 36.8358 },
    ],
  },
  {
    county: 'Kwale',
    neighborhoods: [
      { name: 'Diani Beach', lat: -4.2798, lng: 39.5944 },
      { name: 'Galu Kinondo', lat: -4.3422, lng: 39.5668 },
    ],
  },
  {
    county: 'Mombasa',
    neighborhoods: [
      { name: 'Nyali', lat: -4.0273, lng: 39.7136 },
      { name: 'English Point', lat: -4.0548, lng: 39.6836 },
      { name: 'Kizingo', lat: -4.0725, lng: 39.6716 },
    ],
  },
  {
    county: 'Laikipia',
    neighborhoods: [
      { name: 'Nanyuki', lat: 0.0062, lng: 37.0722 },
      { name: 'Mukogodo', lat: 0.2514, lng: 37.1455 },
    ],
  },
  {
    county: 'Nakuru',
    neighborhoods: [
      { name: 'Naivasha', lat: -0.7172, lng: 36.431 },
      { name: 'Milimani', lat: -0.2756, lng: 36.0663 },
    ],
  },
  {
    county: 'Kiambu',
    neighborhoods: [
      { name: 'Tigoni', lat: -1.1489, lng: 36.6626 },
      { name: 'Rosslyn', lat: -1.2194, lng: 36.7897 },
    ],
  },
];

export const KENYA_COUNTIES = KENYA_LOCATIONS.map((c) => c.county);

export function findCoordinatesForArea(county: string, neighborhood: string): { lat: number; lng: number } {
  const countyObj = KENYA_LOCATIONS.find((c) => c.county.toLowerCase() === county.toLowerCase());
  if (countyObj) {
    const area = countyObj.neighborhoods.find(
      (n) => n.name.toLowerCase() === neighborhood.toLowerCase()
    );
    if (area) return { lat: area.lat, lng: area.lng };
    if (countyObj.neighborhoods[0]) {
      return { lat: countyObj.neighborhoods[0].lat, lng: countyObj.neighborhoods[0].lng };
    }
  }
  return { lat: -1.2864, lng: 36.8172 };
}
