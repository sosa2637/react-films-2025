export function getAuthErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: string }).code)
    : "";

  const messages: Record<string, string> = {
    "auth/invalid-email": "L'adresse e-mail n'est pas valide.",
    "auth/user-disabled": "Ce compte a été désactivé. Contactez le support.",
    "auth/user-not-found": "Aucun compte ne correspond à cette adresse e-mail.",
    "auth/wrong-password": "Le mot de passe est incorrect.",
    "auth/invalid-credential": "Adresse e-mail ou mot de passe incorrect.",
    "auth/email-already-in-use": "Un compte existe déjà avec cette adresse e-mail.",
    "auth/weak-password": "Choisissez un mot de passe plus robuste (6 caractères minimum).",
    "auth/too-many-requests": "Trop de tentatives. Réessayez un peu plus tard.",
    "auth/network-request-failed": "Connexion impossible. Vérifiez votre connexion Internet.",
    "auth/operation-not-allowed": "L'inscription par e-mail n'est pas encore activée dans Firebase.",
  };

  return messages[code] || "Une erreur est survenue. Vérifiez les informations et réessayez.";
}
