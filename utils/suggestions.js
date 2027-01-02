// General wellbeing suggestions per mood. Not medical advice.
// Wording is intentionally cautious ("may help"); each tip cites a public source.

export const SOURCES = {
  whoActivity: {
    label: "WHO – Physical activity fact sheet",
    url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  },
  whoDiet: {
    label: "WHO – Healthy diet fact sheet",
    url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  },
  nimh: {
    label: "NIMH – Caring for Your Mental Health",
    url: "https://www.nimh.nih.gov/health/topics/caring-for-your-mental-health",
  },
  cdcSleep: {
    label: "CDC – About Sleep",
    url: "https://www.cdc.gov/sleep/about/index.html",
  },
  cochrane: {
    label: "Cochrane Review – Exercise for depression (Cooney et al., 2013)",
    url: "https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD004366.pub6/full",
  },
};

export const suggestions = {
  happy: {
    intro:
      "Positive, energised moods go hand in hand with feel-good chemistry (for example dopamine and endorphins). Keep the rhythm going.",
    tips: [
      { icon: "🏃", title: "Keep moving", text: "Regular activity helps sustain mood. Adults are advised to aim for about 150–300 minutes of moderate activity a week.", source: "whoActivity" },
      { icon: "🥗", title: "Eat regular, varied meals", text: "Plenty of vegetables, fruit, whole grains and legumes supports steady energy.", source: "whoDiet" },
      { icon: "🤝", title: "Share it", text: "Staying connected with people you like is part of looking after your mental health.", source: "nimh" },
    ],
  },
  calm: {
    intro:
      "A calm, pleasant state usually means your stress response (e.g. cortisol) is settled. Protect what is working.",
    tips: [
      { icon: "🌙", title: "Protect your sleep", text: "Adults generally need 7 or more hours a night; consistent bed and wake times help.", source: "cdcSleep" },
      { icon: "🚶", title: "Gentle daily movement", text: "Walking, stretching or yoga count towards your weekly activity.", source: "whoActivity" },
      { icon: "📓", title: "Note what helps", text: "Writing down what made today feel calm makes it easier to repeat.", source: "nimh" },
    ],
  },
  low: {
    intro:
      "Low mood can go with lower energy and disrupted sleep. Small, doable steps usually work better than big changes.",
    tips: [
      { icon: "🚶", title: "Start with a short walk", text: "Exercise is associated with lower depressive symptoms in controlled studies. Even 10 minutes outside is a start.", source: "cochrane" },
      { icon: "☀️", title: "Get daylight, keep a routine", text: "Regular sleep and wake times and some daylight can support your body clock.", source: "cdcSleep" },
      { icon: "🍲", title: "Regular meals", text: "Skipping meals can worsen energy and mood. Aim for simple, balanced meals at regular times.", source: "whoDiet" },
      { icon: "💬", title: "Reach out", text: "Talking to someone you trust helps. If low mood lasts more than two weeks or feels heavy, please speak to a health professional.", source: "nimh" },
    ],
  },
  anxious: {
    intro:
      "Tense, high-energy states are linked to the body's stress response (adrenaline and cortisol). Slowing down your body can help your mind follow.",
    tips: [
      { icon: "🌬️", title: "Slow your breathing", text: "Try breathing in for 4 and out for 6 for a few minutes. Relaxation techniques are among the self-care steps NIMH describes.", source: "nimh" },
      { icon: "🏃", title: "Move off the tension", text: "Moderate activity such as brisk walking can help release built-up stress.", source: "whoActivity" },
      { icon: "☕", title: "Go easy on caffeine", text: "Caffeine can increase jitteriness for some people, so consider cutting back when you feel wound up.", source: "nimh" },
      { icon: "🌙", title: "Wind down in the evening", text: "Keep screens and heavy meals away from bedtime to protect sleep.", source: "cdcSleep" },
    ],
  },
  tired: {
    intro:
      "Low energy often reflects sleep debt, irregular meals or too little movement. Start with the basics.",
    tips: [
      { icon: "😴", title: "Prioritise sleep", text: "Aim for 7 or more hours and keep a consistent schedule, including weekends.", source: "cdcSleep" },
      { icon: "🍌", title: "Steady fuel", text: "Regular meals with whole grains, protein, fruit and vegetables can help avoid energy dips.", source: "whoDiet" },
      { icon: "🚶", title: "Light activity", text: "A short walk can feel more energising than resting; avoid intense exercise late at night.", source: "whoActivity" },
    ],
  },
};

export const DISCLAIMER =
  "General wellbeing information only, not medical advice or a diagnosis. Mood scores from a few check-ins cannot measure hormone levels. If you are struggling, please contact a health professional or local support line.";
