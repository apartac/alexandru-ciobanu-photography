import Link from "next/link";

export interface DisplayFeature {
  rowId: string;
  label: string;
  note?: string;
}

// No client state left here — the incremental framing (full list for the
// cheapest tier, "everything the previous tier has, plus X" for every
// pricier one) is decided once, server-side, in pricing-table.tsx, and shown
// immediately with nothing to expand or collapse.
export function PricingPackageCard({
  pkg,
  items,
  comparedToName,
  ctaLabel,
}: {
  pkg: {
    id: string;
    name: string;
    description: string;
    price: string;
    showPrice: boolean;
    featured: boolean;
  };
  items: DisplayFeature[];
  comparedToName?: string;
  ctaLabel: string;
}) {
  return (
    <div
      className={`flex flex-col gap-5.5 px-9 py-12 ${
        pkg.featured ? "bg-bg2 outline -outline-offset-1 outline-accent" : "bg-bg"
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span
          className={`text-[17px] font-medium tracking-[0.16em] uppercase ${
            pkg.featured ? "text-accent" : "text-muted"
          }`}
        >
          {pkg.name}
        </span>
        {pkg.showPrice && pkg.price && (
          <span className={`eyebrow shrink-0 ${pkg.featured ? "text-accent" : "text-muted"}`}>
            {pkg.price}
          </span>
        )}
      </div>
      <p
        className={`m-0 text-[17px] lg:text-[15px] leading-[1.6] font-light ${
          pkg.featured ? "text-muted2" : "text-muted"
        }`}
      >
        {pkg.description}
      </p>
      <div className={`h-px ${pkg.featured ? "bg-border2" : "bg-border"}`} />
      {comparedToName && (
        <p className="m-0 text-[17px] lg:text-[15px] leading-[1.6] font-light text-muted underline decoration-accent decoration-1 underline-offset-4">
          Tot ce are <span className="text-fg">{comparedToName}</span>
          {items.length > 0 ? ", plus:" : "."}
        </p>
      )}
      {items.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-base font-light text-fg lg:text-sm">
          {items.map((f) => (
            <li key={f.rowId}>
              {f.label}
              {f.note && <span className="text-muted"> — {f.note}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto">
        <Link href="/contact" className={pkg.featured ? "text-link" : "text-link-muted"}>
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}
