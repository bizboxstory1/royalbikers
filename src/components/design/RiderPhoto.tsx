import Image from "@/components/Image";
import { initials } from "@/lib/people/schema";

/** A rider's portrait, or their initials when there is no photo. */
export default function RiderPhoto({ rider, className }: { rider: { name: string; photo: string }; className: string }) {
  return rider.photo ? (
    <Image src={rider.photo} width={150} height={150} alt="" className={`object-cover ${className}`} />
  ) : (
    <span aria-hidden className={`grid shrink-0 place-items-center bg-[#1C2226] font-bold text-white ${className}`}>
      {initials(rider.name)}
    </span>
  );
}
