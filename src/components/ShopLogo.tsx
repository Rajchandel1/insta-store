import SafeImage from "@/components/SafeImage";

export default function ShopLogo({
  logo,
  logoUrl,
  name,
  className = "h-11 w-11",
}: {
  logo: string | null;
  logoUrl: string | null;
  name: string;
  className?: string;
}) {
  return logoUrl
    ? <SafeImage src={logoUrl} alt={`${name} logo`} className={`${className} shrink-0 rounded-2xl object-cover`} />
    : <span aria-label={`${name} logo`} className={`${className} grid shrink-0 place-items-center rounded-2xl bg-royal-100 text-xl text-royal-800`}>
        {logo?.trim() || name.slice(0, 1).toUpperCase() || "L"}
      </span>;
}
