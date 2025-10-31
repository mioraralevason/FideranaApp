import Colors from "@/constants/colors";
import NetInfo from "@react-native-community/netinfo";
import { useMutation } from "@tanstack/react-query";
import { WifiOff } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface SubmissionForm {
  nom_utilisateur: string;
  titre: string;
  cle_chanson: string;
  paroles_chanson: string;
}

const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfzoat8Y-ehs9WU3sHAMY7FVaLq1bbYX7Wgk_al2mvxvmGAYg/viewform?usp=pp_url";
const FORM_FIELDS = {
  nom_utilisateur: "entry.915549652",
  titre: "entry.847385777",
  cle_chanson: "entry.1918002555",
  paroles_chanson: "entry.530016204",
};

export default function SubmitScreen() {
  const [form, setForm] = useState<SubmissionForm>({
    nom_utilisateur: "",
    titre: "",
    cle_chanson: "",
    paroles_chanson: "",
  });
  const [isConnected, setIsConnected] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  const submitMutation = useMutation({
    mutationFn: async (data: SubmissionForm) => {
      const netState = await NetInfo.fetch();
      if (!netState.isConnected) {
        throw new Error("NO_INTERNET");
      }

      const params = new URLSearchParams({
        [FORM_FIELDS.nom_utilisateur]: data.nom_utilisateur,
        [FORM_FIELDS.titre]: data.titre,
        [FORM_FIELDS.cle_chanson]: data.cle_chanson,
        [FORM_FIELDS.paroles_chanson]: data.paroles_chanson,
      });

      const submitUrl = `${GOOGLE_FORM_URL}&${params.toString()}`;

      const supported = await Linking.canOpenURL(submitUrl);

      if (supported) {
        await Linking.openURL(submitUrl);
      } else {
        throw new Error("CANNOT_OPEN_URL");
      }

      return { success: true };
    },
    onSuccess: () => {
      Alert.alert(
        "Succès",
        "✅ Votre proposition de chanson a été envoyée avec succès.",
        [{ text: "OK" }]
      );
      setForm({ nom_utilisateur: "", titre: "", cle_chanson: "", paroles_chanson: "" });
    },
    onError: (error: Error) => {
      console.log(error);
      if (error.message === "NO_INTERNET") {
        Alert.alert(
          "Pas de connexion",
          "Impossible de soumettre la proposition : pas de connexion Internet.",
          [{ text: "OK" }]
        );
      } else if (error.message === "CANNOT_OPEN_URL") {
        Alert.alert(
          "Erreur",
          "Impossible d'ouvrir le lien de soumission. Veuillez réessayer.",
          [{ text: "OK" }]
        );
      } else {
        Alert.alert(
          "Erreur",
          "❌ Erreur lors de l\'envoi de la proposition. Veuillez réessayer.",
          [{ text: "OK" }]
        );
      }
    },
  });

  const handleSubmit = () => {
    if (!form.nom_utilisateur || !form.titre || !form.paroles_chanson) {
      Alert.alert(
        "Champs manquants",
        "Veuillez remplir tous les champs obligatoires (Votre nom, Titre de la chanson, Paroles de la chanson).",
        [{ text: "OK" }]
      );
      return;
    }

    if (!isConnected) {
      Alert.alert(
        "Pas de connexion",
        "Impossible de soumettre la proposition : pas de connexion Internet.",
        [{ text: "OK" }]
      );
      return;
    }

    Alert.alert(
      "Confirmer",
      "Voulez-vous soumettre cette proposition?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Soumettre",
          onPress: () => submitMutation.mutate(form),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Proposer une chanson</Text>
          <Text style={styles.headerSubtitle}>
            Partagez vos chansons préférées avec la communauté
          </Text>
          {!isConnected && (
            <View style={styles.offlineBanner}>
              <WifiOff size={16} color={Colors.error} />
              <Text style={styles.offlineText}>Pas de connexion Internet</Text>
            </View>
          )}
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Votre nom <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Entrez votre nom"
              placeholderTextColor={Colors.textSecondary}
              value={form.nom_utilisateur}
              onChangeText={(text) => setForm({ ...form, nom_utilisateur: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Titre de la chanson <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Entrez le titre de la chanson"
              placeholderTextColor={Colors.textSecondary}
              value={form.titre}
              onChangeText={(text) => setForm({ ...form, titre: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Clé de la chanson (optionnel)
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: C, G, Am"
              placeholderTextColor={Colors.textSecondary}
              value={form.cle_chanson}
              onChangeText={(text) => setForm({ ...form, cle_chanson: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Paroles de la chanson <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Entrez les paroles de la chanson ici..."
              placeholderTextColor={Colors.textSecondary}
              value={form.paroles_chanson}
              onChangeText={(text) => setForm({ ...form, paroles_chanson: text })}
              multiline
              numberOfLines={10}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              submitMutation.isPending && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitMutation.isPending}
            activeOpacity={0.8}
          >
            {submitMutation.isPending ? (
              <ActivityIndicator color={Colors.background} />
            ) : (
              <Text style={styles.submitButtonText}>Soumettre</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.note}>
            Note: Votre proposition sera envoyée via Google Form et collectée
            automatiquement. Vous recevrez une réponse après examen.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: Colors.text,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  offlineBanner: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    backgroundColor: Colors.errorBackground,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  offlineText: {
    fontSize: 14,
    color: Colors.error,
    fontWeight: "600" as const,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.text,
  },
  required: {
    color: Colors.error,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
  },
  textArea: {
    minHeight: 150,
    paddingTop: 12,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: Colors.background,
  },
  note: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    fontStyle: "italic" as const,
  },
});
