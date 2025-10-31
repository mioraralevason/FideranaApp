import { FIHIRANA_SONGS, TARIKA_SONGS } from "@/mocks/songs";
import { FihiranaSong, SongCategory, TarikaSong } from "@/types/song";
import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY_FIHIRANA = "fiderana_fihirana_songs";
const STORAGE_KEY_TARIKA = "fiderana_tarika_songs";

export const [SongsProvider, useSongs] = createContextHook(() => {
  const [fihiranaSongs, setFihiranaSongs] = useState<FihiranaSong[]>([]);
  const [tarikaSongs, setTarikaSongs] = useState<TarikaSong[]>([]);

  const fihiranaQuery = useQuery({
    queryKey: ["fihirana"],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_FIHIRANA);
      return stored ? JSON.parse(stored) : FIHIRANA_SONGS;
    },
  });

  const tarikaQuery = useQuery({
    queryKey: ["tarika"],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_TARIKA);
      return stored ? JSON.parse(stored) : TARIKA_SONGS;
    },
  });

  useEffect(() => {
    if (fihiranaQuery.data) {
      setFihiranaSongs(fihiranaQuery.data);
    }
  }, [fihiranaQuery.data]);

  useEffect(() => {
    if (tarikaQuery.data) {
      setTarikaSongs(tarikaQuery.data);
    }
  }, [tarikaQuery.data]);

  const isLoading = fihiranaQuery.isLoading || tarikaQuery.isLoading;

  return useMemo(
    () => ({
      fihiranaSongs,
      tarikaSongs,
      isLoading,
    }),
    [fihiranaSongs, tarikaSongs, isLoading]
  );
});

export function useSearchSongs(searchQuery: string, category: SongCategory | "ALL") {
  const { fihiranaSongs, tarikaSongs } = useSongs();

  return useMemo(() => {
    const normalizedQuery = searchQuery.toLowerCase().trim();

    if (!normalizedQuery) {
      if (category === "ALL") {
        return [...fihiranaSongs, ...tarikaSongs];
      }
      return category === "FIHIRANA" ? fihiranaSongs : tarikaSongs;
    }

    const filterFihirana = (song: FihiranaSong) => {
      return (
        song.titre.toLowerCase().includes(normalizedQuery) ||
        song.cle.toLowerCase().includes(normalizedQuery) ||
        song.lyrics.toLowerCase().includes(normalizedQuery) ||
        song.numero.toString().includes(normalizedQuery)
      );
    };

    const filterTarika = (song: TarikaSong) => {
      return (
        song.titre.toLowerCase().includes(normalizedQuery) ||
        song.cle.toLowerCase().includes(normalizedQuery) ||
        song.lyrics.toLowerCase().includes(normalizedQuery) ||
        song.nom_groupe.toLowerCase().includes(normalizedQuery)
      );
    };

    if (category === "ALL") {
      return [
        ...fihiranaSongs.filter(filterFihirana),
        ...tarikaSongs.filter(filterTarika),
      ];
    }

    if (category === "FIHIRANA") {
      return fihiranaSongs.filter(filterFihirana);
    }

    return tarikaSongs.filter(filterTarika);
  }, [searchQuery, category, fihiranaSongs, tarikaSongs]);
}

export function useFilteredFihirana(cle?: string) {
  const { fihiranaSongs } = useSongs();

  return useMemo(() => {
    if (!cle) return fihiranaSongs;
    return fihiranaSongs.filter((song) => song.cle === cle);
  }, [fihiranaSongs, cle]);
}

export function useFilteredTarika(nom_groupe?: string, cle?: string) {
  const { tarikaSongs } = useSongs();

  return useMemo(() => {
    let filtered = tarikaSongs;

    if (nom_groupe) {
      filtered = filtered.filter((song) => song.nom_groupe === nom_groupe);
    }

    if (cle) {
      filtered = filtered.filter((song) => song.cle === cle);
    }

    return filtered;
  }, [tarikaSongs, nom_groupe, cle]);
}
