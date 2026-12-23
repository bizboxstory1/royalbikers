/* eslint-disable @next/next/no-img-element */
import { initials } from "@/lib/people/schema";

/** A rider's portrait, or their initials when there is no photo. */
export default function RiderPhoto({ rider, className }: { rider: { name: string; photo: string }; className: string }) {
  return rider.photo ? (
    <img src={rider.photo} alt="" className={`object-cover ${className}`} />
  ) : (
    <span aria-hidden className={`grid shrink-0 place-items-center bg-[#1C2226] font-bold text-white ${className}`}>
      {initials(rider.name)}
    </span>
  );
}
