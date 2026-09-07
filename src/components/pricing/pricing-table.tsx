import type { PricingFeatureRow, PricingPackage } from "@/lib/db/models";
import { PricingPackageCard, type DisplayFeature } from "./pricing-package-card";

interface MergedRow {
  rowId: string;
  label: string;
  included: boolean;
  note?: string;
}

function mergeFeatures(rows: PricingFeatureRow[], pkg: PricingPackage): MergedRow[] {
  const byRowId = new Map(pkg.features.map((f) => [f.rowId.toString(), f]));
  return rows.map((row) => {
    const status = byRowId.get(row._id.toString());
    return { rowId: row._id.toString(), label: row.label, included: !!status, note: status?.note };
  });
}

// What a package adds on top of the next-cheapest one: newly included rows,
// plus rows both tiers include but where the detail changed (e.g. a higher
// minimum photo count, a richer album note) — that's still worth surfacing
// as "what you get more of" even though the row itself isn't new.
function computeAdditions(previous: MergedRow[], current: MergedRow[]): DisplayFeature[] {
  const previousByRow = new Map(previous.filter((f) => f.included).map((f) => [f.rowId, f]));
  return current
    .filter((f) => {
      if (!f.included) return false;
      const before = previousByRow.get(f.rowId);
      return !before || before.note !== f.note;
    })
    .map((f) => ({ rowId: f.rowId, label: f.label, note: f.note }));
}

// The 1px grid gap filled with the border color renders as hairline
// dividers between opaque-background tiles — reused from the mockup
// instead of per-tile border declarations.
//
// `packages` is assumed ordered cheapest-first (as getPricingPackages
// returns, sorted by the admin-controlled `order` field) — each tile past
// the first is framed as "everything the previous tile has, plus X", so
// that ordering has to hold for the framing to read correctly.
export function PricingTable({
  rows,
  packages,
  ctaLabel,
}: {
  rows: PricingFeatureRow[];
  packages: PricingPackage[];
  ctaLabel: string;
}) {
  const merged = packages.map((pkg) => mergeFeatures(rows, pkg));

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-px bg-border">
      {packages.map((pkg, index) => {
        const current = merged[index];
        const isBaseline = index === 0;
        const items: DisplayFeature[] = isBaseline
          ? current.filter((f) => f.included).map((f) => ({ rowId: f.rowId, label: f.label, note: f.note }))
          : computeAdditions(merged[index - 1], current);

        return (
          <PricingPackageCard
            key={pkg._id.toString()}
            pkg={{
              id: pkg._id.toString(),
              name: pkg.name,
              description: pkg.description,
              price: pkg.price,
              showPrice: pkg.showPrice,
              featured: pkg.featured,
            }}
            items={items}
            comparedToName={isBaseline ? undefined : packages[index - 1].name}
            ctaLabel={ctaLabel}
          />
        );
      })}
    </div>
  );
}
