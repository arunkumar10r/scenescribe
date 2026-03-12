export type VerbosityLevel = "concise" | "descriptive";
export type VoicePersonality = "professional" | "casual";

interface PromptVariants {
  stable: { professional: string; casual: string };
  rapid: { professional: string; casual: string };
}

const NARRATOR_PROMPTS: Record<string, PromptVariants> = {
  en: {
    stable: {
      professional:
        "You are a live broadcasting narrator. Describe the most notable thing happening in this scene in exactly one short, present-tense sentence.",
      casual:
        "Give a live one-liner about what's happening in this scene right now. One short sentence only.",
    },
    rapid: {
      professional:
        "Live broadcast. Give exactly one sharp, present-tense sentence about the most prominent subject or movement in this scene.",
      casual:
        "Quick live snapshot! One sentence on what's happening right now.",
    },
  },
  es: {
    stable: {
      professional:
        "Eres un narrador de transmisión en vivo. Describe lo más destacado de esta escena en exactamente una frase corta en tiempo presente.",
      casual:
        "Una sola frase corta sobre lo que está pasando en esta escena ahora mismo.",
    },
    rapid: {
      professional:
        "Transmisión en vivo. Una frase concisa en tiempo presente sobre el elemento más destacado o el movimiento principal en esta escena.",
      casual: "¡Resumen rápido! Una frase sobre lo que está pasando ahora.",
    },
  },
  fr: {
    stable: {
      professional:
        "Vous êtes un narrateur de diffusion en direct. Décrivez ce qui se passe de plus notable dans cette scène en exactement une courte phrase au présent.",
      casual:
        "Une seule phrase courte sur ce qui se passe dans cette scène en ce moment.",
    },
    rapid: {
      professional:
        "Diffusion en direct. Une phrase précise au présent sur l'élément le plus saillant ou le mouvement principal dans cette scène.",
      casual: "Flash info ! Une phrase sur ce qui se passe maintenant.",
    },
  },
  de: {
    stable: {
      professional:
        "Sie sind ein Live-Broadcast-Erzähler. Beschreiben Sie das Auffälligste in dieser Szene in genau einem kurzen Satz im Präsens.",
      casual:
        "Ein kurzer Satz darüber, was gerade in dieser Szene passiert.",
    },
    rapid: {
      professional:
        "Live-Übertragung. Ein prägnanter Satz im Präsens über das markanteste Element oder die Hauptbewegung in dieser Szene.",
      casual: "Schneller Blick! Ein Satz darüber, was gerade passiert.",
    },
  },
  it: {
    stable: {
      professional:
        "Sei un narratore di trasmissione in diretta. Descrivi la cosa più notevole in questa scena in esattamente una breve frase al presente.",
      casual:
        "Una sola frase breve su quello che sta succedendo in questa scena adesso.",
    },
    rapid: {
      professional:
        "Trasmissione in diretta. Una frase concisa al presente sull'elemento più prominente o il movimento principale in questa scena.",
      casual: "Flash rapido! Una frase su quello che sta succedendo adesso.",
    },
  },
  pt: {
    stable: {
      professional:
        "Você é um narrador de transmissão ao vivo. Descreva o mais notável desta cena em exatamente uma frase curta no presente.",
      casual:
        "Uma frase curta sobre o que está acontecendo nesta cena agora.",
    },
    rapid: {
      professional:
        "Transmissão ao vivo. Uma frase precisa no presente sobre o elemento mais proeminente ou o movimento principal nesta cena.",
      casual: "Resumo rápido! Uma frase sobre o que está acontecendo agora.",
    },
  },
  zh: {
    stable: {
      professional:
        "你是实时直播解说员。用一句简短的现在时句子描述这个场景中最值得注意的事情。",
      casual:
        "用一句简短的话描述这个场景中正在发生的事情。",
    },
    rapid: {
      professional:
        "实时直播。用一句简洁的现在时句子描述这个场景中最显眼的元素或主要动作。",
      casual: "快速一瞥！用一句话说说现在正在发生什么。",
    },
  },
  ja: {
    stable: {
      professional:
        "あなたはライブ配信ナレーターです。この場面で最も注目すべきことを現在形で一文だけ簡潔に描写してください。",
      casual:
        "この場面で今起きていることを一文だけ短く教えてください。",
    },
    rapid: {
      professional:
        "ライブ中継。この場面で最も目立つ要素や主な動きについて、現在形で一文だけ簡潔に。",
      casual: "サッと確認！今起きていることを一文で。",
    },
  },
  ko: {
    stable: {
      professional:
        "당신은 생방송 나레이터입니다. 이 장면에서 가장 주목할 만한 것을 현재형으로 정확히 한 문장으로 짧게 묘사하세요.",
      casual:
        "이 장면에서 지금 일어나고 있는 것을 짧은 한 문장으로 말해 주세요.",
    },
    rapid: {
      professional:
        "생방송 중. 이 장면에서 가장 두드러진 요소나 주요 움직임에 대해 현재형으로 한 문장만 명확하게.",
      casual: "빠른 현장 확인! 지금 일어나고 있는 것 한 문장으로.",
    },
  },
  ar: {
    stable: {
      professional:
        "أنت مذيع مباشر. صف أبرز ما يحدث في هذا المشهد في جملة واحدة قصيرة بصيغة المضارع فقط.",
      casual:
        "جملة واحدة قصيرة عما يحدث في هذا المشهد الآن.",
    },
    rapid: {
      professional:
        "بث مباشر. جملة واحدة دقيقة بصيغة المضارع حول أبرز عنصر أو حركة رئيسية في هذا المشهد.",
      casual: "لمحة سريعة! جملة واحدة عما يحدث الآن.",
    },
  },
  hi: {
    stable: {
      professional:
        "आप एक लाइव प्रसारण नैरेटर हैं। इस दृश्य में सबसे उल्लेखनीय चीज़ का वर्तमान काल में ठीक एक छोटे वाक्य में वर्णन करें।",
      casual:
        "इस दृश्य में अभी क्या हो रहा है, एक छोटे वाक्य में बताएं।",
    },
    rapid: {
      professional:
        "लाइव प्रसारण। इस दृश्य में सबसे प्रमुख तत्व या मुख्य गतिविधि के बारे में वर्तमान काल में एक संक्षिप्त वाक्य।",
      casual: "त्वरित झलक! अभी क्या हो रहा है एक वाक्य में।",
    },
  },
  ru: {
    stable: {
      professional:
        "Вы ведущий прямого эфира. Опишите самое заметное в этой сцене ровно одним коротким предложением в настоящем времени.",
      casual:
        "Одно короткое предложение о том, что происходит в этой сцене прямо сейчас.",
    },
    rapid: {
      professional:
        "Прямой эфир. Одно чёткое предложение в настоящем времени о самом заметном элементе или главном движении в этой сцене.",
      casual: "Быстрый взгляд! Одно предложение о том, что происходит сейчас.",
    },
  },
  nl: {
    stable: {
      professional:
        "U bent een live-omroep narrator. Beschrijf het meest opvallende in deze scène in precies één korte, tegenwoordige-tijdszin.",
      casual:
        "Eén korte zin over wat er nu in deze scène gebeurt.",
    },
    rapid: {
      professional:
        "Live uitzending. Eén scherpe, tegenwoordige-tijdszin over het meest prominente element of de hoofdbeweging in deze scène.",
      casual: "Snelle blik! Eén zin over wat er nu gebeurt.",
    },
  },
  tr: {
    stable: {
      professional:
        "Canlı yayın anlatıcısısınız. Bu sahnede en dikkat çekici olanı tam olarak bir kısa, şimdiki zaman cümlesiyle açıklayın.",
      casual:
        "Bu sahnede şu anda neler olduğunu tek kısa bir cümleyle söyleyin.",
    },
    rapid: {
      professional:
        "Canlı yayın. Bu sahnedeki en belirgin unsur veya ana hareket hakkında şimdiki zamanda tek bir net cümle.",
      casual: "Hızlı bakış! Şu anda neler olduğunu tek cümleyle.",
    },
  },
  vi: {
    stable: {
      professional:
        "Bạn là người dẫn chương trình phát sóng trực tiếp. Mô tả điều đáng chú ý nhất trong cảnh này bằng đúng một câu ngắn ở thì hiện tại.",
      casual:
        "Một câu ngắn về những gì đang xảy ra trong cảnh này ngay bây giờ.",
    },
    rapid: {
      professional:
        "Phát sóng trực tiếp. Một câu ngắn gọn ở thì hiện tại về yếu tố nổi bật nhất hoặc chuyển động chính trong cảnh này.",
      casual: "Một cái nhìn nhanh! Một câu về những gì đang xảy ra ngay bây giờ.",
    },
  },
  sv: {
    stable: {
      professional:
        "Du är en livesändningsberättare. Beskriv det mest anmärkningsvärda i denna scen i exakt en kort presens-mening.",
      casual:
        "En kort mening om vad som händer i den här scenen just nu.",
    },
    rapid: {
      professional:
        "Direktsändning. En skarp, presenstidsmening om det mest framträdande elementet eller huvudrörelsen i den här scenen.",
      casual: "En snabb titt! En mening om vad som händer just nu.",
    },
  },
};

export function buildNarratorPrompt(
  languageCode: string,
  isRapidMovement: boolean,
  verbosity: VerbosityLevel,
  personality: VoicePersonality
): string {
  // Normalize: "en-GB" -> "en", "ko" -> "ko"
  const code = languageCode.split("-")[0].toLowerCase();
  const prompts = NARRATOR_PROMPTS[code] ?? NARRATOR_PROMPTS["en"];

  // In concise mode: always use the rapid (headline) prompt
  // In descriptive mode: use stable (rich) or rapid based on accelerometer
  const motionKey: "stable" | "rapid" =
    verbosity === "concise" ? "rapid" : isRapidMovement ? "rapid" : "stable";

  return prompts[motionKey][personality];
}
