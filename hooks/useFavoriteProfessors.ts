"use client";

import { useEffect, useState } from "react";

const FAVORITES_STORAGE_KEY = "faculty-catalog.favorite-professors.v1";
const FAVORITES_EVENT = "faculty-catalog:favorites-updated";

function dispatchFavoritesUpdated() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

function normalizeFavoriteSlugs(value: unknown) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string"))]
    : [];
}

function readFavoriteSlugs() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return normalizeFavoriteSlugs(
      JSON.parse(
        window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]"
      ) as unknown
    );
  } catch {
    return [];
  }
}

function writeFavoriteSlugs(value: string[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    FAVORITES_STORAGE_KEY,
    JSON.stringify(normalizeFavoriteSlugs(value))
  );
  dispatchFavoritesUpdated();
}

export function useFavoriteProfessors() {
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    function syncFavorites() {
      setFavoriteSlugs(readFavoriteSlugs());
      setIsReady(true);
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === FAVORITES_STORAGE_KEY) {
        syncFavorites();
      }
    }

    function handleLocalUpdate() {
      syncFavorites();
    }

    syncFavorites();
    window.addEventListener("storage", handleStorage);
    window.addEventListener(FAVORITES_EVENT, handleLocalUpdate);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(FAVORITES_EVENT, handleLocalUpdate);
    };
  }, []);

  function toggleFavorite(slug: string) {
    const nextFavorites = favoriteSlugs.includes(slug)
      ? favoriteSlugs.filter((item) => item !== slug)
      : [...favoriteSlugs, slug];

    setFavoriteSlugs(nextFavorites);
    writeFavoriteSlugs(nextFavorites);
  }

  return {
    favoriteSlugs,
    favoriteCount: favoriteSlugs.length,
    isFavorite: (slug: string) => favoriteSlugs.includes(slug),
    isReady,
    toggleFavorite,
  };
}
