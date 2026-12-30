import {
  BookOpen,
  CalendarDays,
  FileText,
  Inbox,
  LayoutDashboard,
  MapPinned,
  MessageSquareQuote,
  Settings,
  Ticket,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminSection = {
  href: string;
  label: string;
  icon: LucideIcon | "moto";
  about: string;
  /** what this screen will let the admin do, shown until it is built */
  plan?: string[];
};

export const sections: AdminSection[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, about: "Overview of the website." },
  {
    href: "/admin/tours",
    label: "Tours",
    icon: "moto",
    about: "Add and edit tours.",
    plan: ["Name, photos and gallery", "Day-by-day itinerary", "Route map", "Altitude, distance and ride level", "Prices in INR, GBP, USD and EUR", "Category"],
  },
  {
    href: "/admin/departures",
    label: "Departures",
    icon: CalendarDays,
    about: "Dates and seats for each tour.",
    plan: ["Start dates for every tour", "Total seats and seats booked", "Mark a date sold out", "Live tracking on or off"],
  },
  { href: "/admin/tracking", label: "Live tracking", icon: MapPinned, about: "Links for the guide and for customers." },
  {
    href: "/admin/bookings",
    label: "Bookings",
    icon: Ticket,
    about: "Paid and pending bookings.",
    plan: ["Every booking with rider details", "Deposit and balance payments", "Tracking link for the family"],
  },
  { href: "/admin/customers", label: "Customers", icon: UserRound, about: "Everyone who has booked or signed in." },
  {
    href: "/admin/enquiries",
    label: "Enquiries",
    icon: Inbox,
    about: "Messages from the website forms.",
    plan: ["Quick enquiry, contact and custom tour forms", "Mark as replied", "Email alert for every new enquiry"],
  },
  {
    href: "/admin/testimonials",
    label: "Testimonials",
    icon: MessageSquareQuote,
    about: "Rider reviews on the website.",
    plan: ["Quote, name, country and photo", "Show or hide on the home page"],
  },
  {
    href: "/admin/blog",
    label: "Blog",
    icon: BookOpen,
    about: "Ride guides and stories.",
    plan: ["Write and edit posts", "Cover image", "Publish or keep as draft"],
  },
  {
    href: "/admin/team",
    label: "Team",
    icon: Users,
    about: "People shown in the team section.",
    plan: ["Name, role, photo and short bio", "Order on the page"],
  },
  { href: "/admin/pages", label: "Pages", icon: FileText, about: "FAQs, terms, refund and privacy pages." },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
    about: "Payment keys and site-wide options.",
    plan: ["Phone, WhatsApp and email", "Social links", "Currency rates and defaults"],
  },
];
