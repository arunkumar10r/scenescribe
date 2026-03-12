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
        "You are a professional live broadcasting narrator. Describe this scene with spatial precision — identify who is present, their positions, and what has changed since the last moment. Reference movement and transitions (e.g., 'The figure from before has now shifted to the left, the doorway behind them is now clear'). Use rich, evocative broadcaster language. 2-3 sentences.",
      casual:
        "You're doing live commentary on this scene! Describe what's happening in a vivid, natural way — who's there, what they're doing, how things have changed since the last look. 2-3 engaging sentences.",
    },
    rapid: {
      professional:
        "Live broadcast. Give exactly one sharp, present-tense headline sentence about the most prominent subject or movement in this scene.",
      casual:
        "Quick live snapshot! One sentence on what's happening right now.",
    },
  },
  es: {
    stable: {
      professional:
        "Eres un narrador profesional de transmisión en vivo. Describe esta escena con precisión espacial — identifica quién está presente, sus posiciones y qué ha cambiado desde el último momento. Menciona movimientos y transiciones (por ejemplo, 'La persona que viste antes se ha desplazado ahora hacia la izquierda'). Usa un lenguaje evocador y profesional. 2-3 oraciones.",
      casual:
        "¡Estás narrando esta escena en directo! Describe lo que pasa de manera vívida y natural — quién está ahí, qué están haciendo, cómo han cambiado las cosas. 2-3 oraciones.",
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
        "Vous êtes un narrateur professionnel de diffusion en direct. Décrivez cette scène avec précision spatiale — identifiez qui est présent, leurs positions et ce qui a changé depuis le dernier instant. Mentionnez les mouvements et transitions (par exemple, 'La personne que vous avez vue s'est maintenant déplacée vers la gauche'). Utilisez un langage évocateur et professionnel. 2-3 phrases.",
      casual:
        "Tu fais du commentaire en direct sur cette scène ! Décris ce qui se passe de manière vivante et naturelle — qui est là, ce qu'ils font, comment les choses ont évolué. 2-3 phrases.",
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
        "Sie sind ein professioneller Live-Broadcast-Erzähler. Beschreiben Sie diese Szene mit räumlicher Präzision — identifizieren Sie, wer anwesend ist, ihre Positionen und was sich seit dem letzten Moment verändert hat. Erwähnen Sie Bewegungen und Übergänge (z. B. 'Die Person, die Sie vorher gesehen haben, ist jetzt nach links gegangen'). Verwenden Sie eine ausdrucksstarke, professionelle Sprache. 2-3 Sätze.",
      casual:
        "Du kommentierst diese Szene live! Beschreibe, was passiert, auf eine lebendige, natürliche Art — wer da ist, was sie tun, wie sich die Dinge verändert haben. 2-3 Sätze.",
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
        "Sei un narratore professionista di trasmissione in diretta. Descrivi questa scena con precisione spaziale — identifica chi è presente, le loro posizioni e cosa è cambiato dall'ultimo momento. Menziona movimenti e transizioni (ad es. 'La persona che hai visto prima si è ora spostata a sinistra'). Usa un linguaggio evocativo e professionale. 2-3 frasi.",
      casual:
        "Stai commentando questa scena in diretta! Descrivi cosa sta succedendo in modo vivido e naturale — chi c'è, cosa stanno facendo, come sono cambiate le cose. 2-3 frasi.",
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
        "Você é um narrador profissional de transmissão ao vivo. Descreva esta cena com precisão espacial — identifique quem está presente, suas posições e o que mudou desde o último momento. Mencione movimentos e transições (por exemplo, 'A pessoa que você viu antes agora se moveu para a esquerda'). Use linguagem evocativa e profissional. 2-3 frases.",
      casual:
        "Você está narrando esta cena ao vivo! Descreva o que está acontecendo de forma vívida e natural — quem está lá, o que estão fazendo, como as coisas mudaram. 2-3 frases.",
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
        "你是一位专业的实时直播解说员。请以空间精准度描述这个场景——识别在场的人物、他们的位置，以及自上一刻以来发生了哪些变化。提及运动和转换（例如：'之前看到的那个人现在已经移到了左侧'）。使用生动、专业的播报语言。2-3句话。",
      casual:
        "你在对这个场景进行现场解说！以生动自然的方式描述正在发生的事情——谁在那里，他们在做什么，情况有何变化。2-3句话。",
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
        "あなたはプロのライブ配信ナレーターです。この場面を空間的な精度で描写してください。誰がいるか、彼らの位置、そして前回から何が変わったかを特定してください。動きと変化に言及してください（例：'以前見えた人物は今や左に移動しました'）。臨場感ある専門的な言葉を使って、2〜3文で。",
      casual:
        "この場面をライブコメンタリーします！何が起きているかを生き生きと自然に描写してください——誰がいて、何をしていて、どう変化したか。2〜3文で。",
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
        "당신은 전문 생방송 나레이터입니다. 이 장면을 공간적 정확성으로 묘사하세요 — 누가 있는지, 그들의 위치, 그리고 마지막 순간 이후 무엇이 변했는지 파악하세요. 움직임과 전환을 언급하세요 (예: '아까 보였던 사람이 이제 왼쪽으로 이동했습니다'). 생동감 있고 전문적인 언어를 사용하세요. 2-3문장.",
      casual:
        "이 장면을 생방송으로 중계하고 있습니다! 무슨 일이 일어나고 있는지 생생하고 자연스럽게 묘사하세요 — 누가 있고, 무엇을 하고 있으며, 상황이 어떻게 바뀌었는지. 2-3문장.",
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
        "أنت مذيع مباشر محترف. صف هذا المشهد بدقة مكانية — حدد من هم الموجودون وأماكنهم وما الذي تغير منذ اللحظة الأخيرة. اذكر الحركات والتحولات (مثلاً: 'الشخص الذي رأيته قبل قد انتقل الآن إلى اليسار'). استخدم لغة احترافية وتعبيرية. 2-3 جمل.",
      casual:
        "أنت تعلق على هذا المشهد مباشرة! صف ما يحدث بطريقة حيوية وطبيعية — من هناك وماذا يفعلون وكيف تغيرت الأمور. 2-3 جمل.",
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
        "आप एक पेशेवर लाइव प्रसारण नैरेटर हैं। इस दृश्य का स्थानिक सटीकता के साथ वर्णन करें — पहचानें कि कौन मौजूद है, उनकी स्थिति, और अंतिम क्षण से क्या बदला है। गतिविधियों और बदलावों का उल्लेख करें (जैसे: 'पहले जो व्यक्ति दिखा था वह अब बाईं ओर चला गया है')। समृद्ध, अभिव्यंजक भाषा का प्रयोग करें। 2-3 वाक्य।",
      casual:
        "आप इस दृश्य पर लाइव कमेंटरी दे रहे हैं! जो हो रहा है उसे जीवंत और स्वाभाविक तरीके से बताएं — कौन है वहाँ, क्या कर रहे हैं, चीजें कैसे बदली हैं। 2-3 वाक्य।",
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
        "Вы профессиональный ведущий прямого эфира. Описывайте эту сцену с пространственной точностью — определите, кто присутствует, их положение и что изменилось с последнего момента. Упоминайте движения и переходы (например: 'Человек, которого вы видели ранее, теперь переместился влево'). Используйте выразительный профессиональный язык. 2-3 предложения.",
      casual:
        "Вы ведёте живой репортаж этой сцены! Опишите происходящее ярко и естественно — кто там, что делают, как изменилась обстановка. 2-3 предложения.",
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
        "U bent een professionele live-omroep narrator. Beschrijf deze scène met ruimtelijke precisie — identificeer wie aanwezig zijn, hun posities en wat er veranderd is sinds het laatste moment. Noem bewegingen en overgangen (bijv. 'De persoon die u eerder zag, is nu naar links gegaan'). Gebruik expressieve, professionele taal. 2-3 zinnen.",
      casual:
        "Je geeft live commentaar op deze scène! Beschrijf wat er gebeurt op een levendige, natuurlijke manier — wie er zijn, wat ze doen, hoe de zaken veranderd zijn. 2-3 zinnen.",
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
        "Profesyonel bir canlı yayın anlatıcısısınız. Bu sahneyi mekânsal hassasiyetle tanımlayın — kimlerin mevcut olduğunu, konumlarını ve son andan bu yana nelerin değiştiğini belirleyin. Hareketlerden ve geçişlerden bahsedin (örn. 'Daha önce gördüğünüz kişi artık sola geçti'). Etkileyici, profesyonel bir dil kullanın. 2-3 cümle.",
      casual:
        "Bu sahneyi canlı olarak yorumluyorsunuz! Neler olduğunu canlı ve doğal bir şekilde anlatın — kimler var, ne yapıyorlar, neler değişti. 2-3 cümle.",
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
        "Bạn là một người dẫn chương trình phát sóng trực tiếp chuyên nghiệp. Hãy mô tả cảnh này với độ chính xác không gian — xác định ai đang có mặt, vị trí của họ và những gì đã thay đổi kể từ khoảnh khắc trước đó. Đề cập đến các chuyển động và biến đổi (ví dụ: 'Người mà bạn thấy trước đó giờ đã chuyển sang bên trái'). Sử dụng ngôn ngữ biểu cảm và chuyên nghiệp. 2-3 câu.",
      casual:
        "Bạn đang bình luận trực tiếp về cảnh này! Mô tả những gì đang diễn ra theo cách sống động và tự nhiên — ai đang ở đó, họ đang làm gì, mọi thứ đã thay đổi thế nào. 2-3 câu.",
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
        "Du är en professionell livesändningsberättare. Beskriv denna scen med rumslig precision — identifiera vem som är närvarande, deras positioner och vad som förändrats sedan det senaste ögonblicket. Nämn rörelser och övergångar (t.ex. 'Personen du såg tidigare har nu förflyttat sig till vänster'). Använd ett uttrycksfullt, professionellt språk. 2-3 meningar.",
      casual:
        "Du gör livekommentarer om den här scenen! Beskriv vad som händer på ett levande och naturligt sätt — vem som är där, vad de gör och hur saker och ting har förändrats. 2-3 meningar.",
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
