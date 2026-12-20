import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  href?: string;
  className?: string;
};

/** Official Hoa Sen University artwork, stored locally for a reliable header. */
export function BrandLogo({ href = "/", className = "" }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
      aria-label="Hoa Sen University"
    >
      <Image
        src="/hoa-sen-university-logo.png"
        alt="Hoa Sen University"
        width={1055}
        height={519}
        priority
        className={`h-9 w-auto object-contain ${className}`}
      />
    </Link>
  );
}
