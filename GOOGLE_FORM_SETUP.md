# Configuration Google Form pour FIDERANA

## Étapes pour configurer le formulaire Google

### 1. Créer un Google Form

1. Allez sur [Google Forms](https://forms.google.com)
2. Créez un nouveau formulaire
3. Nommez-le "Propositions de chansons FIDERANA"

### 2. Ajouter les champs suivants (dans cet ordre)

1. **Votre nom** (Texte court, obligatoire)
2. **Titre de la chanson** (Texte court, obligatoire)
3. **Message / Description** (Paragraphe, obligatoire)

### 3. Obtenir l'URL du formulaire et les identifiants des champs

1. Cliquez sur "Envoyer" en haut à droite
2. Copiez le lien du formulaire (exemple: `https://docs.google.com/forms/d/e/1FAIpQLSc...`)
3. Ouvrez le formulaire dans un nouvel onglet
4. Faites clic droit > "Inspecter" (ou F12)
5. Cherchez dans le code source les `entry.XXXXXXXXX` pour chaque champ

### 4. Mettre à jour le code

Ouvrez le fichier `app/(tabs)/submit.tsx` et modifiez:

```typescript
// Remplacez YOUR_FORM_ID par votre ID de formulaire
const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse";

// Remplacez les entry.XXXXXXXXX par vos véritables identifiants
const FORM_FIELDS = {
  nom_utilisateur: "entry.123456789",  // Remplacez par le vrai entry pour "Votre nom"
  titre: "entry.987654321",             // Remplacez par le vrai entry pour "Titre de la chanson"
  message: "entry.111222333",           // Remplacez par le vrai entry pour "Message / Description"
};
```

### 5. Tester la soumission

1. Ouvrez l'application
2. Allez dans l'onglet "Proposer"
3. Remplissez le formulaire et soumettez
4. Vérifiez que la soumission apparaît dans les réponses de votre Google Form

## Comment trouver les identifiants des champs (entry.XXXX)

### Méthode simple:

1. Ouvrez votre formulaire Google
2. Cliquez sur "Prévisualiser" (icône en forme d'œil)
3. Faites clic droit sur la page > "Afficher le code source"
4. Cherchez `entry.` dans le code - vous verrez des nombres comme `entry.123456789`
5. Associez chaque `entry.XXXXX` au nom du champ correspondant

### Exemple de correspondance:

Si dans le code HTML vous trouvez:
```html
<input name="entry.2005620554" ...> <!-- Juste avant le label "Votre nom" -->
<input name="entry.1065046570" ...> <!-- Juste avant le label "Titre de la chanson" -->
<textarea name="entry.839337160" ...> <!-- Juste avant le label "Message / Description" -->
```

Alors dans le code React Native:
```typescript
const FORM_FIELDS = {
  nom_utilisateur: "entry.2005620554",
  titre: "entry.1065046570",
  message: "entry.839337160",
};
```

## Fonctionnalités implémentées

✅ Vérification de la connexion Internet avant soumission  
✅ Message d'erreur si pas de connexion  
✅ Banner visuel "Pas de connexion Internet"  
✅ Validation des champs obligatoires  
✅ Confirmation avant soumission  
✅ Message de succès après envoi  
✅ Réinitialisation du formulaire après succès  
✅ Mode "no-cors" pour éviter les erreurs CORS  

## Avantages de cette solution

- ✅ Pas besoin de backend
- ✅ Pas besoin de mots de passe SMTP
- ✅ Les réponses sont automatiquement collectées dans Google Sheets
- ✅ Simple à mettre en place
- ✅ Gratuit et sécurisé
- ✅ Fonctionne sur mobile et web

## Notes importantes

- Le mode `no-cors` ne permet pas de lire la réponse du serveur, mais c'est normal
- Les soumissions sont quand même enregistrées dans Google Forms
- Vous pouvez configurer Google Forms pour recevoir des notifications par email à chaque nouvelle soumission
