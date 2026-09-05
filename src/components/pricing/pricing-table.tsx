import Link from "next/link";
import type { PricingPackage } from "@/lib/db/models";

// The 1px grid gap filled with the border color renders as hairline
// dividers between opaque-background tiles — reused from the mockup
// instead of per-tile border declarations.
export function PricingTable({
  packages,
  ctaLabel,
}: {
  packages: PricingPackage[];
  ctaLabel: string;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-px bg-border">
      {packages.map((pkg) => (
        <div
          key={pkg._id.toString()}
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
              <span
                className={`eyebrow shrink-0 ${pkg.featured ? "text-accent" : "text-muted"}`}
              >
                {pkg.price}
              </span>
            )}
          </div>
          <p
            className={`m-0 text-[13px] leading-[1.6] font-light ${
              pkg.featured ? "text-muted2" : "text-muted"
            }`}
          >
            {pkg.description}
          </p>
          <div className={`h-px ${pkg.featured ? "bg-border2" : "bg-border"}`} />
          <ul className="m-0 flex list-none flex-col gap-3 p-0 text-sm font-light text-fg">
            {pkg.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <Link
            href="/contact"
            className={`mt-auto self-start ${pkg.featured ? "text-link" : "text-link-muted"}`}
          >
            {ctaLabel}
          </Link>
        </div>
      ))}
    </div>
  );
}
