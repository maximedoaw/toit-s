"use server";

export async function generateMaintenanceSuggestions(type: string, description: string, context: "INITIAL" | "INTERVENTION" | "AWARENESS" = "INITIAL") {
  try {
    const prompt = context === "INITIAL" 
      ? `En tant qu'assistant expert en maintenance sanitaire, propose 3 conseils précis, techniques et opérationnels pour un agent qui va intervenir sur le problème suivant :
         Type : ${type}
         Description du citoyen : ${description}
         
         REQUIS : Chaque point doit couvrir un aspect DIFFÉRENT (ex: 1. Sécurité/EPI, 2. Technique pure, 3. Hygiène). 
         Évite les répétitions. Réponds en 3 points courts avec des emojis. Réponds en français.`
      : context === "INTERVENTION"
      ? `En tant qu'analyste expert, examine ce rapport d'intervention pour un problème de type "${type}". 
         Rapport de l'agent : "${description}"
         
         Génère 3 recommandations stratégiques pour l'avenir. 
         REQUIS : Varie les thématiques (ex: 1. Durabilité, 2. Prévention, 3. Relation citoyen).
         Ne donne pas de conseils génériques. Sois spécifique et professionnel.
         Réponds en 3 points courts avec des emojis. Réponds en français.`
      : `En tant qu'expert en sensibilisation et sécurité sanitaire haut de gamme, analyse ce rapport validé :
         Problème initial : ${type}
         Action réalisée : ${description}
         
         Crée un débriefing inspirant en 3 points distincts :
         1. CONSEIL SÉCURITÉ : Rappel de prudence spécifique.
         2. SENSIBILISATION : Comment éduquer les usagers sur ce point précis.
         3. HYGIÈNE PRO : Une astuce de pro pour la propreté.
         
         Utilise un vocabulaire varié et motivant. Réponds en 3 points avec des emojis. Réponds en français.`;

    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/gemini`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la génération des suggestions");
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "Impossible de générer des suggestions pour le moment.";
  }
}
