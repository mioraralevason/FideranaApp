import Colors from "@/constants/colors";
import { useSongs } from "@/context/SongsProvider";
import { FihiranaSong, TarikaSong } from "@/types/song";
import { Stack, useLocalSearchParams } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function SongDetailScreen() {
  const { id } = useLocalSearchParams();
  const { fihiranaSongs, tarikaSongs, isLoading } = useSongs();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const song =
    fihiranaSongs.find((s) => s.id === id) ||
    tarikaSongs.find((s) => s.id === id);

  if (!song) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Chanson non trouvée</Text>
      </View>
    );
  }

  const isFihirana = "numero" in song;
  const fihiranaSong = isFihirana ? (song as FihiranaSong) : null;
  const tarikaSong = !isFihirana ? (song as TarikaSong) : null;

  return (
    <>
      <Stack.Screen
        options={{
          title: isFihirana ? `N° ${fihiranaSong?.numero}` : song.titre,
        }}
      />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          {isFihirana && fihiranaSong && (
            <View style={styles.numeroContainer}>
              <Text style={styles.numeroLabel}>N°</Text>
              <Text style={styles.numeroText}>{fihiranaSong.numero}</Text>
            </View>
          )}
          
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{song.titre}</Text>
            <View style={styles.metaContainer}>
              <View style={styles.keyBadge}>
                <Text style={styles.keyText}>Clé: {song.cle}</Text>
              </View>
              {tarikaSong && (
                <>
                  <View style={styles.separator} />
                  <Text style={styles.groupText}>{tarikaSong.nom_groupe}</Text>
                </>
              )}
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.lyricsContainer}>
          <Text style={styles.lyricsLabel}>Paroles</Text>
          <Text style={styles.lyrics}>{song.lyrics}</Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 20,
  },
  numeroContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
  },
  numeroLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 2,
  },
  numeroText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: Colors.background,
  },
  titleContainer: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: Colors.text,
    marginBottom: 8,
    lineHeight: 32,
  },
  metaContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  keyBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  keyText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: Colors.text,
  },
  separator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textSecondary,
    marginHorizontal: 8,
  },
  groupText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: Colors.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: 20,
  },
  lyricsContainer: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  lyricsLabel: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: Colors.text,
    marginBottom: 16,
  },
  lyrics: {
    fontSize: 16,
    lineHeight: 26,
    color: Colors.text,
  },
});
