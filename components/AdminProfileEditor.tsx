"use client";

import type { ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CircleAlert,
  CircleCheck,
  Database,
  Eye,
  HardDrive,
  Home,
  ImageOff,
  LoaderCircle,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import {
  DEFAULT_PROFILE_IMAGE,
  getProfileImageUrl,
  normalizePaperReference,
  paperReferenceToText,
  profiles as defaultProfiles,
  type Profile,
} from "@/data/profiles";
import {
  createEmptyProfile,
  getDefaultProfileBySlug,
  normalizeProfile,
  slugifyProfileName,
} from "@/data/profiles/store";
import { useProfiles } from "@/hooks/useProfiles";

const NEW_PROFILE_KEY = "__new_profile__";
const MAX_BROWSER_IMAGE_SIZE_BYTES = 1024 * 1024;
const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

type ProfileDraft = {
  slug: string;
  name: string;
  title: string;
  department: string;
  image: string;
  bio: string;
  researchInterests: string;
  associations: string;
  grantHistory: string;
  industryPartners: string;
  disclosures: string;
  selectedPapers: string;
  patents: string;
  priorExperience: string;
  keywords: string;
};

const EMPTY_DRAFT = profileToDraft(createEmptyProfile());

function listToText(items: string[]) {
  return items.join("\n");
}

function textToList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function textToPaperList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => normalizePaperReference(item))
    .filter((item): item is Profile["selectedPapers"][number] => item !== null);
}

function profileToDraft(profile: Profile): ProfileDraft {
  return {
    slug: profile.slug,
    name: profile.name,
    title: profile.title,
    department: profile.department,
    image: profile.image === DEFAULT_PROFILE_IMAGE ? "" : profile.image,
    bio: profile.bio,
    researchInterests: listToText(profile.researchInterests),
    associations: listToText(profile.associations),
    grantHistory: listToText(profile.grantHistory),
    industryPartners: listToText(profile.industryPartners),
    disclosures: listToText(profile.disclosures),
    selectedPapers: listToText(
      profile.selectedPapers.map((paper) => paperReferenceToText(paper))
    ),
    patents: listToText(profile.patents),
    priorExperience: listToText(profile.priorExperience),
    keywords: listToText(profile.keywords),
  };
}

function draftToProfile(draft: ProfileDraft) {
  return normalizeProfile({
    slug: draft.slug || slugifyProfileName(draft.name),
    name: draft.name,
    title: draft.title,
    department: draft.department,
    image: draft.image || DEFAULT_PROFILE_IMAGE,
    bio: draft.bio,
    researchInterests: textToList(draft.researchInterests),
    associations: textToList(draft.associations),
    grantHistory: textToList(draft.grantHistory),
    industryPartners: textToList(draft.industryPartners),
    disclosures: textToList(draft.disclosures),
    selectedPapers: textToPaperList(draft.selectedPapers),
    patents: textToList(draft.patents),
    priorExperience: textToList(draft.priorExperience),
    keywords: textToList(draft.keywords),
  });
}

function TextInput({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--brand-ink)]">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="field text-sm"
      />
    </div>
  );
}

function TextAreaInput({
  id,
  label,
  value,
  onChange,
  rows = 4,
  helperText,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  helperText?: string;
}) {
  const helperId = helperText ? `${id}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-[var(--brand-ink)]">
          {label}
        </label>
        {helperText ? (
          <span id={helperId} className="text-xs text-[var(--brand-ink-soft)]">
            {helperText}
          </span>
        ) : null}
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        aria-describedby={helperId}
        className="field resize-y text-sm leading-6"
      />
    </div>
  );
}

export default function AdminProfileEditor() {
  const {
    profiles,
    isReady,
    loadError,
    saveProfiles,
    resetProfiles,
    storageMode,
  } =
    useProfiles();
  const [activeSlug, setActiveSlug] = useState(defaultProfiles[0]?.slug ?? NEW_PROFILE_KEY);
  const [draft, setDraft] = useState<ProfileDraft>(
    defaultProfiles[0] ? profileToDraft(defaultProfiles[0]) : EMPTY_DRAFT
  );
  const [listQuery, setListQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const selectedProfile =
    activeSlug === NEW_PROFILE_KEY
      ? null
      : profiles.find((profile) => profile.slug === activeSlug) ?? null;

  const baselineDraft = selectedProfile ? profileToDraft(selectedProfile) : EMPTY_DRAFT;
  const isDirty = JSON.stringify(draft) !== JSON.stringify(baselineDraft);

  useEffect(() => {
    if (activeSlug === NEW_PROFILE_KEY) {
      return;
    }

    if (selectedProfile) {
      setDraft(profileToDraft(selectedProfile));
      return;
    }

    if (profiles.length > 0) {
      setActiveSlug(profiles[0].slug);
      setDraft(profileToDraft(profiles[0]));
      return;
    }

    setActiveSlug(NEW_PROFILE_KEY);
    setDraft(EMPTY_DRAFT);
  }, [activeSlug, profiles, selectedProfile]);

  function confirmDiscardChanges() {
    return !isDirty || window.confirm("Discard your unsaved changes?");
  }

  function updateDraft<K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [key]: value,
    }));
    setStatusMessage("");
    setErrorMessage("");
  }

  function selectProfile(nextSlug: string) {
    if (nextSlug === activeSlug) {
      return;
    }

    if (!confirmDiscardChanges()) {
      return;
    }

    setActiveSlug(nextSlug);
    setStatusMessage("");
    setErrorMessage("");
  }

  function handleCreateNew() {
    if (!confirmDiscardChanges()) {
      return;
    }

    setActiveSlug(NEW_PROFILE_KEY);
    setDraft(EMPTY_DRAFT);
    setStatusMessage("Creating a new faculty profile.");
    setErrorMessage("");
  }

  async function handleSaveProfile() {
    const nextProfile = draftToProfile(draft);

    if (!nextProfile.name || !nextProfile.title || !nextProfile.department) {
      setErrorMessage("Name, title, and department are required.");
      setStatusMessage("");
      return;
    }

    if (!nextProfile.slug) {
      setErrorMessage("Add a name or slug so the profile can be saved.");
      setStatusMessage("");
      return;
    }

    const duplicateProfile = profiles.find(
      (profile) => profile.slug === nextProfile.slug && profile.slug !== activeSlug
    );

    if (duplicateProfile) {
      setErrorMessage("That slug is already in use. Please choose a unique slug.");
      setStatusMessage("");
      return;
    }

    const nextProfiles =
      activeSlug === NEW_PROFILE_KEY
        ? [nextProfile, ...profiles]
        : profiles.map((profile) =>
            profile.slug === activeSlug ? nextProfile : profile
          );

    setIsSaving(true);

    try {
      await saveProfiles(nextProfiles);
      setActiveSlug(nextProfile.slug);
      setDraft(profileToDraft(nextProfile));
      setStatusMessage(
        storageMode === "supabase"
          ? `Saved ${nextProfile.name} to Supabase.`
          : `Saved ${nextProfile.name} in this browser.`
      );
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save this profile right now."
      );
      setStatusMessage("");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProfile() {
    if (activeSlug === NEW_PROFILE_KEY) {
      setDraft(EMPTY_DRAFT);
      setStatusMessage("Cleared the new profile form.");
      setErrorMessage("");
      return;
    }

    if (!window.confirm("Delete this profile from the website?")) {
      return;
    }

    const nextProfiles = profiles.filter((profile) => profile.slug !== activeSlug);
    setIsSaving(true);

    try {
      await saveProfiles(nextProfiles);

      if (nextProfiles.length > 0) {
        setActiveSlug(nextProfiles[0].slug);
        setDraft(profileToDraft(nextProfiles[0]));
      } else {
        setActiveSlug(NEW_PROFILE_KEY);
        setDraft(EMPTY_DRAFT);
      }

      setStatusMessage(
        storageMode === "supabase"
          ? "Profile deleted from Supabase."
          : "Profile deleted from this browser."
      );
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete this profile right now."
      );
      setStatusMessage("");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleResetProfile() {
    if (activeSlug === NEW_PROFILE_KEY) {
      setDraft(EMPTY_DRAFT);
      setStatusMessage("Form cleared.");
      setErrorMessage("");
      return;
    }

    const defaultProfile = getDefaultProfileBySlug(activeSlug);

    if (!defaultProfile) {
      void handleDeleteProfile();
      return;
    }

    const nextProfiles = profiles.map((profile) =>
      profile.slug === activeSlug ? defaultProfile : profile
    );

    setIsSaving(true);

    try {
      await saveProfiles(nextProfiles);
      setDraft(profileToDraft(defaultProfile));
      setStatusMessage(`Reset ${defaultProfile.name} to the built-in version.`);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to reset this profile right now."
      );
      setStatusMessage("");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleResetCatalog() {
    if (!window.confirm("Reset the full catalog back to the built-in profiles?")) {
      return;
    }

    setIsSaving(true);

    try {
      await resetProfiles();

      if (defaultProfiles.length > 0) {
        setActiveSlug(defaultProfiles[0].slug);
        setDraft(profileToDraft(defaultProfiles[0]));
      } else {
        setActiveSlug(NEW_PROFILE_KEY);
        setDraft(EMPTY_DRAFT);
      }

      setStatusMessage(
        storageMode === "supabase"
          ? "Supabase catalog reset to the built-in profiles."
          : "Catalog reset to the built-in profiles in this browser."
      );
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to reset the catalog right now."
      );
      setStatusMessage("");
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Only image uploads are supported.");
      setStatusMessage("");
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      setErrorMessage("Profile images must be 5 MB or smaller.");
      setStatusMessage("");
      return;
    }

    if (storageMode === "browser") {
      if (file.size > MAX_BROWSER_IMAGE_SIZE_BYTES) {
        setErrorMessage(
          "Browser mode stores photos in local storage, so use an image that is 1 MB or smaller."
        );
        setStatusMessage("");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === "string") {
          updateDraft("image", reader.result);
          setStatusMessage(`Loaded photo in this browser: ${file.name}`);
        }
      };

      reader.readAsDataURL(file);
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/profile-image", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Unable to upload the profile photo."
        );
      }

      if (typeof data.url !== "string" || !data.url) {
        throw new Error("Profile upload did not return a valid image URL.");
      }

      updateDraft("image", data.url);
      setStatusMessage(`Uploaded photo to Supabase: ${file.name}`);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload the profile photo right now."
      );
      setStatusMessage("");
    } finally {
      setIsUploading(false);
    }
  }

  const visibleProfiles = profiles.filter((profile) => {
    const query = listQuery.toLowerCase().trim();

    if (!query) {
      return true;
    }

    return [profile.name, profile.department, profile.title]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const isBusy = isSaving || isUploading;
  const mutationDisabled = Boolean(loadError) || isBusy;
  const modeTitle = !isReady
    ? "Loading catalog"
    : loadError
      ? "Read-only browser copy"
      : storageMode === "supabase"
        ? "Shared Supabase catalog"
        : "This-browser workspace";
  const modeDescription = !isReady
    ? "Checking where faculty profiles are stored."
    : loadError
      ? "A local copy is available for reference. Editing stays paused until the shared catalog reconnects."
      : storageMode === "supabase"
        ? "Profile changes sync to the shared database. New photos upload to the configured Supabase storage bucket."
        : "Changes and uploaded photos stay in this browser. They do not sync to other devices or update the TypeScript source profiles.";

  return (
    <main id="main-content" className="min-h-screen bg-transparent">
      <section className="site-container py-8 sm:py-10">
        <header className="flex flex-col gap-5 border-b border-[var(--brand-line)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Administration</p>
            <h1 className="display-type mt-2 text-4xl sm:text-5xl">
              Faculty profile editor
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--brand-ink-soft)]">
              Manage the faculty information that appears throughout the directory.
            </p>
          </div>

          <nav aria-label="Admin shortcuts" className="flex flex-wrap gap-2">
            <Link href="/" className="button-secondary">
              <Home aria-hidden="true" className="h-4 w-4" />
              Home
            </Link>
            <Link href="/professors" className="button-primary">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              View directory
            </Link>
          </nav>
        </header>

        <div className="flex gap-3 border-b border-[var(--brand-line)] py-4">
          <div className="mt-0.5 text-[var(--brand-accent-strong)]">
            {!isReady ? (
              <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
            ) : storageMode === "supabase" && !loadError ? (
              <Database aria-hidden="true" className="h-5 w-5" />
            ) : (
              <HardDrive aria-hidden="true" className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--brand-ink-strong)]">
              {modeTitle}
            </p>
            <p className="mt-0.5 max-w-3xl text-sm leading-6 text-[var(--brand-ink-soft)]">
              {modeDescription}
            </p>
          </div>
        </div>

        {loadError ? (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-4 flex gap-3 border border-[var(--brand-danger)] bg-red-50 px-4 py-3 text-sm text-[var(--brand-danger)]"
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Editing is paused</p>
              <p className="mt-1 leading-6">
                {loadError} Reload this page to try the connection again.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <aside className="surface overflow-hidden lg:sticky lg:top-5">
            <div className="border-b border-[var(--brand-line)] p-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCreateNew}
                  disabled={mutationDisabled}
                  className="button-primary px-3"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  New
                </button>
                <button
                  type="button"
                  onClick={() => void handleResetCatalog()}
                  disabled={mutationDisabled}
                  className="button-secondary px-3"
                >
                  {isSaving ? (
                    <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  )}
                  Reset all
                </button>
              </div>

              <label
                htmlFor="profile-search"
                className="mt-4 block text-xs font-bold uppercase tracking-[0.1em] text-[var(--brand-ink-soft)]"
              >
                Find a profile
              </label>
              <div className="relative mt-1.5">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-ink-soft)]"
                />
                <input
                  id="profile-search"
                  value={listQuery}
                  onChange={(event) => setListQuery(event.target.value)}
                  placeholder="Name or department"
                  className="field text-sm"
                  style={{ paddingLeft: "2.25rem" }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-[var(--brand-line)] px-4 py-2.5 text-xs text-[var(--brand-ink-soft)]">
              <span>{isReady ? "Catalog" : "Loading"}</span>
              <span className="font-bold text-[var(--brand-ink)]">
                {isReady
                  ? `${profiles.length} profile${profiles.length === 1 ? "" : "s"}`
                  : "…"}
              </span>
            </div>

            <nav aria-label="Faculty profiles" className="max-h-[62vh] overflow-y-auto">
              {visibleProfiles.length > 0 ? (
                <ul className="divide-y divide-[var(--brand-line)]">
                  {visibleProfiles.map((profile) => {
                    const isActive = profile.slug === activeSlug;

                    return (
                      <li key={profile.slug}>
                        <button
                          type="button"
                          onClick={() => selectProfile(profile.slug)}
                          disabled={isBusy}
                          aria-current={isActive ? "page" : undefined}
                          className={`w-full border-l-2 px-4 py-3 text-left transition ${
                            isActive
                              ? "border-l-[var(--brand-accent)] bg-[var(--brand-accent-soft)]"
                              : "border-l-transparent bg-transparent hover:bg-[var(--brand-surface)]"
                          }`}
                        >
                          <span className="block text-sm font-bold text-[var(--brand-ink-strong)]">
                            {profile.name}
                          </span>
                          <span className="mt-0.5 block text-xs leading-5 text-[var(--brand-ink-soft)]">
                            {profile.department}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-4 py-8 text-center text-sm leading-6 text-[var(--brand-ink-soft)]">
                  No profiles match that search.
                </p>
              )}
            </nav>
          </aside>

          <section
            aria-labelledby="profile-editor-heading"
            aria-busy={isBusy}
            className="surface min-w-0 overflow-hidden"
          >
            <div className="border-b border-[var(--brand-line)] px-5 py-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="eyebrow">
                      {activeSlug === NEW_PROFILE_KEY ? "New profile" : "Editing"}
                    </p>
                    {isDirty ? (
                      <span className="text-xs font-semibold text-[var(--brand-accent-strong)]">
                        Unsaved changes
                      </span>
                    ) : null}
                  </div>
                  <h2
                    id="profile-editor-heading"
                    className="mt-1 truncate text-2xl font-bold text-[var(--brand-ink-strong)]"
                  >
                    {activeSlug === NEW_PROFILE_KEY
                      ? "Create a faculty profile"
                      : draft.name || "Untitled profile"}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--brand-ink-soft)]">
                    List fields use one item per line. For papers, enter
                    <span className="font-semibold text-[var(--brand-ink)]"> Title | URL</span>
                    {" "}to add a link.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedProfile ? (
                    <Link
                      href={`/professors/${selectedProfile.slug}`}
                      className="button-quiet"
                    >
                      <Eye aria-hidden="true" className="h-4 w-4" />
                      Preview
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void handleResetProfile()}
                    disabled={mutationDisabled}
                    className="button-secondary"
                  >
                    <Undo2 aria-hidden="true" className="h-4 w-4" />
                    {activeSlug === NEW_PROFILE_KEY ? "Clear form" : "Reset"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteProfile()}
                    disabled={mutationDisabled}
                    className="button-secondary"
                    style={{
                      borderColor: "var(--brand-danger)",
                      color: "var(--brand-danger)",
                    }}
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                    {activeSlug === NEW_PROFILE_KEY ? "Clear draft" : "Delete"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveProfile()}
                    disabled={mutationDisabled}
                    className="button-primary"
                  >
                    {isSaving ? (
                      <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save aria-hidden="true" className="h-4 w-4" />
                    )}
                    {isSaving ? "Saving" : "Save profile"}
                  </button>
                </div>
              </div>
            </div>

            {statusMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="flex gap-3 border-b border-[var(--brand-line)] bg-green-50 px-5 py-3 text-sm text-[var(--brand-success)]"
              >
                <CircleCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            ) : null}

            {errorMessage ? (
              <div
                role="alert"
                className="flex gap-3 border-b border-[var(--brand-line)] bg-red-50 px-5 py-3 text-sm text-[var(--brand-danger)]"
              >
                <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="grid lg:grid-cols-[14rem_minmax(0,1fr)]">
              <section
                aria-labelledby="profile-photo-heading"
                className="border-b border-[var(--brand-line)] p-5 lg:border-b-0 lg:border-r"
              >
                <h3 id="profile-photo-heading" className="text-sm font-bold">
                  Profile photo
                </h3>
                <div className="relative mt-3 aspect-square overflow-hidden rounded-xl border border-[var(--brand-line)] bg-[var(--brand-surface)]">
                  <Image
                    src={getProfileImageUrl(draft.image || DEFAULT_PROFILE_IMAGE)}
                    alt={draft.name ? `${draft.name} profile preview` : "Profile photo preview"}
                    fill
                    sizes="224px"
                    unoptimized
                    className="object-cover"
                  />
                </div>

                <div className="mt-4 space-y-2">
                  <label
                    htmlFor="profile-photo-upload"
                    className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-ink)]"
                  >
                    <Upload aria-hidden="true" className="h-4 w-4" />
                    Upload image
                  </label>
                  <p id="profile-photo-hint" className="text-xs leading-5 text-[var(--brand-ink-soft)]">
                    {storageMode === "browser"
                      ? "Up to 1 MB in browser mode."
                      : "Up to 5 MB in Supabase mode."}
                  </p>
                  <input
                    id="profile-photo-upload"
                    type="file"
                    accept="image/*"
                    aria-describedby="profile-photo-hint"
                    onChange={(event) => void handlePhotoUpload(event)}
                    disabled={mutationDisabled}
                    className="field h-auto p-2 text-xs file:mr-2 file:rounded-md file:border-0 file:bg-[var(--brand-surface-muted)] file:px-3 file:py-2 file:text-xs file:font-bold file:text-[var(--brand-ink)]"
                  />
                  <button
                    type="button"
                    onClick={() => updateDraft("image", "")}
                    disabled={mutationDisabled}
                    className="button-secondary w-full px-3"
                  >
                    {isUploading ? (
                      <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImageOff aria-hidden="true" className="h-4 w-4" />
                    )}
                    {isUploading ? "Uploading" : "Use placeholder"}
                  </button>
                </div>
              </section>

              <div className="min-w-0 divide-y divide-[var(--brand-line)]">
                <fieldset disabled={mutationDisabled} className="p-5">
                  <legend className="px-0 text-sm font-bold text-[var(--brand-ink-strong)]">
                    Core information
                  </legend>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <TextInput
                      id="profile-name"
                      label="Name"
                      value={draft.name}
                      onChange={(value) => updateDraft("name", value)}
                      placeholder="Dr. Jane Doe"
                    />
                    <TextInput
                      id="profile-slug"
                      label="Slug"
                      value={draft.slug}
                      onChange={(value) =>
                        updateDraft("slug", slugifyProfileName(value))
                      }
                      placeholder="jane-doe"
                    />
                    <TextInput
                      id="profile-title"
                      label="Title"
                      value={draft.title}
                      onChange={(value) => updateDraft("title", value)}
                      placeholder="Associate Professor"
                    />
                    <TextInput
                      id="profile-department"
                      label="Department"
                      value={draft.department}
                      onChange={(value) => updateDraft("department", value)}
                      placeholder="Computer Science"
                    />
                    <div className="md:col-span-2">
                      <TextAreaInput
                        id="profile-bio"
                        label="Bio"
                        value={draft.bio}
                        onChange={(value) => updateDraft("bio", value)}
                        rows={5}
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset disabled={mutationDisabled} className="p-5">
                  <legend className="px-0 text-sm font-bold text-[var(--brand-ink-strong)]">
                    Research and relationships
                  </legend>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <TextAreaInput
                      id="profile-research-interests"
                      label="Research interests"
                      value={draft.researchInterests}
                      onChange={(value) => updateDraft("researchInterests", value)}
                      helperText="One per line"
                    />
                    <TextAreaInput
                      id="profile-associations"
                      label="Associations"
                      value={draft.associations}
                      onChange={(value) => updateDraft("associations", value)}
                      helperText="One per line"
                    />
                    <TextAreaInput
                      id="profile-grant-history"
                      label="Grant history"
                      value={draft.grantHistory}
                      onChange={(value) => updateDraft("grantHistory", value)}
                      helperText="One per line"
                    />
                    <TextAreaInput
                      id="profile-industry-partners"
                      label="Industry partners"
                      value={draft.industryPartners}
                      onChange={(value) => updateDraft("industryPartners", value)}
                      helperText="One per line"
                    />
                  </div>
                </fieldset>

                <fieldset disabled={mutationDisabled} className="p-5">
                  <legend className="px-0 text-sm font-bold text-[var(--brand-ink-strong)]">
                    Publications and commercialization
                  </legend>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <TextAreaInput
                      id="profile-disclosures"
                      label="Disclosures"
                      value={draft.disclosures}
                      onChange={(value) => updateDraft("disclosures", value)}
                      helperText="One per line"
                    />
                    <TextAreaInput
                      id="profile-patents"
                      label="Patents"
                      value={draft.patents}
                      onChange={(value) => updateDraft("patents", value)}
                      helperText="One per line"
                    />
                    <div className="md:col-span-2">
                      <TextAreaInput
                        id="profile-research-papers"
                        label="Research papers"
                        value={draft.selectedPapers}
                        onChange={(value) => updateDraft("selectedPapers", value)}
                        helperText="One per line, use Title | URL"
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset disabled={mutationDisabled} className="p-5">
                  <legend className="px-0 text-sm font-bold text-[var(--brand-ink-strong)]">
                    Directory search
                  </legend>
                  <div className="mt-4">
                    <TextAreaInput
                      id="profile-keywords"
                      label="Keywords"
                      value={draft.keywords}
                      onChange={(value) => updateDraft("keywords", value)}
                      helperText="One per line"
                      rows={3}
                    />
                  </div>
                </fieldset>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
