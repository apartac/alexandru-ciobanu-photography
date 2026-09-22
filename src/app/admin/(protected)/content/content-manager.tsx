"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveEditableContent, type EditableContentFormState } from "./actions";
import { Field } from "@/components/admin/field";
import { ExpandableField } from "@/components/admin/expandable-field";
import type { EditableContent } from "@/lib/content/editable-content";

const initialState: EditableContentFormState = { status: "idle" };

interface FieldSpec<K extends string> {
  key: K;
  label: string;
  helperText?: string;
  multiline?: boolean;
  rows?: number;
}

// Declarative field list -> ExpandableField grid. Every EditableContent
// section is a flat { key: string } object, so one generic renderer covers
// all of them — only home's heroTitleLines (an array) gets its own editor
// below.
function SectionFields<K extends string>({
  fields,
  value,
  onChange,
}: {
  fields: FieldSpec<K>[];
  value: Record<K, string>;
  onChange: (key: K, next: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <Field key={f.key} label={f.label}>
          <ExpandableField
            label={f.label}
            value={value[f.key]}
            onChange={(v) => onChange(f.key, v)}
            helperText={f.helperText}
            multiline={f.multiline}
            rows={f.rows}
            required
          />
        </Field>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="rounded-lg border border-neutral-200 bg-white">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-neutral-900">
        {title}
      </summary>
      <div className="flex flex-col gap-6 border-t border-neutral-200 p-4">{children}</div>
    </details>
  );
}

function SubLabel({ children }: { children: ReactNode }) {
  return <p className="m-0 text-xs font-medium tracking-wide text-neutral-500 uppercase">{children}</p>;
}

const HOME_FIELDS: FieldSpec<Exclude<keyof EditableContent["home"], "heroTitleLines">>[] = [
  { key: "intro", label: "Text introductiv", multiline: true, rows: 4 },
  { key: "packagesEyebrow", label: "Eyebrow secțiune pachete" },
  { key: "packagesTitle", label: "Titlu secțiune pachete" },
  { key: "photoPackageDescription", label: "Descriere pachet Foto", multiline: true },
  { key: "photoVideoPackageDescription", label: "Descriere pachet Foto Video", multiline: true },
];

const ABOUT_FIELDS: FieldSpec<keyof EditableContent["about"]>[] = [
  { key: "heroSubtitle", label: "Subtitlu hero" },
  { key: "heroBandTitle", label: "Titlu bandă hero", multiline: true },
  { key: "heroBandLine1", label: "Bandă hero — rând 1" },
  { key: "heroBandLine2", label: "Bandă hero — rând 2" },
  {
    key: "forMoreThan",
    label: "„De peste” (început propoziție ani)",
    helperText: "Propoziția completă: „{forMoreThan} {yearsCount} {years} {photographEvents}”",
  },
  { key: "yearsCount", label: "Număr ani", helperText: "Ex. 12" },
  { key: "years", label: "Cuvânt după număr", helperText: "Ex. „ani”" },
  { key: "photographEvents", label: "Restul propoziției" },
  { key: "capturingTitle", label: "Titlu „Captez momentul”" },
  { key: "capturingParagraph1", label: "Paragraf 1", multiline: true, rows: 4 },
  { key: "capturingParagraph2", label: "Paragraf 2", multiline: true, rows: 4 },
  { key: "capturingParagraph3", label: "Paragraf 3", multiline: true, rows: 4 },
  {
    key: "authenticHeadingPart1",
    label: "Titlu „Autentic și rafinat” — parte 1",
    helperText: "Titlul complet: „{part1} {emphasis} {part2}”",
  },
  { key: "authenticHeadingEmphasis", label: "Titlu — cuvânt evidențiat" },
  { key: "authenticHeadingPart2", label: "Titlu — parte 2" },
  { key: "forCouples", label: "Text „Pentru cupluri...”" },
  { key: "honestImages", label: "Text „Fac imagini...”" },
  { key: "coupleNames", label: "Nume afișate deasupra biografiei" },
  { key: "bioParagraph", label: "Paragraf biografie", multiline: true, rows: 6 },
  { key: "goodFitTitle", label: "Titlu „Suntem potriviți?”" },
  { key: "goodFitParagraph", label: "Paragraf „Suntem potriviți?”", multiline: true },
  { key: "portraitAlt", label: "Text alternativ portret", helperText: "Accesibilitate + SEO" },
];

const WORK_FIELDS: FieldSpec<keyof EditableContent["work"]>[] = [
  { key: "heroSubtitle", label: "Subtitlu hero" },
];

const VIDEO_PORTFOLIO_FIELDS: FieldSpec<keyof EditableContent["videoPortfolio"]>[] = [
  { key: "heroSubtitle", label: "Subtitlu hero" },
];

const PRICING_YEAR_HELPER = "Poate folosi {pricingYear} — înlocuit automat cu anul din Pachete";

const FOTO_FIELDS: FieldSpec<keyof EditableContent["foto"]>[] = [
  { key: "subtitleTemplate", label: "Subtitlu hero", helperText: PRICING_YEAR_HELPER },
  { key: "intro", label: "Text introductiv", multiline: true, rows: 3, helperText: PRICING_YEAR_HELPER },
  { key: "processHeading", label: "Titlu „Cum lucrăm”" },
];

const FOTO_VIDEO_FIELDS: FieldSpec<keyof EditableContent["fotoVideo"]>[] = [
  { key: "subtitleTemplate", label: "Subtitlu hero", helperText: PRICING_YEAR_HELPER },
  { key: "intro", label: "Text introductiv", multiline: true, rows: 3, helperText: PRICING_YEAR_HELPER },
  { key: "processHeading", label: "Titlu „Cum lucrăm”" },
];

const JOURNAL_FIELDS: FieldSpec<keyof EditableContent["journal"]>[] = [
  { key: "heroSubtitle", label: "Subtitlu hero" },
];

const CONTACT_FIELDS: FieldSpec<keyof EditableContent["contact"]>[] = [
  { key: "title", label: "Titlu pagină" },
  { key: "intro", label: "Text introductiv", multiline: true },
];

const FOOTER_FIELDS: FieldSpec<keyof EditableContent["footer"]>[] = [
  { key: "tagline", label: "Text sub logo", multiline: true, rows: 3 },
  { key: "address", label: "Adresă scurtă", helperText: "Apare în subsol și pe pagina de Contact" },
];

const BUSINESS_FIELDS: FieldSpec<keyof EditableContent["business"]>[] = [
  { key: "email", label: "Email" },
  {
    key: "phoneE164",
    label: "Telefon (format internațional)",
    helperText: "Ex. +40736864192 — folosit și pentru linkul de WhatsApp",
  },
  { key: "phoneDisplay", label: "Telefon (afișat)", helperText: "Ex. +40 736 864 192" },
];

export function ContentManager({ initialContent }: { initialContent: EditableContent }) {
  const [data, setData] = useState(initialContent);
  const [state, formAction, pending] = useActionState(saveEditableContent, initialState);

  function updateHome(field: Exclude<keyof EditableContent["home"], "heroTitleLines">, value: string) {
    setData((prev) => ({ ...prev, home: { ...prev.home, [field]: value } }));
  }
  function updateHeroLine(index: number, value: string) {
    setData((prev) => {
      const heroTitleLines = [...prev.home.heroTitleLines];
      heroTitleLines[index] = value;
      return { ...prev, home: { ...prev.home, heroTitleLines } };
    });
  }
  function addHeroLine() {
    setData((prev) => ({
      ...prev,
      home: { ...prev.home, heroTitleLines: [...prev.home.heroTitleLines, ""] },
    }));
  }
  function removeHeroLine(index: number) {
    setData((prev) => ({
      ...prev,
      home: { ...prev.home, heroTitleLines: prev.home.heroTitleLines.filter((_, i) => i !== index) },
    }));
  }
  function updateAbout(field: keyof EditableContent["about"], value: string) {
    setData((prev) => ({ ...prev, about: { ...prev.about, [field]: value } }));
  }
  function updateWork(field: keyof EditableContent["work"], value: string) {
    setData((prev) => ({ ...prev, work: { ...prev.work, [field]: value } }));
  }
  function updateVideoPortfolio(field: keyof EditableContent["videoPortfolio"], value: string) {
    setData((prev) => ({ ...prev, videoPortfolio: { ...prev.videoPortfolio, [field]: value } }));
  }
  function updateFoto(field: keyof EditableContent["foto"], value: string) {
    setData((prev) => ({ ...prev, foto: { ...prev.foto, [field]: value } }));
  }
  function updateFotoVideo(field: keyof EditableContent["fotoVideo"], value: string) {
    setData((prev) => ({ ...prev, fotoVideo: { ...prev.fotoVideo, [field]: value } }));
  }
  function updateJournal(field: keyof EditableContent["journal"], value: string) {
    setData((prev) => ({ ...prev, journal: { ...prev.journal, [field]: value } }));
  }
  function updateContact(field: keyof EditableContent["contact"], value: string) {
    setData((prev) => ({ ...prev, contact: { ...prev.contact, [field]: value } }));
  }
  function updateFooter(field: keyof EditableContent["footer"], value: string) {
    setData((prev) => ({ ...prev, footer: { ...prev.footer, [field]: value } }));
  }
  function updateBusiness(field: keyof EditableContent["business"], value: string) {
    setData((prev) => ({ ...prev, business: { ...prev.business, [field]: value } }));
  }

  const payload = JSON.stringify(data);
  const formId = "editable-content-form";

  return (
    <>
      {/* Holds only the serialized draft — kept as a sibling of the layout
          below (not a flex child of it) so it contributes no gap spacing
          above the sticky bar, and pressing Enter while editing a field
          never triggers a submit. */}
      <form id={formId} action={formAction}>
        <input type="hidden" name="payload" value={payload} readOnly />
      </form>

      <div className="flex flex-col gap-4 pb-10">
        {/* Negative margins cancel the admin shell's own content padding
            (px-4 py-6 lg:px-10 lg:py-8, in admin-shell.tsx) so this bar sits
            flush against the topnav above it and spans full-width, instead
            of floating with a visible gap/inset. */}
        <div className="sticky -top-8 z-10 -mx-4 -mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur lg:-mx-10 lg:-mt-8 lg:px-10">
          <p className="m-0 max-w-140 text-sm text-neutral-500">
            Textele de conținut ale site-ului public, grupate pe pagină. Nu include meniul, butoanele sau
            etichetele de formular. Modificările apar pe site imediat după salvare.
          </p>
          <div className="flex shrink-0 items-center gap-3">
            {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
            {state.status === "success" && <span className="text-xs text-emerald-600">Salvat.</span>}
            <button
              type="submit"
              form={formId}
              disabled={pending}
              className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {pending ? "Se salvează..." : "Salvează"}
            </button>
          </div>
        </div>

        <Section title="Acasă (/)">
          <div>
            <SubLabel>Titlu hero (rânduri)</SubLabel>
            <div className="mt-3 flex flex-col gap-2">
              {data.home.heroTitleLines.map((line, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="flex-1">
                    <ExpandableField
                      label={`Rând ${i + 1}`}
                      value={line}
                      onChange={(v) => updateHeroLine(i, v)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeHeroLine(i)}
                    className="px-1 text-red-600"
                    aria-label="Șterge rândul"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addHeroLine}
                className="self-start rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                + Adaugă rând
              </button>
            </div>
          </div>
          <div>
            <SubLabel>Restul secțiunii</SubLabel>
            <div className="mt-3">
              <SectionFields fields={HOME_FIELDS} value={data.home} onChange={updateHome} />
            </div>
          </div>
        </Section>

        <Section title="Despre (/despre)">
          <SectionFields fields={ABOUT_FIELDS} value={data.about} onChange={updateAbout} />
        </Section>

        <Section title="Portofoliu (/portofoliu)">
          <SectionFields fields={WORK_FIELDS} value={data.work} onChange={updateWork} />
        </Section>

        <Section title="Portofoliu Video (/portofoliu-video)">
          <SectionFields
            fields={VIDEO_PORTFOLIO_FIELDS}
            value={data.videoPortfolio}
            onChange={updateVideoPortfolio}
          />
        </Section>

        <Section title="Foto (/foto)">
          <SectionFields fields={FOTO_FIELDS} value={data.foto} onChange={updateFoto} />
        </Section>

        <Section title="Foto Video (/foto-video)">
          <SectionFields fields={FOTO_VIDEO_FIELDS} value={data.fotoVideo} onChange={updateFotoVideo} />
        </Section>

        <Section title="Jurnal (/jurnal)">
          <SectionFields fields={JOURNAL_FIELDS} value={data.journal} onChange={updateJournal} />
        </Section>

        <Section title="Contact (/contact)">
          <SectionFields fields={CONTACT_FIELDS} value={data.contact} onChange={updateContact} />
        </Section>

        <Section title="Subsol (footer)">
          <SectionFields fields={FOOTER_FIELDS} value={data.footer} onChange={updateFooter} />
        </Section>

        <Section title="Date de contact">
          <SectionFields fields={BUSINESS_FIELDS} value={data.business} onChange={updateBusiness} />
        </Section>
      </div>
    </>
  );
}
