import Colors from "@/constants/colors";
import { useSongs } from "@/context/SongsProvider";
import { TarikaSong } from "@/types/song";
import { useRouter } from "expo-router";
import { Hash, Search, X } from "lucide-react-native";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function TarikaScreen() {
  const router = useRouter();
  const { isLoading, tarikaSongs } = useSongs();
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [searchText, setSearchText] = useState("");
  const [showGroupSuggestions, setShowGroupSuggestions] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const availableGroups = useMemo(() => {
    const groups = new Set(tarikaSongs.map((song) => song.nom_groupe));
    return Array.from(groups).sort();
  }, [tarikaSongs]);

  const filteredSongs = useMemo(() => {
    let filtered = tarikaSongs;

    if (selectedGroups.length > 0) {
      filtered = filtered.filter((song) =>
        selectedGroups.some(
          (group) => song.nom_groupe.toLowerCase() === group.toLowerCase()
        )
      );
    }

    if (searchText.trim()) {
      const query = searchText.toLowerCase().trim();
      filtered = filtered.filter(
        (song) =>
          song.titre.toLowerCase().includes(query) ||
          song.cle.toLowerCase().includes(query) ||
          song.lyrics.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [selectedGroups, searchText, tarikaSongs]);

  const handleTextChange = (text: string) => {
    if (text.endsWith("#")) {
      setShowGroupSuggestions(true);
      setSearchText(text.slice(0, -1));
    } else {
      setSearchText(text);
      setShowGroupSuggestions(false);
    }
  };

  const handleGroupSelect = (groupName: string) => {
    if (!selectedGroups.includes(groupName)) {
      setSelectedGroups([...selectedGroups, groupName]);
    }
    setShowGroupSuggestions(false);
    inputRef.current?.focus();
  };

  const handleRemoveGroup = (groupName: string) => {
    setSelectedGroups(selectedGroups.filter((g) => g !== groupName));
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  const renderSongItem = ({ item }: { item: TarikaSong }) => (
    <TouchableOpacity
      style={styles.songCard}
      onPress={() => router.push(`/song/${item.id}` as any)}
      activeOpacity={0.7}
    >
      <View style={styles.songContent}>
        <Text style={styles.songTitle} numberOfLines={2}>
          {item.titre}
        </Text>
        <View style={styles.songMeta}>
          <Text style={styles.groupText}>{item.nom_groupe}</Text>
          <View style={styles.separator} />
          <Text style={styles.songKey}>Clé: {item.cle}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        {selectedGroups.length > 0 && (
          <View style={styles.tagsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tagsContent}
            >
              {selectedGroups.map((group) => (
                <View key={group} style={styles.tagChip}>
                  <Hash size={12} color={Colors.primary} />
                  <Text style={styles.tagText}>{group}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveGroup(group)}
                    style={styles.removeButton}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <X size={14} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.searchInputWrapper}>
          <Search size={20} color={Colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder="Rechercher... Tapez # pour filtrer par groupe"
            placeholderTextColor={Colors.textSecondary}
            value={searchText}
            onChangeText={handleTextChange}
          />
        </View>

        {showGroupSuggestions && (
          <View style={styles.suggestionsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestionsContent}
            >
              {availableGroups
                .filter((group) => !selectedGroups.includes(group))
                .map((group) => (
                  <TouchableOpacity
                    key={group}
                    style={styles.suggestionChip}
                    onPress={() => handleGroupSelect(group)}
                    activeOpacity={0.7}
                  >
                    <Hash size={14} color={Colors.primary} />
                    <Text style={styles.suggestionText}>{group}</Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        )}
      </View>

      <FlatList
        data={filteredSongs}
        renderItem={renderSongItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucune chanson trouvée</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  searchContainer: {
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  listContent: {
    padding: 16,
  },
  songCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  songContent: {
    gap: 8,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.text,
    marginBottom: 4,
  },
  songMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  groupText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: Colors.secondary,
  },
  separator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textSecondary,
    marginHorizontal: 8,
  },
  songKey: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  suggestionsContainer: {
    marginTop: 8,
    backgroundColor: Colors.background,
    borderRadius: 8,
    overflow: "hidden",
  },
  suggestionsContent: {
    paddingVertical: 8,
    gap: 8,
  },
  suggestionChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundSecondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 4,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: Colors.primary,
  },
  tagsContainer: {
    marginBottom: 12,
  },
  tagsContent: {
    gap: 8,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: Colors.background,
  },
  removeButton: {
    padding: 2,
    marginLeft: 2,
  },
});
