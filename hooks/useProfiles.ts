"use client";

import { useEffect, useState } from "react";
import { profiles as defaultProfiles, type Profile } from "@/data/profiles";
import {
  loadProfilesFromBrowser,
  resetProfilesInBrowser,
  saveProfilesToBrowser,
  subscribeToProfileStore,
} from "@/data/profiles/store";

export type ProfileStorageMode = "browser" | "supabase";

type ProfilesApiResponse = {
  mode: ProfileStorageMode;
  profiles: Profile[];
};

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>(defaultProfiles);
  const [isReady, setIsReady] = useState(false);
  const [storageMode, setStorageMode] = useState<ProfileStorageMode>("browser");
  const [loadError, setLoadError] = useState<string | null>(null);

  async function refreshProfiles() {
    try {
      const response = await fetch("/api/profiles", {
        cache: "no-store",
      });
      const data = (await response.json()) as Partial<ProfilesApiResponse> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Unable to load faculty profiles."
        );
      }

      if (
        (data.mode === "browser" || data.mode === "supabase") &&
        Array.isArray(data.profiles)
      ) {
        setProfiles(data.profiles);
        setStorageMode(data.mode);
        setLoadError(null);

        if (data.mode === "browser") {
          setProfiles(loadProfilesFromBrowser());
        }

        setIsReady(true);
        return;
      }

      throw new Error("Profile API returned an invalid response.");
    } catch {
      setProfiles(loadProfilesFromBrowser());
      setStorageMode("browser");
      setLoadError(
        "The shared faculty catalog is unavailable. Editing is disabled until the connection recovers."
      );
      setIsReady(true);
    }
  }

  useEffect(() => {
    void refreshProfiles();
  }, []);

  useEffect(() => {
    if (!isReady || storageMode !== "browser") {
      return;
    }

    return subscribeToProfileStore(() => {
      setProfiles(loadProfilesFromBrowser());
    });
  }, [isReady, storageMode]);

  async function saveProfiles(nextProfiles: Profile[]) {
    if (loadError) {
      throw new Error(loadError);
    }

    if (storageMode === "browser") {
      saveProfilesToBrowser(nextProfiles);
      setProfiles(nextProfiles);
      return;
    }

    const response = await fetch("/api/profiles", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profiles: nextProfiles,
      }),
    });

    const data = (await response.json()) as Partial<ProfilesApiResponse> & {
      error?: string;
    };

    if (!response.ok) {
      throw new Error(
        typeof data?.error === "string"
          ? data.error
          : "Unable to save faculty profiles."
      );
    }

    if (Array.isArray(data.profiles)) {
      setProfiles(data.profiles);
    } else {
      setProfiles(nextProfiles);
    }
  }

  async function resetProfiles() {
    if (loadError) {
      throw new Error(loadError);
    }

    if (storageMode === "browser") {
      setProfiles(defaultProfiles);
      resetProfilesInBrowser();
      return;
    }

    await saveProfiles(defaultProfiles);
  }

  return {
    profiles,
    isReady,
    storageMode,
    loadError,
    saveProfiles,
    resetProfiles,
    refreshProfiles,
  };
}
