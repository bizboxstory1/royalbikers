// Real content from the current royalbikers.com, used to preview the design directions.

export const photos = {
  hero1: "/photos/banner1-1.jpg",
  hero2: "/photos/banner2.jpg",
  hero3: "/photos/banner3.jpg",
  about: "/photos/about-main-1.jpg",
  ride1: "/photos/ladakh-riders.jpg",
  ride2: "/photos/img4.jpg",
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
    image: "/photos/leh.jpg",
  },
  {
    slug: "epic-ladakh-adventure",
    name: "Epic Ladakh Adventure: Zanskar",
    nights: 12,
    region: "Ladakh & Zanskar",
    places: "Srinagar, Kargil, Hanle, Umling La, Pangong Tso",
    image: "/photos/ladakh-zanskar.jpg",
  },
  {
    slug: "spellbound-spiti",
    name: "Spellbound Spiti",
    nights: 10,
    region: "Himachal Pradesh",
    places: "Hikkim, Komic, Langza, Mudh, Pin Valley, Dhankar",
    image: "/photos/spiti-1.jpg",
  },
  {
    slug: "nepal",
    name: "Nepal: Upper Mustang",
    nights: 12,
    region: "Nepal",
    places: "Muktinath, Jomsom, Ghiling, Lo Manthang, Kora La",
    image: "/photos/nepal.jpg",
  },
  {
    slug: "bhutan",
    name: "Bhutan",
    nights: 9,
    region: "Bhutan",
    places: "Phuentsholing, Thimphu, Punakha, Paro, Phobjikha",
    image: "/photos/bhutan.jpg",
  },
  {
    slug: "northeast",
    name: "North-East India",
    nights: 11,
    region: "Arunachal & Meghalaya",
    places: "Tawang, Bomdila, Cherrapunji, Shillong, Nameri",
    image: "/photos/ne-india.jpg",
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
