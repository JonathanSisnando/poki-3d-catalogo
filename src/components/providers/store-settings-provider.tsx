"use client";

import { createContext, useContext } from "react";

import { DEFAULT_STORE_SETTINGS } from "@/lib/supabase/parsers";
import { type StoreSettings } from "@/types/catalog";

const StoreSettingsContext = createContext<StoreSettings>(
  DEFAULT_STORE_SETTINGS
);

interface StoreSettingsProviderProps {
  settings: StoreSettings;
  children: React.ReactNode;
}

export function StoreSettingsProvider({
  settings,
  children,
}: StoreSettingsProviderProps) {
  return (
    <StoreSettingsContext.Provider value={settings}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): StoreSettings {
  return useContext(StoreSettingsContext);
}
