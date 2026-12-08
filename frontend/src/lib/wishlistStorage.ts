"use client";

import { useSyncExternalStore } from "react";
import { getStoredCustomerToken, toggleCustomerWishlist } from "@/lib/customerApi";

const WISHLIST_STORAGE_KEY = "akari_yokocho_wishlist_v1";
const WISHLIST_EVENT = "akari-wishlist-changed";
const EMPTY_IDS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_IDS;

function readWishlist(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_IDS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : EMPTY_IDS;
    return cachedParsed;
  } catch {
    return EMPTY_IDS;
  }
}

function writeWishlist(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const unique = Array.from(new Set(ids)).slice(0, 30);
    const raw = JSON.stringify(unique);
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = unique;
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  } catch {
    // Ignore storage quota issues
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(WISHLIST_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(WISHLIST_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function usePersistentWishlist(): string[] {
  return useSyncExternalStore(subscribe, readWishlist, () => EMPTY_IDS);
}

export function toggleStoredWishlistItem(productId: string): boolean {
  const current = readWishlist();
  const exists = current.includes(productId);
  const next = exists
    ? current.filter((id) => id !== productId)
    : [productId, ...current];
  writeWishlist(next);

  const token = getStoredCustomerToken();
  if (token) {
    void toggleCustomerWishlist(token, productId);
  }
  return !exists;
}

export function mergeServerWishlist(serverIds: string[] | undefined): void {
  if (!serverIds || serverIds.length === 0) return;
  const current = readWishlist();
  const merged = Array.from(new Set([...serverIds, ...current]));
  if (merged.length !== current.length) {
    writeWishlist(merged);
  }
}
