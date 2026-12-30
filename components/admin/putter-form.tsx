"use client";

import { useActionState, useRef, useState } from "react";
import { flushSync, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { deletePutterAction, savePutterAction, type AdminActionState, type ImportedListing } from "@/app/admin/actions";
import { AdminDialog } from "@/components/admin/admin-dialog";
import { EditorToolbar } from "@/components/admin/editor-toolbar";
import { AdminImageManager } from "@/components/admin/image-manager";
import { ImportListingText, type ImportSource } from "@/components/admin/import-listing-text";
import { useUnsavedChanges } from "@/components/admin/use-unsaved-changes";
import { useListingTranslation, type LanguageTab } from "@/components/admin/use-listing-translation";
import type { AdminPutterEditorMessages } from "@/lib/admin-i18n";
import type { AdminImageInput } from "@/lib/images/paths";
import { fieldState, normalizeText, textFieldLimits, translatedLimit, type ListingContent, type TextField } from "@/lib/listing-content";
import { languageNames } from "@/lib/locale-selection";
import type { AdminLocale, CatalogCategory, CategorySpecifications, PutterStatus } from "@/lib/types";

const initialState: AdminActionState = { status: "idle", message: "" };
const statuses: PutterStatus[] = ["available", "reserved", "sold", "display_only", "private"];
const priceModes = ["hidden", "amount", "on_request"] as const;

interface PutterFormData {
  id?: string;
  slug?: string;
  brand?: string;
  model?: string;
  modelFamily?: string | null;
  category?: string | null;
  catalogCategoryId?: string | null;
  categorySpecifications?: CategorySpecifications | null;
  releaseYear?: number | null;
  status?: string;
  headMaterial?: string | null;
  headStyle?: string | null;
  finish?: string | null;
  neckType?: string | null;
  alignmentAid?: string | null;
  lengthInches?: number | null;
  loftDegrees?: number | null;
  lieDegrees?: number | null;
  headWeightGrams?: number | null;
  shaft?: string | null;
  grip?: string | null;
  headcover?: string | null;
  paintFill?: string | null;
  coaStatus?: string | null;
  serialNumber?: string | null;
  conditionScore?: number | null;
  location?: string | null;
  provenanceSummary?: string | null;
  priceMode?: string;
  priceCents?: number | null;
  priceCurrency?: string | null;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isPublished?: boolean;
  content?: ListingContent;
  images?: AdminImageInput[];
}

interface PutterFormProps {
  data?: PutterFormData;
  labels: AdminPutterEditorMessages;
  locale: AdminLocale;
  statusLabels: Record<PutterStatus, string>;
  categories: CatalogCategory[];
  defaultCategoryId: string;
  importSources?: ImportSource[];
  title: string;
  stateLabel: string;
  backLabel: string;
  notice?: string;
  publicHref?: string;
  saved?: boolean;
}

interface InputOptions {
  required?: boolean;
  hidden?: boolean;
  maxLength?: number;
  pattern?: string;
  help?: string;
  type?: "text" | "number" | "date";
  inputMode?: "decimal" | "numeric";
  min?: number;
  max?: number;
  step?: number | "any";
  className?: string;
  placeholder?: string;
}

interface TextOptions {
  required?: boolean;
  help?: string;
  placeholder?: string;
  className?: string;
  rows?: number;
}

function RequiredMark() {
  return <span className="admin-required-mark" aria-hidden="true">*</span>;
}

function SaveButton({ labels, disabled, onClick }: { labels: AdminPutterEditorMessages; disabled: boolean; onClick: () => void }) {
  const status = useFormStatus();
  return <button className="admin-primary" type="submit" disabled={disabled || status.pending} onClick={onClick}>{status.pending ? labels.saving : labels.save}</button>;
}

function amountFromCents(cents?: number | null) {
  if (cents === null || cents === undefined) return "";
  return String(cents / 100);
}

export function PutterForm({ data = {}, labels, locale, statusLabels, categories, defaultCategoryId, importSources = [], title, stateLabel, backLabel, notice, publicHref, saved = false }: PutterFormProps) {
  const [state, action] = useActionState(savePutterAction, initialState);
  const [selectedCategoryId, setSelectedCategoryId] = useState(data.catalogCategoryId ?? defaultCategoryId);
  const [priceMode, setPriceMode] = useState(data.priceMode ?? "hidden");
  const [brand, setBrand] = useState(data.brand ?? "");
  const [showOptional, setShowOptional] = useState(Boolean(data.id));
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const { leavingTo, stay } = useUnsavedChanges(formRef);
  const [deleting, setDeleting] = useState(false);
  const [showSaved, setShowSaved] = useState(saved);
  const selectedCategorySlug = categories.find((category) => category.id === selectedCategoryId)?.slug ?? "additional";
  const listing = useListingTranslation(data.content, brand, selectedCategorySlug);
  const { tab } = listing;
  const showAmount = priceMode === "amount";

  // Every language uses the same fields in the same places, so keep the field
  // being reviewed where it is on screen when the language changes.
  function keepPosition(change: () => void) {
    const anchor = [...formRef.current?.querySelectorAll<HTMLElement>("[data-field]") ?? []].find((field) => field.getBoundingClientRect().bottom > 150);
    const top = anchor?.getBoundingClientRect().top ?? 0;
    flushSync(change);
    if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: "instant" });
  }
  function selectTab(next: LanguageTab) {
    keepPosition(() => {
      listing.setTab(next);
      if (next !== "original" && listing.hasSpecifications) setShowOptional(true);
    });
  }
  function translate() {
    setShowSaved(false);
    keepPosition(() => {
      if (listing.hasSpecifications) setShowOptional(true);
      void listing.translate();
    });
  }
  function importText(imported: ImportedListing) {
    const previous = { brand, categoryId: selectedCategoryId, content: { original: listing.original, translations: listing.translations } };
    setBrand(imported.brand);
    if (categories.some((category) => category.id === imported.catalogCategoryId)) setSelectedCategoryId(imported.catalogCategoryId!);
    listing.replace(imported.content);
    return () => {
      setBrand(previous.brand);
      setSelectedCategoryId(previous.categoryId);
      listing.replace(previous.content);
    };
  }

  // Shows the owner's text or the selected translation. The original is always submitted.
  const text = (field: TextField, label: string, options: TextOptions = {}) => {
    const isOriginal = tab === "original";
    const translation = isOriginal ? undefined : listing.translations[tab];
    const source = normalizeText(listing.source[field]);
    const translationState = isOriginal ? "current" : fieldState(source, translation, field);
    const waiting = !isOriginal && listing.languages[tab].running && listing.languages[tab].pending.includes(field);
    const error = state.errors?.[field];
    const shared = {
      "data-field": field,
      name: isOriginal ? field : undefined,
      value: (isOriginal ? listing.original[field] : translation?.text[field]) ?? "",
      onChange: (event: { target: { value: string } }) => listing.edit(field, event.target.value),
      required: isOriginal && options.required,
      maxLength: isOriginal ? textFieldLimits[field] : translatedLimit(field),
      placeholder: isOriginal ? options.placeholder : waiting ? labels.languages.waiting : undefined,
      lang: isOriginal ? undefined : tab,
      "aria-invalid": Boolean(error),
      "aria-busy": waiting || undefined,
    };
    return <div className={`admin-text-field ${options.className ?? ""}`} data-state={translationState}>
      <label>
        <span>{label}{options.required && <RequiredMark />}</span>
        {options.rows ? <textarea {...shared} rows={options.rows} /> : <input {...shared} type="text" pattern={isOriginal && options.required ? ".*\\S.*" : undefined} />}
      </label>
      {!isOriginal && <input type="hidden" name={field} value={listing.original[field] ?? ""} />}
      {!isOriginal && source ? <p className="admin-source-text"><b>{labels.languages.original}</b> {source}</p> : null}
      {translationState === "outdated" && !waiting ? <p className="admin-outdated-text">{source ? labels.languages.outdated : labels.languages.removed}
        {source ? <button type="button" onClick={() => listing.edit(field, translation?.text[field] ?? "")}>{labels.languages.keep}</button> : null}
      </p> : null}
      {isOriginal && options.help ? <small className="admin-field-help">{options.help}</small> : null}
      {error ? <small className="admin-field-error">{error}</small> : null}
    </div>;
  };
  const input = (name: string, label: string, defaultValue?: string | number | null, options: InputOptions = {}) => <label className={options.className} hidden={options.hidden}>
    <span>{label}{options.required && <RequiredMark />}</span>
    <input
      name={name}
      defaultValue={defaultValue ?? ""}
      required={options.required}
      maxLength={options.maxLength}
      pattern={options.pattern}
      type={options.type ?? "text"}
      inputMode={options.inputMode}
      min={options.min}
      max={options.max}
      step={options.step}
      placeholder={options.placeholder}
      aria-invalid={Boolean(state.errors?.[name])}
    />
    {options.help ? <small className="admin-field-help">{options.help}</small> : null}
    {state.errors?.[name] ? <small className="admin-field-error">{state.errors[name]}</small> : null}
  </label>;
  const textarea = (name: string, label: string, defaultValue?: string | null, className?: string, rows = 4) => <label className={className}>
    <span>{label}</span>
    <textarea name={name} defaultValue={defaultValue ?? ""} rows={rows} aria-invalid={Boolean(state.errors?.[name])} />
    {state.errors?.[name] ? <small className="admin-field-error">{state.errors[name]}</small> : null}
  </label>;
  const categorySpecs = data.categorySpecifications ?? {};
  return <>
  <form className="admin-form admin-putter-form" onChange={() => setShowSaved(false)} ref={formRef} action={action} lang={locale} onReset={(event) => event.preventDefault()}>
    <input type="hidden" name="adminLocale" value={locale} />
    {data.id ? <input type="hidden" name="id" value={data.id} /> : null}
    <input type="hidden" name="translationsJson" value={JSON.stringify(listing.translations)} />
    <EditorToolbar
      title={title} state={stateLabel} backLabel={backLabel} saved={showSaved} record={data.id ? { id: data.id, publicHref } : undefined}
      tab={tab} languages={listing.languages} problem={listing.problem} isTranslating={listing.isTranslating}
      hasText={Boolean(normalizeText(listing.source.title))} labels={labels}
      onSelect={selectTab} onTranslate={translate} onStop={listing.stop} onDelete={() => setDeleting(true)}
    >
      {/* Required fields can only be checked by the browser while the original is on screen. */}
      <SaveButton labels={labels} disabled={listing.isTranslating} onClick={() => { if (!normalizeText(listing.original.model)) flushSync(() => listing.setTab("original")); }} />
    </EditorToolbar>
    {notice ? <p className="admin-alert">{notice}</p> : null}
    {importSources.length ? <ImportListingText sources={importSources} labels={labels.importText} onImport={importText} /> : null}
    {state.message ? <p className={`admin-alert ${state.status}`} role="alert" aria-live="polite">{state.message}</p> : null}

    <div className="admin-editor-columns">
    <div className="admin-editor-main">
    <fieldset>
      <legend>{labels.identity}</legend>
      <p className="admin-fieldset-intro"><RequiredMark /> {labels.identityIntro}</p>
      <div className="admin-form-grid">
        <label>
          <span>{labels.catalogCategory}<RequiredMark /></span>
          <select name="catalogCategoryId" value={selectedCategoryId} onChange={(event) => setSelectedCategoryId(event.target.value)} required aria-invalid={Boolean(state.errors?.catalogCategoryId)}>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name[locale]}</option>)}
          </select>
          {state.errors?.catalogCategoryId && <small className="admin-field-error">{state.errors.catalogCategoryId}</small>}
        </label>
        <label>
          <span>{labels.brand}<RequiredMark /></span>
          <input name="brand" value={brand} onChange={(event) => setBrand(event.target.value)} required maxLength={100} pattern=".*\S.*" aria-invalid={Boolean(state.errors?.brand)} />
          {state.errors?.brand ? <small className="admin-field-error">{state.errors.brand}</small> : null}
        </label>
        {text("model", labels.model, { required: true })}
      </div>
    </fieldset>

    <fieldset>
      <legend>{labels.localizedContent}{tab === "original" ? null : <> · <span lang={tab}>{languageNames[tab]}</span></>}</legend>
      <p className="admin-fieldset-intro">{labels.localizedContentIntro}</p>
      <div className="admin-form-grid">
        {text("title", labels.title, { className: "admin-span-2", help: labels.titleHelp })}
        {text("subtitle", labels.subtitle)}
        {text("overview", labels.overview, { className: "admin-span-3", rows: 5 })}
      </div>
      <div className="admin-form-grid admin-text-pairs">
        {text("collectorNotes", labels.collectorNotes, { rows: 2 })}
        {text("conditionNotes", labels.conditionNotes, { rows: 2 })}
        {text("provenanceText", labels.provenanceText, { rows: 2 })}
        {text("includedItems", labels.includedItems, { rows: 2 })}
        {text("seoTitle", labels.seoTitle, { rows: 2 })}
        {text("seoDescription", labels.seoDescription, { rows: 2 })}
      </div>
    </fieldset>

    <AdminImageManager initialImages={data.images} labels={labels.photography} saveResult={state} />

    <details className="admin-optional-fields" open={showOptional} onToggle={(event) => setShowOptional(event.currentTarget.open)}>
      <summary>{labels.optionalDetails}</summary>
      <div className="admin-form-grid">
        {text("modelFamily", labels.modelFamily, { help: labels.modelFamilyHelp })}
        {text("category", labels.category)}
        {input("releaseYear", labels.releaseYear, data.releaseYear, { type: "number", inputMode: "numeric", min: 1900, max: 2100 })}
      </div>

      {selectedCategorySlug === "putters" ? <fieldset>
        <legend>{labels.playingSpecifications}</legend>
        <p className="admin-fieldset-intro">{labels.playingSpecificationsIntro}</p>
        <div className="admin-form-grid">
          {text("headStyle", labels.headStyle, { placeholder: labels.examples.headStyle })}
          {text("headMaterial", labels.headMaterial, { placeholder: labels.examples.headMaterial })}
          {text("finish", labels.finish, { placeholder: labels.examples.finish })}
          {text("neckType", labels.neckType, { placeholder: labels.examples.neckType })}
          {text("alignmentAid", labels.alignmentAid, { placeholder: labels.examples.alignmentAid })}
          {input("headWeightGrams", labels.headWeightGrams, data.headWeightGrams, { type: "number", inputMode: "numeric", min: 100, max: 1000, step: 1 })}
          {input("lengthInches", labels.lengthInches, data.lengthInches, { type: "number", inputMode: "decimal", min: 20, max: 60, step: 0.25 })}
          {input("loftDegrees", labels.loftDegrees, data.loftDegrees, { type: "number", inputMode: "decimal", min: -10, max: 20, step: 0.25 })}
          {input("lieDegrees", labels.lieDegrees, data.lieDegrees, { type: "number", inputMode: "decimal", min: 40, max: 90, step: 0.25 })}
          {text("shaft", labels.shaft)}
          {text("grip", labels.grip, { className: "admin-span-2" })}
          {text("headcover", labels.headcover, { className: "admin-span-2" })}
          {text("paintFill", labels.paintFill)}
        </div>
      </fieldset> : <fieldset className="admin-category-specifications" data-category={selectedCategorySlug}>
        <legend>{selectedCategorySlug === "headcovers" ? labels.categoryFields.sections.headcovers.title : selectedCategorySlug === "golf-bags" ? labels.categoryFields.sections.golfBags.title : selectedCategorySlug === "accessories" ? labels.categoryFields.sections.accessories.title : labels.categoryFields.sections.additional.title}</legend>
        <p className="admin-fieldset-intro">{selectedCategorySlug === "headcovers" ? labels.categoryFields.sections.headcovers.intro : selectedCategorySlug === "golf-bags" ? labels.categoryFields.sections.golfBags.intro : selectedCategorySlug === "accessories" ? labels.categoryFields.sections.accessories.intro : labels.categoryFields.sections.additional.intro}</p>
        <div className="admin-form-grid">
          {input("productCode", labels.categoryFields.productCode, categorySpecs.productCode)}
          {input("releaseDate", labels.categoryFields.releaseDate, categorySpecs.releaseDate, { type: "date" })}
          {text("releaseEvent", labels.categoryFields.releaseEvent, { placeholder: labels.categoryFields.examples.releaseEvent })}
          {text("edition", labels.categoryFields.edition, { placeholder: labels.categoryFields.examples.edition })}
          {text("material", labels.categoryFields.material, { placeholder: labels.categoryFields.examples.material })}
          {text("colorway", labels.categoryFields.colorway, { placeholder: labels.categoryFields.examples.colorway })}
          {selectedCategorySlug === "headcovers" ? <>
            {text("headcoverFit", labels.categoryFields.headcoverFit, { placeholder: labels.categoryFields.examples.headcoverFit })}
            {text("handedness", labels.categoryFields.handedness)}
            {text("closureType", labels.categoryFields.closureType)}
          </> : null}
          {selectedCategorySlug === "golf-bags" ? <>
            {text("bagType", labels.categoryFields.bagType, { placeholder: labels.categoryFields.examples.bagType })}
            {text("dividerTop", labels.categoryFields.dividerTop)}
            {text("strapSystem", labels.categoryFields.strapSystem)}
            {input("pocketCount", labels.categoryFields.pocketCount, categorySpecs.pocketCount, { type: "number", inputMode: "numeric", min: 0, max: 50, step: 1 })}
            {input("weightPounds", labels.categoryFields.weightPounds, categorySpecs.weightPounds, { type: "number", inputMode: "decimal", min: 0, max: 50, step: 0.1 })}
            {text("featureSummary", labels.categoryFields.featureSummary, { className: "admin-span-3", rows: 4 })}
          </> : null}
          {selectedCategorySlug === "accessories" ? <>
            {text("accessoryType", labels.categoryFields.accessoryType, { placeholder: labels.categoryFields.examples.accessoryType })}
            {text("dimensions", labels.categoryFields.dimensions)}
            {input("weightGrams", labels.categoryFields.weightGrams, categorySpecs.weightGrams, { type: "number", inputMode: "decimal", min: 0, max: 10000, step: 0.1 })}
            {text("galleryOrigin", labels.categoryFields.galleryOrigin, { placeholder: labels.categoryFields.examples.galleryOrigin, className: "admin-span-2" })}
          </> : null}
          {!["headcovers", "golf-bags", "accessories"].includes(selectedCategorySlug) ? <>
            {text("dimensions", labels.categoryFields.dimensions)}
            {input("weightGrams", labels.categoryFields.weightGrams, categorySpecs.weightGrams, { type: "number", inputMode: "decimal", min: 0, max: 10000, step: 0.1 })}
          </> : null}
        </div>
      </fieldset>}

      <fieldset>
        <legend>{labels.collectorDetails}</legend>
        <p className="admin-fieldset-intro">{labels.collectorDetailsIntro}</p>
        <div className="admin-form-grid">
          {text("coaStatus", labels.coaStatus, { help: labels.coaHelp })}
          {input("serialNumber", labels.serialNumber, data.serialNumber)}
          {input("conditionScore", labels.conditionScore, data.conditionScore, { type: "number", inputMode: "decimal", min: 0, max: 10, step: 0.1 })}
          {text("location", labels.location)}
          {textarea("provenanceSummary", labels.provenanceSummary, data.provenanceSummary, "admin-span-3", 3)}
        </div>
      </fieldset>
    </details>
    </div>

    <fieldset className="admin-editor-side">
      <legend>{labels.catalogueState}</legend>
      <p className="admin-fieldset-intro">{labels.catalogueStateIntro}</p>
      <div className="admin-form-grid admin-pricing-grid">
        <label><span>{labels.status}</span><select name="status" defaultValue={data.status ?? "private"}>{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label>
        <label><span>{labels.priceMode}</span><select name="priceMode" value={priceMode} onChange={(event) => setPriceMode(event.target.value)}>{priceModes.map((mode) => <option key={mode} value={mode}>{labels.priceModes[mode]}</option>)}</select></label>
        {input("priceAmount", labels.priceAmount, amountFromCents(data.priceCents), {
          required: showAmount, hidden: !showAmount, pattern: showAmount ? "[0-9]{1,8}(?:[.][0-9]{1,2})?" : undefined,
          inputMode: "decimal", help: labels.priceAmountHelp, placeholder: "35000",
        })}
        {input("priceCurrency", labels.currency, data.priceCurrency ?? "HKD", {
          hidden: !showAmount, maxLength: 3, pattern: showAmount ? "[A-Za-z]{3}" : undefined,
          help: labels.currencyHelp, placeholder: "HKD",
        })}
      </div>
      <div className="admin-checks">
        <label className="admin-check-card"><input type="checkbox" name="isNewArrival" defaultChecked={data.isNewArrival} /><span><strong>{labels.newArrival}</strong><small>{labels.newArrivalHelp}</small></span></label>
        <label className="admin-check-card"><input type="checkbox" name="isFeatured" defaultChecked={data.isFeatured} /><span><strong>{labels.featured}</strong><small>{labels.featuredHelp}</small></span></label>
        <label className="admin-check-card"><input type="checkbox" name="isPublished" defaultChecked={data.isPublished} /><span><strong>{labels.published}</strong><small>{labels.publishedHelp}</small></span></label>
      </div>
    </fieldset>

    </div>
  </form>
  <AdminDialog open={leavingTo !== null} title={labels.toolbar.leaveTitle} onClose={stay}>
    <p>{labels.toolbar.leaveIntro}</p>
    <div className="admin-dialog-actions">
      <button className="admin-secondary" type="button" onClick={() => { const href = leavingTo!; stay(); router.push(href); }}>{labels.toolbar.leave}</button>
      <button className="admin-primary" type="button" autoFocus onClick={stay}>{labels.toolbar.stay}</button>
    </div>
  </AdminDialog>
  {data.id && data.slug ? <AdminDialog open={deleting} title={labels.actions.deleteTitle} onClose={() => setDeleting(false)}>
    <p><strong>{title}</strong></p>
    <p>{labels.actions.deleteIntro}</p>
    <form action={deletePutterAction}>
      <input type="hidden" name="id" value={data.id} />
      <input type="hidden" name="slug" value={data.slug} />
      {/* Only a published listing needs an explicit confirmation before it can be deleted. */}
      {data.isPublished
        ? <label className="admin-dialog-check"><input type="checkbox" name="confirmation" value={data.slug} required /><span>{labels.actions.confirmationLabel}</span></label>
        : <input type="hidden" name="confirmation" value={data.slug} />}
      <div className="admin-dialog-actions">
        <button className="admin-secondary" type="button" onClick={() => setDeleting(false)}>{labels.toolbar.stay}</button>
        <button className="admin-danger" type="submit">{labels.actions.delete}</button>
      </div>
    </form>
  </AdminDialog> : null}
  </>;
}
