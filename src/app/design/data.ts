// Real content from the current royalbikers.com, used to preview the design directions.
const UP = "https://royalbikers.com/wp-content/uploads";

export const photos = {
  hero1: `${UP}/2026/11/banner1-1.jpg`,
  hero2: `${UP}/2026/11/banner2.jpg`,
  hero3: `${UP}/2026/11/banner3.jpg`,
  about: `${UP}/2023/10/about-main-1.jpg`,
  ride1: `${UP}/2023/10/DSC00283.jpg`,
  ride2: `${UP}/2025/10/img4.jpg`,
};

export type Tour = {
  slug: string;
  name: string;
  nights: number;
  region: string;
  places: string;
  image: string;
};

export const tours: Tour[] = [
  {
    slug: "ultimate-himalayan-adventure",
    name: "Ultimate Himalayan Adventure",
    nights: 10,
    region: "Ladakh",
    places: "Nubra Valley, Pangong Tso, Hanle, Tso Moriri",
    image: `${UP}/2024/08/Leh.jpg`,
  },
  {
    slug: "epic-ladakh-adventure",
    name: "Epic Ladakh Adventure: Zanskar",
    nights: 12,
    region: "Ladakh & Zanskar",
    places: "Srinagar, Kargil, Hanle, Umling La, Pangong Tso",
    image: `${UP}/2024/08/Ladakh-Zanskar.jpg`,
  },
  {
    slug: "spellbound-spiti",
    name: "Spellbound Spiti",
    nights: 10,
    region: "Himachal Pradesh",
    places: "Hikkim, Komic, Langza, Mudh, Pin Valley, Dhankar",
    image: `${UP}/2024/10/Spiti-1.jpg`,
  },
  {
    slug: "nepal",
    name: "Nepal: Upper Mustang",
    nights: 12,
    region: "Nepal",
    places: "Muktinath, Jomsom, Ghiling, Lo Manthang, Kora La",
    image: `${UP}/2024/08/Nepal.jpg`,
  },
  {
    slug: "bhutan",
    name: "Bhutan",
    nights: 9,
    region: "Bhutan",
    places: "Phuentsholing, Thimphu, Punakha, Paro, Phobjikha",
    image: `${UP}/2024/08/Bhutan.jpg`,
  },
  {
    slug: "northeast",
    name: "North-East India",
    nights: 11,
    region: "Arunachal & Meghalaya",
    places: "Tawang, Bomdila, Cherrapunji, Shillong, Nameri",
    image: `${UP}/2024/08/NE-India.jpg`,
  },
];

export const bikes = [
  { id: "440", name: "Himalayan 440", image: "/bikes/himalayan-440.png" },
  { id: "450", name: "Himalayan 450", image: "/bikes/himalayan-450.png" },
  { id: "750", name: "Himalayan 750", image: "/bikes/himalayan-750.png" },
];

export const stats = [
  { value: "1,24,000+", label: "kilometres ridden" },
  { value: "1,450+", label: "riders on tour" },
  { value: "100+", label: "destinations" },
  { value: "2013", label: "first ride" },
];

export const testimonial = {
  quote:
    "Unreal. It's probably one of the best trips of my life. You can't get this anywhere else in the world.",
  name: "Karl Hinton",
  from: "Australia",
};

export const phone = "+91 98915 99599";
