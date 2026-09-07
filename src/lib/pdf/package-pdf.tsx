import path from "path";
import { Document, Page, View, Text, Font, StyleSheet } from "@react-pdf/renderer";

// PDF standard fonts (Helvetica/Times/Courier) only cover WinAnsi/Latin-1 —
// they silently drop Romanian diacritics (ă â î ș ț), which is every piece
// of copy this document renders. Registered from local files (bundled via
// the @fontsource/roboto package, not fetched from Google's CDN at render
// time) so generation has no external-network dependency and works offline.
const FONT_DIR = path.join(process.cwd(), "node_modules/@fontsource/roboto/files");
Font.register({
  family: "Roboto",
  fonts: [
    { src: path.join(FONT_DIR, "roboto-latin-ext-300-normal.woff"), fontWeight: 300 },
    { src: path.join(FONT_DIR, "roboto-latin-ext-400-normal.woff"), fontWeight: 400 },
  ],
});

export interface PackagePdfFeature {
  label: string;
  note?: string;
}

export interface PackagePdfInput {
  categoryLabel: string;
  name: string;
  description: string;
  price?: string; // omitted entirely when the package hides its price
  items: PackagePdfFeature[];
}

// Approximates the public site's dark/accent palette (src/app/globals.css,
// --bg / --accent / --fg / --muted in the default dark theme) — react-pdf
// styles are plain hex/rgb, not oklch, so these are the closest fixed
// equivalents rather than a computed conversion.
const COLORS = {
  bg: "#0a0a0a",
  accent: "#b6aca0",
  fg: "#fafafa",
  muted: "#9a9a9a",
  border: "#2a2a2a",
};

const styles = StyleSheet.create({
  page: {
    fontFamily: "Roboto",
    backgroundColor: COLORS.bg,
    color: COLORS.fg,
    paddingTop: 56,
    paddingBottom: 56,
    paddingHorizontal: 48,
    fontSize: 11,
  },
  letterhead: {
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.muted,
    marginBottom: 28,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  categoryLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
    color: COLORS.muted,
    marginBottom: 6,
  },
  name: {
    fontSize: 20,
    letterSpacing: 1,
    color: COLORS.accent,
    maxWidth: 360,
  },
  price: {
    fontSize: 12,
    letterSpacing: 1,
    color: COLORS.accent,
  },
  description: {
    fontSize: 11,
    fontWeight: 300,
    lineHeight: 1.5,
    color: COLORS.muted,
    marginTop: 12,
    maxWidth: 440,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginTop: 20,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    marginBottom: 10,
  },
  bullet: {
    width: 14,
    color: COLORS.accent,
  },
  itemLabel: {
    color: COLORS.fg,
  },
  itemNote: {
    color: COLORS.muted,
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 48,
    right: 48,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    fontSize: 9,
    color: COLORS.muted,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export function PackagePdfDocument({ categoryLabel, name, description, price, items }: PackagePdfInput) {
  return (
    <Document title={name}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.letterhead}>ALEXANDRU CIOBANU — FOTOGRAFIE DE EVENIMENT</Text>

        <Text style={styles.categoryLabel}>{categoryLabel.toUpperCase()}</Text>
        <View style={styles.headerRow}>
          <Text style={styles.name}>{name.toUpperCase()}</Text>
          {price && <Text style={styles.price}>{price}</Text>}
        </View>
        <Text style={styles.description}>{description}</Text>

        <View style={styles.divider} />

        {items.map((item, index) => (
          <View key={`${item.label}-${index}`} style={styles.row}>
            <Text style={styles.bullet}>—</Text>
            <Text>
              <Text style={styles.itemLabel}>{item.label}</Text>
              {item.note && <Text style={styles.itemNote}> — {item.note}</Text>}
            </Text>
          </View>
        ))}

        <View style={styles.footer} fixed>
          <Text>Tămășeni, județul Neamț</Text>
          <Text>alexandruciobanuphotography@gmail.com · +40 736 864 192</Text>
        </View>
      </Page>
    </Document>
  );
}
