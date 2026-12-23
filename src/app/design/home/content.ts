// Home page preview content.
// Tours, testimonials, blog posts, team and social projects are real (from royalbikers.com).
// DEPARTURE DATES, SEATS AND PRICES ARE SAMPLE DATA for the design preview only.
const UP = "https://royalbikers.com/wp-content/uploads";

export type DestKey = "ladakh" | "spiti" | "nepal" | "bhutan" | "northeast" | "rajasthan" | "kerala";

export const destinations: { key: DestKey; name: string }[] = [
  { key: "ladakh", name: "Ladakh & Zanskar" },
  { key: "spiti", name: "Spiti Valley" },
  { key: "nepal", name: "Nepal" },
  { key: "bhutan", name: "Bhutan" },
  { key: "northeast", name: "North-East India" },
  { key: "rajasthan", name: "Rajasthan" },
  { key: "kerala", name: "Kerala" },
];

export type HomeTour = {
  slug: string;
  name: string;
  dest: DestKey;
  nights: number;
  places: string;
  image: string;
  maxAlt?: string;
  /* tour specifications, from royalbikers.com */
  from: string;
  to: string;
  rideLevel: string;
  altFt: number;
  distanceKm: number;
  bestMonths: string;
  priceGbp: number; // sample
  departures: { start: string; seatsLeft: number }[]; // sample
};

export const homeTours: HomeTour[] = [
  {
    slug: "ultimate-himalayan-adventure",
    from: "Leh",
    to: "Leh",
    rideLevel: "Tarmac, off-road and no-road",
    altFt: 19000,
    maxAlt: "19,000 ft",
    distanceKm: 1200,
    bestMonths: "June to September",
    name: "Ultimate Himalayan Adventure",
    dest: "ladakh",
    nights: 10,
    places: "Nubra Valley, Pangong Tso, Hanle, Tso Moriri",
    image: `${UP}/2024/08/Leh.jpg`,
    priceGbp: 2650,
    departures: [
      { start: "2027-06-14", seatsLeft: 3 },
      { start: "2027-07-12", seatsLeft: 6 },
      { start: "2027-08-23", seatsLeft: 9 },
    ],
  },
  {
    slug: "epic-ladakh-adventure",
    from: "Leh",
    to: "Manali",
    rideLevel: "Tarmac, off-road and no-road",
    altFt: 19000,
    maxAlt: "19,000 ft",
    distanceKm: 1600,
    bestMonths: "June to September",
    name: "Epic Ladakh Adventure: Zanskar",
    dest: "ladakh",
    nights: 12,
    places: "Srinagar, Kargil, Hanle, Umling La, Pangong Tso",
    image: `${UP}/2024/08/Ladakh-Zanskar.jpg`,
    priceGbp: 2950,
    departures: [
      { start: "2027-07-05", seatsLeft: 2 },
      { start: "2027-08-30", seatsLeft: 8 },
    ],
  },
  {
    slug: "spellbound-spiti",
    from: "Chandigarh",
    to: "Chandigarh",
    rideLevel: "Tarmac, off-road and no-road",
    altFt: 14931,
    maxAlt: "14,931 ft",
    distanceKm: 1200,
    bestMonths: "June to October",
    name: "Spellbound Spiti",
    dest: "spiti",
    nights: 10,
    places: "Hikkim, Komic, Langza, Mudh, Pin Valley, Dhankar",
    image: `${UP}/2024/10/Spiti-1.jpg`,
    priceGbp: 2450,
    departures: [
      { start: "2027-06-21", seatsLeft: 5 },
      { start: "2027-09-13", seatsLeft: 10 },
    ],
  },
  {
    slug: "nepal",
    from: "Kathmandu",
    to: "Kathmandu",
    rideLevel: "Off-road",
    altFt: 15200,
    maxAlt: "15,200 ft",
    distanceKm: 1000,
    bestMonths: "March to May, September to November",
    name: "Nepal: Upper Mustang",
    dest: "nepal",
    nights: 12,
    places: "Muktinath, Jomsom, Ghiling, Lo Manthang, Kora La",
    image: `${UP}/2024/08/Nepal.jpg`,
    priceGbp: 2890,
    departures: [
      { start: "2027-04-12", seatsLeft: 7 },
      { start: "2027-10-04", seatsLeft: 4 },
    ],
  },
  {
    slug: "bhutan",
    from: "Siliguri",
    to: "Siliguri",
    rideLevel: "Tarmac",
    altFt: 10300,
    maxAlt: "10,300 ft",
    distanceKm: 1000,
    bestMonths: "March to May, September to December",
    name: "Bhutan",
    dest: "bhutan",
    nights: 9,
    places: "Phuentsholing, Thimphu, Punakha, Paro, Phobjikha",
    image: `${UP}/2024/08/Bhutan.jpg`,
    priceGbp: 2750,
    departures: [
      { start: "2027-03-22", seatsLeft: 8 },
      { start: "2027-11-08", seatsLeft: 6 },
    ],
  },
  {
    slug: "northeast",
    from: "Guwahati",
    to: "Guwahati",
    rideLevel: "Tarmac, off-road and no-road",
    altFt: 8757,
    maxAlt: "8,757 ft",
    distanceKm: 1600,
    bestMonths: "February to May, October to December",
    name: "North-East India",
    dest: "northeast",
    nights: 11,
    places: "Tawang, Bomdila, Cherrapunji, Shillong, Nameri",
    image: `${UP}/2024/08/NE-India.jpg`,
    priceGbp: 2390,
    departures: [
      { start: "2027-02-08", seatsLeft: 9 },
      { start: "2027-11-22", seatsLeft: 10 },
    ],
  },
  {
    slug: "kerala",
    from: "Kochi",
    to: "Kochi",
    rideLevel: "Tarmac and off-road",
    altFt: 5200,
    maxAlt: "5,200 ft",
    distanceKm: 900,
    bestMonths: "November to January",
    name: "Kerala",
    dest: "kerala",
    nights: 9,
    places: "Kochi, Munnar, Thekkady, Alappuzha, Thiruvananthapuram",
    image: `${UP}/2024/08/Kerala-1.jpg`,
    priceGbp: 2290,
    departures: [
      { start: "2027-01-25", seatsLeft: 4 },
      { start: "2027-12-06", seatsLeft: 10 },
    ],
  },
  {
    slug: "rajasthan",
    name: "Rajasthan",
    dest: "rajasthan",
    from: "Delhi",
    to: "Delhi",
    rideLevel: "Tarmac",
    altFt: 1950,
    maxAlt: "1,950 ft",
    distanceKm: 2200,
    bestMonths: "October to March",
    nights: 12,
    places: "Mandawa, Bikaner, Jaisalmer, Jodhpur, Jawai, Udaipur, Jaipur",
    image: `${UP}/2024/08/Rajasthan.jpg`,
    priceGbp: 2490,
    departures: [
      { start: "2027-01-18", seatsLeft: 6 },
      { start: "2027-11-08", seatsLeft: 9 },
    ],
  },
];

/** Months a rider can search: Jan to Dec 2027 */
export const months = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(Date.UTC(2027, i, 1));
  return { key: `2027-${String(i + 1).padStart(2, "0")}`, name: d.toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) };
});

/** Tour categories. SUGGESTED grouping for the preview; the client confirms the final list in the admin panel. */
export const categories = [
  {
    key: "off-road",
    name: "Off road",
    about: "Gravel, river crossings and roads that stop being roads. For riders who like it rough.",
    tours: ["ultimate-himalayan-adventure", "epic-ladakh-adventure", "spellbound-spiti", "nepal", "northeast", "kerala"],
  },
  {
    key: "tarmac",
    name: "Tarmac",
    about: "Mostly smooth roads, long days in the saddle and plenty to see from the bike.",
    tours: ["rajasthan", "bhutan", "kerala"],
  },
  {
    key: "high-altitude",
    name: "High altitude",
    about: "Passes above 14,000 ft in Ladakh, Zanskar, Spiti and Mustang.",
    tours: ["ultimate-himalayan-adventure", "epic-ladakh-adventure", "spellbound-spiti", "nepal"],
  },
  {
    key: "winter-rides",
    name: "Winter rides",
    about: "Warm sunshine in India while the UK is cold and grey.",
    tours: ["rajasthan", "kerala", "northeast"],
  },
  {
    key: "across-the-border",
    name: "Across the border",
    about: "Ride beyond India, into the mountain kingdoms of Nepal and Bhutan.",
    tours: ["nepal", "bhutan"],
  },
];

export const posts = [
  {
    title: "Royal Enfield motorcycle tours in India from the UK (2027): costs, flights, visas and what's included",
    image: `${UP}/2026/12/image_20261210_022046.jpg`,
  },
  {
    title: "Winter motorcycle tours for UK riders: swap the garage for Rajasthan, Kerala and the North-East",
    image: `${UP}/2026/12/image_20261210_021643.jpg`,
  },
  {
    title: "Ladakh vs Spiti Valley: which Himalayan motorcycle adventure is right for you?",
    image: `${UP}/2026/11/image_20261115_010445.jpg`,
  },
];

export const socialProjects = [
  { name: "Spread warmth at Puga", about: "Warm clothes, comfort and schooling for nomadic children in Puga, Ladakh.", image: `${UP}/2025/10/img4.jpg` },
  { name: "Lamas of Light", about: "Supporting the monastery school at Hanle.", image: `${UP}/2023/10/DSC00283.jpg` },
];

/** Partner logos from the current site. Add more here as the client sends them. */
export const partners = [
  { name: "Royal Enfield", logo: "/partners/royal-enfield.jpg" },
  { name: "ABR", logo: "/partners/abr.jpg" },
  { name: "Infinity Motorcycles", logo: "/partners/infinity.jpg" },
  { name: "J&S Accessories", logo: "/partners/js-accessories.jpg" },
  { name: "Zerofit", logo: "/partners/zerofit.jpg" },
];

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
