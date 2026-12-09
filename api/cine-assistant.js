const OPENAI_URL = "https://api.openai.com/v1/responses";
const MODEL = "gpt-4.1-mini";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      error: "L'assistant IA n'est pas encore configuré. Ajoutez OPENAI_API_KEY dans les variables d'environnement Vercel.",
    });
  }

  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim().slice(0, 500) : "";
  const taste = Array.isArray(req.body?.taste)
    ? req.body.taste.filter((item) => typeof item === "string").slice(0, 8).join(", ").slice(0, 500)
    : "";

  if (!prompt) return res.status(400).json({ error: "Décrivez le film ou la série que vous recherchez." });

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model: MODEL,
        instructions: [
          "Tu es le conseiller cinéma francophone de La Bobine.",
          "Réponds en français, avec chaleur, précision et sans inventer de titres.",
          "Analyse la demande et les goûts fournis. Propose une courte explication personnalisée, puis trois requêtes de recherche simples pour retrouver des œuvres dans TMDB.",
          "Les requêtes doivent être des genres, thèmes, ambiances ou titres connus, pas des phrases longues.",
          "Ne prétends pas avoir vérifié la disponibilité en streaming.",
          "Retourne uniquement les champs conformes au schéma JSON.",
        ].join(" "),
        input: `Demande : ${prompt}\nŒuvres aimées ou consultées : ${taste || "Aucune préférence enregistrée"}`,
        text: {
          format: {
            type: "json_schema",
            name: "cine_recommendations",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                message: { type: "string" },
                searchQueries: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: ["message", "searchQueries"],
            },
          },
        },
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      console.error("OpenAI cinema assistant error:", response.status, payload.error?.code || payload.error?.type || "request_failed");
      if (response.status === 429) {
        return res.status(429).json({ error: "Le service IA a atteint sa limite de crédits ou de requêtes. Vérifiez votre compte API OpenAI." });
      }
      return res.status(502).json({ error: "Le conseiller cinéma est temporairement indisponible. Réessayez dans quelques instants." });
    }

    const outputText = payload.output?.flatMap((item) => item.content || [])
      .find((item) => item.type === "output_text")?.text;
    if (!outputText) throw new Error("Missing structured output");

    const result = JSON.parse(outputText);
    return res.status(200).json({
      message: String(result.message || ""),
      searchQueries: (Array.isArray(result.searchQueries) ? result.searchQueries : [])
        .filter((query) => typeof query === "string")
        .slice(0, 3),
      model: MODEL,
    });
  } catch (error) {
    console.error("La Bobine AI assistant error:", error?.name || "unknown_error");
    return res.status(502).json({ error: "Impossible de contacter le conseiller cinéma pour le moment." });
  }
}
