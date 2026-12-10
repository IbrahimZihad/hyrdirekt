"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { AMENITIES, CATEGORIES, CITIES, UTILITIES } from "@/lib/categories";
import { formatNumber } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import type { CategoryKey, Lang, Listing } from "@/types";

interface ImageItem {
  url: string;
  alt: string;
}

const STEP_TITLES = ["progress1", "progress2", "progress3"] as const;

async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxSide = 1600;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 1_500_000) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );
    if (!blob || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, "") || "bild";
    return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function CreateListingForm({
  lang,
  defaultContact,
  initial,
  mode = "create",
}: {
  lang: Lang;
  defaultContact?: { name?: string; email?: string; phone?: string | null };
  initial?: Listing;
  mode?: "create" | "edit";
}) {
  const dict = getDict(lang);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ slug: string; message: string } | null>(null);

  const [category, setCategory] = useState<CategoryKey | "">(initial?.category ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [district, setDistrict] = useState(initial?.district ?? "");
  const [region, setRegion] = useState(initial?.region ?? "");
  const [postalCode, setPostalCode] = useState(initial?.postalCode ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [rent, setRent] = useState(initial ? String(initial.rent) : "");
  const [size, setSize] = useState(initial ? String(initial.size) : "");
  const [rooms, setRooms] = useState(initial?.rooms ? String(initial.rooms) : "");
  const [floor, setFloor] = useState(initial?.floor ?? "");
  const [moveIn, setMoveIn] = useState(
    initial && initial.moveIn !== "omgaende" ? "datum" : "omgaende",
  );
  const [specificMoveIn, setSpecificMoveIn] = useState(
    initial && initial.moveIn !== "omgaende" ? initial.moveIn.slice(0, 10) : "",
  );
  const [leaseType, setLeaseType] = useState(initial?.leaseType ?? "first");
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities ?? []);
  const [utilities, setUtilities] = useState<string[]>(initial?.utilities ?? ["varme", "vatten"]);
  const [vatNote, setVatNote] = useState(initial?.vatNote ?? "");
  const [images, setImages] = useState<ImageItem[]>(
    initial ? initial.images.map((img) => ({ url: img.url, alt: img.alt })) : [],
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [contactName, setContactName] = useState(initial?.contactName ?? defaultContact?.name ?? "");
  const [contactPhone, setContactPhone] = useState(initial?.contactPhone ?? defaultContact?.phone ?? "");
  const [contactEmail, setContactEmail] = useState(initial?.contactEmail ?? defaultContact?.email ?? "");
  const [contactMethod, setContactMethod] = useState<"phone" | "email" | "whatsapp">(
    initial?.contactMethod ?? "phone",
  );
  const [gdpr, setGdpr] = useState(mode === "edit");

  const selectedCategory = useMemo(
    () => CATEGORIES.find((c) => c.key === category),
    [category],
  );
  const isCommercial = selectedCategory?.commercial ?? false;

  function toggle(list: string[], setList: (v: string[]) => void, key: string) {
    setList(list.includes(key) ? list.filter((x) => x !== key) : [...list, key]);
  }

  function validateStep(current: number): boolean {
    const next: Record<string, string> = {};
    if (current === 0) {
      if (!category) next.category = lang === "sv" ? "Välj en kategori." : "Choose a category.";
      if (city.trim().length < 2) next.city = lang === "sv" ? "Ange stad." : "Enter a city.";
      if (region.trim().length < 2) next.region = lang === "sv" ? "Ange län." : "Enter a county.";
      if (!/^\d{3}\s?\d{2}$/.test(postalCode.trim()))
        next.postalCode = lang === "sv" ? "Ange postnummer, t.ex. 113 22." : "Enter a Swedish postal code.";
      if (address.trim().length < 3) next.address = lang === "sv" ? "Ange gatuadress." : "Enter a street address.";
    }
    if (current === 1) {
      if (title.trim().length < 8)
        next.title = lang === "sv" ? "Rubriken måste vara minst 8 tecken." : "Headline must be at least 8 characters.";
      if (description.trim().length < 40)
        next.description =
          lang === "sv" ? "Beskrivningen måste vara minst 40 tecken." : "Description must be at least 40 characters.";
      if (!rent || Number(rent) <= 0) next.rent = lang === "sv" ? "Ange hyra." : "Enter rent.";
      if (!size || Number(size) <= 0) next.size = lang === "sv" ? "Ange yta." : "Enter size.";
      if (images.length < 1)
        next.images = lang === "sv" ? "Ladda upp minst en bild." : "Upload at least one photo.";
      if (moveIn === "datum" && !specificMoveIn)
        next.moveIn = lang === "sv" ? "Välj inflyttsdatum." : "Choose a move-in date.";
    }
    if (current === 2) {
      if (contactName.trim().length < 2) next.contactName = lang === "sv" ? "Ange namn." : "Enter a name.";
      if (contactPhone.trim().length < 6)
        next.contactPhone = lang === "sv" ? "Ange telefonnummer." : "Enter a phone number.";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactEmail))
        next.contactEmail = lang === "sv" ? "Ange en giltig e-postadress." : "Enter a valid email address.";
      if (!gdpr)
        next.gdpr =
          lang === "sv" ? "Du måste godkänna GDPR-villkoren." : "You must accept the GDPR terms.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(2, s + 1));
  }

  function goBack() {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      const remaining = 12 - images.length;
      const list = Array.from(files).slice(0, Math.max(0, remaining));
      for (const file of list) {
        if (file.size > 8 * 1024 * 1024) {
          setUploadError(lang === "sv" ? `${file.name} är större än 8 MB.` : `${file.name} is larger than 8 MB.`);
          continue;
        }
        const compressed = await compressImage(file);
        const form = new FormData();
        form.append("file", compressed);
        const res = await fetch("/api/upload", { method: "POST", body: form });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          setUploadError(json.error ?? (lang === "sv" ? "Uppladdningen misslyckades." : "Upload failed."));
          continue;
        }
        const json = (await res.json()) as { url: string };
        setImages((current) => [
          ...current,
          { url: json.url, alt: title || (lang === "sv" ? "Bild av bostaden" : "Photo of the property") },
        ]);
      }
    } catch {
      setUploadError(lang === "sv" ? "Uppladdningen misslyckades." : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function submit() {
    if (!validateStep(2)) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        city: city.trim(),
        district: district.trim(),
        region: region.trim(),
        postalCode: postalCode.trim(),
        address: address.trim(),
        rent: Number(rent),
        size: Number(size),
        rooms: rooms ? Number(rooms) : null,
        floor: floor.trim(),
        moveIn: moveIn === "datum" ? specificMoveIn : "omgaende",
        leaseType,
        amenities,
        utilities,
        vatNote: isCommercial ? vatNote.trim() : "",
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        contactMethod,
        gdpr: true,
        images: images.map((img) => ({
          url: img.url,
          alt: img.alt || `${title} – ${city}`,
        })),
      };
      const res = await fetch(
        mode === "edit" && initial ? `/api/listings/${initial.id}` : "/api/listings",
        {
          method: mode === "edit" && initial ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        fields?: Record<string, string>;
        slug?: string;
        message?: string;
        loginRequired?: boolean;
      };
      if (res.status === 401) {
        router.push("/logga-in?next=/skapa-annons");
        return;
      }
      if (!res.ok) {
        setSubmitError(json.error ?? dict.create.error);
        setErrors(json.fields ?? {});
        return;
      }
      setSuccess({
        slug: json.slug ?? initial?.slug ?? "",
        message:
          mode === "edit"
            ? dict.dashboard.saved
            : json.message ??
              (lang === "sv"
                ? "Din annons har skickats in och granskas av en moderator."
                : "Your listing has been submitted for moderation."),
      });
    } catch {
      setSubmitError(lang === "sv" ? "Nätverksfel. Försök igen." : "Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto bg-surface-container-lowest border border-outline-variant rounded-md p-6 md:p-8 flex flex-col gap-4 text-center items-center">
        <span className="material-symbols-outlined text-success text-[48px]" aria-hidden="true">
          check_circle
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          {mode === "edit"
            ? lang === "sv"
              ? "Ändringarna har sparats"
              : "Your changes have been saved"
            : lang === "sv"
              ? "Tack – annonsen är inskickad!"
              : "Thanks – your listing is submitted!"}
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">{success.message}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/mina-annonser"
            className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg"
          >
            {dict.nav.dashboard}
          </Link>
          <Link
            href="/annonser"
            className="px-4 py-2 rounded border border-outline-variant text-on-surface font-label text-label-lg"
          >
            {dict.nav.all}
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "min-h-[44px] w-full rounded border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface focus:border-primary focus:ring-primary";
  const labelClass = "font-label text-label-md text-on-surface";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 flex flex-col gap-5">
        {/* Progress */}
        <ol className="grid grid-cols-3 gap-2" aria-label={lang === "sv" ? "Steg" : "Steps"}>
          {STEP_TITLES.map((key, index) => {
            const active = index === step;
            const complete = index < step;
            return (
              <li key={key} className="flex flex-col gap-1.5">
                <span
                  className={`h-1.5 rounded-full ${
                    active || complete ? "bg-primary" : "bg-surface-container"
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`font-label text-label-sm flex items-center gap-1 ${
                    active ? "text-primary" : complete ? "text-on-surface" : "text-on-surface-variant"
                  }`}
                >
                  <span className="tabular-nums">{index + 1}.</span> {dict.create[key]}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 md:p-6 flex flex-col gap-5">
          {step === 0 ? (
            <>
              <fieldset className="flex flex-col gap-2">
                <legend className="font-headline text-title-lg text-on-surface mb-1">
                  {dict.create.categoryTitle}
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => {
                        setCategory(cat.key);
                        if (cat.commercial && ["first", "second", "short"].includes(leaseType)) {
                          setLeaseType("commercial");
                        } else if (!cat.commercial && leaseType === "commercial") {
                          setLeaseType("first");
                        }
                      }}
                      aria-pressed={category === cat.key}
                      className={`flex flex-col items-start gap-1.5 p-3 rounded border text-left transition-colors ${
                        category === cat.key
                          ? "border-primary bg-primary-container"
                          : "border-outline-variant bg-surface-container-lowest hover:border-primary"
                      }`}
                    >
                      <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
                        {cat.icon}
                      </span>
                      <span className="font-label text-label-md text-on-surface">{cat[lang === "sv" ? "sv" : "en"]}</span>
                    </button>
                  ))}
                </div>
                {errors.category ? <span className="font-body text-label-sm text-error">{errors.category}</span> : null}
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.cityLabel}</span>
                  <input
                    type="text"
                    list="create-cities"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      const match = CITIES.find((c) => c.sv.toLowerCase() === e.target.value.toLowerCase());
                      if (match) setRegion(match.region);
                    }}
                    placeholder={dict.create.cityPlaceholder}
                    className={inputClass}
                  />
                  <datalist id="create-cities">
                    {CITIES.map((c) => (
                      <option key={c.sv} value={c.sv} />
                    ))}
                  </datalist>
                  {errors.city ? <span className="font-body text-label-sm text-error">{errors.city}</span> : null}
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.regionLabel}</span>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Stockholms län"
                    className={inputClass}
                  />
                  {errors.region ? <span className="font-body text-label-sm text-error">{errors.region}</span> : null}
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.districtLabel}</span>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Södermalm"
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.postalLabel}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="118 46"
                    className={inputClass}
                  />
                  {errors.postalCode ? (
                    <span className="font-body text-label-sm text-error">{errors.postalCode}</span>
                  ) : null}
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className={labelClass}>{dict.create.addressLabel}</span>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Katarina Bangata 21"
                    className={inputClass}
                  />
                  {errors.address ? <span className="font-body text-label-sm text-error">{errors.address}</span> : null}
                </label>
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.titleLabel}</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={dict.create.titlePlaceholder}
                    maxLength={120}
                    className={inputClass}
                  />
                  <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    {title.length}/120
                  </span>
                  {errors.title ? <span className="font-body text-label-sm text-error">{errors.title}</span> : null}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.descriptionLabel}</span>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={dict.create.descriptionPlaceholder}
                    rows={6}
                    maxLength={6000}
                    className="rounded border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface focus:border-primary focus:ring-primary"
                  />
                  <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    {description.length}/6000
                  </span>
                  {errors.description ? (
                    <span className="font-body text-label-sm text-error">{errors.description}</span>
                  ) : null}
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>{dict.create.rentLabel}</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={rent}
                      onChange={(e) => setRent(e.target.value)}
                      placeholder="14500"
                      className={`${inputClass} tabular-nums`}
                    />
                    {errors.rent ? <span className="font-body text-label-sm text-error">{errors.rent}</span> : null}
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>{dict.create.sizeLabel}</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      placeholder="78"
                      className={`${inputClass} tabular-nums`}
                    />
                    {errors.size ? <span className="font-body text-label-sm text-error">{errors.size}</span> : null}
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>
                      {dict.create.roomsLabel} <span className="text-on-surface-variant">({dict.common.optional})</span>
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={rooms}
                      onChange={(e) => setRooms(e.target.value)}
                      placeholder="3"
                      className={`${inputClass} tabular-nums`}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>
                      {dict.create.floorLabel} <span className="text-on-surface-variant">({dict.common.optional})</span>
                    </span>
                    <input
                      type="text"
                      value={floor}
                      onChange={(e) => setFloor(e.target.value)}
                      placeholder="3"
                      className={inputClass}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className={labelClass}>{dict.create.moveInLabel}</span>
                    <div className="flex flex-wrap items-center gap-3 min-h-[44px]">
                      <label className="inline-flex items-center gap-2 font-body text-body-md">
                        <input
                          type="radio"
                          name="moveInMode"
                          checked={moveIn === "omgaende"}
                          onChange={() => setMoveIn("omgaende")}
                          className="text-primary focus:ring-primary"
                        />
                        {dict.create.moveInImmediately}
                      </label>
                      <label className="inline-flex items-center gap-2 font-body text-body-md">
                        <input
                          type="radio"
                          name="moveInMode"
                          checked={moveIn === "datum"}
                          onChange={() => setMoveIn("datum")}
                          className="text-primary focus:ring-primary"
                        />
                        {lang === "sv" ? "Datum" : "Date"}
                      </label>
                    </div>
                    {moveIn === "datum" ? (
                      <input
                        type="date"
                        value={specificMoveIn}
                        onChange={(e) => setSpecificMoveIn(e.target.value)}
                        className={inputClass}
                      />
                    ) : null}
                    {errors.moveIn ? <span className="font-body text-label-sm text-error">{errors.moveIn}</span> : null}
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>{dict.create.leaseLabel}</span>
                    <select
                      value={leaseType}
                      onChange={(e) => setLeaseType(e.target.value)}
                      className={inputClass}
                    >
                      {isCommercial ? (
                        <option value="commercial">{dict.create.leaseCommercial}</option>
                      ) : (
                        <>
                          <option value="first">{dict.create.leaseFirst}</option>
                          <option value="second">{dict.create.leaseSecond}</option>
                          <option value="short">{dict.create.leaseShort}</option>
                        </>
                      )}
                    </select>
                  </label>
                </div>

                <fieldset className="flex flex-col gap-2">
                  <legend className={labelClass}>{dict.create.amenitiesLabel}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {AMENITIES.map((amenity) => (
                      <button
                        key={amenity.key}
                        type="button"
                        onClick={() => toggle(amenities, setAmenities, amenity.key)}
                        aria-pressed={amenities.includes(amenity.key)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-label-md transition-colors ${
                          amenities.includes(amenity.key)
                            ? "border-primary bg-primary-container text-on-primary-container"
                            : "border-outline-variant text-on-surface-variant hover:border-primary"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {amenity.icon}
                        </span>
                        {amenity[lang]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="flex flex-col gap-2">
                  <legend className={labelClass}>{dict.create.utilitiesLabel}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {UTILITIES.map((utility) => (
                      <button
                        key={utility.key}
                        type="button"
                        onClick={() => toggle(utilities, setUtilities, utility.key)}
                        aria-pressed={utilities.includes(utility.key)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-label-md transition-colors ${
                          utilities.includes(utility.key)
                            ? "border-primary bg-primary-container text-on-primary-container"
                            : "border-outline-variant text-on-surface-variant hover:border-primary"
                        }`}
                      >
                        {utility[lang]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {isCommercial ? (
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>{dict.create.vatLabel}</span>
                    <input
                      type="text"
                      value={vatNote}
                      onChange={(e) => setVatNote(e.target.value)}
                      placeholder={dict.create.vatPlaceholder}
                      className={inputClass}
                    />
                  </label>
                ) : null}

                <div className="flex flex-col gap-2">
                  <span className={labelClass}>{dict.create.photosTitle}</span>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      void handleFiles(e.dataTransfer.files);
                    }}
                    className="rounded-md border-2 border-dashed border-outline-variant bg-surface-container-low px-4 py-8 flex flex-col items-center text-center gap-2 cursor-pointer hover:border-primary"
                  >
                    <span className="material-symbols-outlined text-primary text-[32px]" aria-hidden="true">
                      add_photo_alternate
                    </span>
                    <span className="font-label text-label-lg text-on-surface">{dict.create.photosHint}</span>
                    <span className="font-body text-label-sm text-on-surface-variant">{dict.create.photosSpec}</span>
                    {uploading ? (
                      <span className="font-label text-label-md text-primary">
                        {lang === "sv" ? "Laddar upp…" : "Uploading…"}
                      </span>
                    ) : null}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    hidden
                    onChange={(e) => void handleFiles(e.target.files)}
                  />
                  {uploadError ? <span className="font-body text-label-sm text-error">{uploadError}</span> : null}
                  {errors.images ? <span className="font-body text-label-sm text-error">{errors.images}</span> : null}

                  {images.length > 0 ? (
                    <ul className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-1">
                      {images.map((image, index) => (
                        <li key={image.url} className="relative aspect-square rounded overflow-hidden border border-outline-variant group">
                          <Image src={image.url} alt={image.alt} fill sizes="120px" className="object-cover" />
                          {index === 0 ? (
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-secondary text-on-secondary font-label text-[10px]">
                              {dict.create.cover}
                            </span>
                          ) : null}
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-dark-slate/70 p-1">
                            {index > 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setImages((current) => {
                                    const next = [...current];
                                    const [item] = next.splice(index, 1);
                                    next.unshift(item);
                                    return next;
                                  })
                                }
                                aria-label={dict.create.cover}
                                className="w-7 h-7 rounded text-on-dark-slate hover:bg-white/20 flex items-center justify-center"
                              >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                  star
                                </span>
                              </button>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={() => setImages((current) => current.filter((x) => x.url !== image.url))}
                              aria-label={dict.common.delete}
                              className="w-7 h-7 rounded text-on-dark-slate hover:bg-error/70 flex items-center justify-center"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-on-surface">{dict.create.contactTitle}</h2>
                <p className="font-body text-body-md text-on-surface-variant">{dict.create.contactHint}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.contactName}</span>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    autoComplete="name"
                    className={inputClass}
                  />
                  {errors.contactName ? (
                    <span className="font-body text-label-sm text-error">{errors.contactName}</span>
                  ) : null}
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>{dict.create.contactPhone}</span>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    autoComplete="tel"
                    placeholder="070-123 45 67"
                    className={inputClass}
                  />
                  {errors.contactPhone ? (
                    <span className="font-body text-label-sm text-error">{errors.contactPhone}</span>
                  ) : null}
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className={labelClass}>{dict.create.contactEmail}</span>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="namn@exempel.se"
                    className={inputClass}
                  />
                  {errors.contactEmail ? (
                    <span className="font-body text-label-sm text-error">{errors.contactEmail}</span>
                  ) : null}
                </label>
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className={labelClass}>{dict.create.contactMethod}</legend>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["phone", dict.create.methodPhone],
                      ["email", dict.create.methodEmail],
                      ["whatsapp", dict.create.methodWhatsapp],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setContactMethod(value)}
                      aria-pressed={contactMethod === value}
                      className={`px-3.5 py-2 rounded-full border font-label text-label-md ${
                        contactMethod === value
                          ? "border-primary bg-primary-container text-on-primary-container"
                          : "border-outline-variant text-on-surface-variant hover:border-primary"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="flex items-start gap-2.5 font-body text-body-md text-on-surface-variant">
                <input
                  type="checkbox"
                  checked={gdpr}
                  onChange={(e) => setGdpr(e.target.checked)}
                  className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span>
                  {dict.create.gdprLabel}{" "}
                  <Link href="/integritetspolicy" className="text-primary underline underline-offset-2">
                    {dict.footer.privacy}
                  </Link>
                  .
                </span>
              </label>
              {errors.gdpr ? <span className="font-body text-label-sm text-error">{errors.gdpr}</span> : null}

              {submitError ? (
                <p role="alert" className="rounded border border-error-container bg-error-container/50 px-3 py-2 font-body text-label-md text-on-error-container">
                  {submitError}
                </p>
              ) : null}
            </>
          ) : null}

          <div className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
            {step > 0 ? (
              <button
                type="button"
                onClick={goBack}
                className="min-h-[44px] px-4 rounded border border-outline-variant font-label text-label-lg text-on-surface hover:bg-surface-container-low"
              >
                {dict.create.back}
              </button>
            ) : (
              <span />
            )}

            {step < 2 ? (
              <button
                type="button"
                onClick={goNext}
                className="min-h-[44px] px-5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-40"
              >
                {dict.create.next}
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitting || uploading}
                className="min-h-[44px] px-5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
              >
                {submitting
                  ? dict.common.loading
                  : mode === "edit"
                    ? dict.dashboard.saveChanges
                    : dict.create.publish}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live preview */}
      <aside className="lg:col-span-4 hidden lg:flex flex-col gap-3 sticky top-20">
        <span className="font-label text-label-sm uppercase tracking-wide text-on-surface-variant">
          {lang === "sv" ? "Förhandsgranskning" : "Preview"}
        </span>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="relative aspect-video bg-surface-container-low">
            {images[0] ? (
              <Image src={images[0].url} alt="" fill sizes="30vw" className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                  home_work
                </span>
              </div>
            )}
            {selectedCategory ? (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-md">
                {selectedCategory[lang === "sv" ? "sv" : "en"]}
              </span>
            ) : null}
          </div>
          <div className="p-4 flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-title-lg text-on-surface tabular-nums">
                {rent ? `${formatNumber(Number(rent))} kr/${lang === "sv" ? "mån" : "month"}` : "— kr"}
              </span>
              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                {size ? `${size} ${dict.common.sqm}` : `— ${dict.common.sqm}`}
                {rooms ? ` • ${rooms} ${dict.common.rooms}` : ""}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface line-clamp-2">
              {title || (lang === "sv" ? "Din rubrik visas här" : "Your headline appears here")}
            </p>
            <p className="font-body text-label-md text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                location_on
              </span>
              {district ? `${district}, ` : ""}
              {city || (lang === "sv" ? "Stad" : "City")}
            </p>
          </div>
        </div>
        <p className="font-body text-label-sm text-on-surface-variant">{dict.create.contactHint}</p>
      </aside>
    </div>
  );
}
