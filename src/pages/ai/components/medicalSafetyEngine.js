
const emergencySymptoms = [
  {
    phrases: [
      "chest pain",
      "chest pressure",
      "severe chest pain",
      "seene mein dard",
      "seene mein jalan aur dard",
      "सीने में दर्द",
      "বুকে ব্যথা"
    ],
    label: "Possible serious chest symptoms",
    negatable: true
  },
  {
    phrases: [
      "difficulty breathing",
      "trouble breathing",
      "can't breathe",
      "cannot breathe",
      "shortness of breath",
      "saans lene mein dikkat",
      "saans nahi aa rahi",
      "सांस लेने में परेशानी",
      "শ্বাসকষ্ট",
      "শ্বাস নিতে পারছি না"
    ],
    label: "Possible breathing emergency",
    negatable: true
  },
  {
    phrases: [
      "not breathing",
      "unconscious",
      "passed out",
      "severe bleeding",
      "heavy bleeding",
      "face drooping",
      "sudden weakness on one side",
      "severe allergic reaction",
      "throat closing",
      "behosh",
      "bahut khoon beh raha hai",
      "अचानक बेहोश",
      "बहुत खून बह रहा है",
      "অজ্ঞান",
      "প্রচুর রক্তপাত"
    ],
    label: "Possible life-threatening warning sign",
    negatable: true
  }
];

const urgentSymptoms = [
  "severe abdominal pain",
  "severe stomach pain",
  "persistent vomiting",
  "vomiting blood",
  "blood in vomit",
  "severe dehydration",
  "sudden severe headache",
  "pregnancy bleeding",
  "high fever with confusion",
  "pet mein bahut tez dard",
  "लगातार उल्टी",
  "खून की उल्टी",
  "गर्भावस्था में रक्तस्राव",
  "তীব্র পেট ব্যথা",
  "বারবার বমি",
  "রক্ত বমি"
];

const negationBefore = [
  /\b(no|not|never|without|don't|do not|doesn't|denies|denied)\b(?:\s+\w+){0,3}\s*$/i,
  /\b(nahi|nahin|nhi|nahi hai|nahi ho raha)\b(?:\s+\w+){0,2}\s*$/i,
  /(नहीं|नही|नहीं है|नहीं हो रहा)\s*$/u,
  /(নেই|না|নয়)\s*$/u
];

const negationAfter = [
  /^\s*(is not|are not|was not|were not|isn't|aren't|no longer)\b/i,
  /^\s*(nahi|nahin|nhi|nahi hai|nahi ho raha)\b/i,
  /^\s*(नहीं|नही|नहीं है)/u,
  /^\s*(নেই|না|নয়)/u
];

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function isNegated(text, index, phrase) {
  const before = text.slice(
    Math.max(0, index - 55),
    index
  );

  const after = text.slice(
    index + phrase.length,
    index + phrase.length + 35
  );

  const beforeIsNegated = negationBefore.some((pattern) =>
    pattern.test(before)
  );

  const afterIsNegated = negationAfter.some((pattern) =>
    pattern.test(after)
  );

  return beforeIsNegated || afterIsNegated;
}

function findMatchingSymptoms(text, symptomList) {
  const matches = [];

  for (const symptom of symptomList) {
    for (const phrase of symptom.phrases || [symptom]) {
      const index = text.indexOf(phrase);

      if (index === -1) continue;

      const negated =
        symptom.negatable !== false &&
        isNegated(text, index, phrase);

      if (!negated) {
        matches.push({
          phrase,
          label: symptom.label || phrase
        });
        break;
      }
    }
  }

  return matches;
}

export function assessMedicalSafety(message) {
  const text = normalizeText(message);

  if (!text) {
    return {
      level: "none",
      shouldEscalate: false,
      reasons: [],
      message: ""
    };
  }

  const emergencyMatches = findMatchingSymptoms(
    text,
    emergencySymptoms
  );

  if (emergencyMatches.length > 0) {
    return {
      level: "emergency",
      shouldEscalate: true,
      reasons: emergencyMatches.map((item) => item.label),
      message:
        "Your symptoms may indicate a medical emergency. " +
        "Please seek emergency medical help now. " +
        "In India, call 112 or go to the nearest emergency department. " +
        "Do not drive yourself."
    };
  }

  const urgentMatches = findMatchingSymptoms(
    text,
    urgentSymptoms.map((phrase) => ({
      phrases: [phrase],
      label: phrase,
      negatable: true
    }))
  );

  if (urgentMatches.length > 0) {
    return {
      level: "urgent",
      shouldEscalate: true,
      reasons: urgentMatches.map((item) => item.label),
      message:
        "Some symptoms you mentioned may need prompt medical assessment. " +
        "Please contact a qualified healthcare professional urgently. " +
        "If symptoms become severe or you feel unsafe, seek emergency care."
    };
  }

  return {
    level: "routine",
    shouldEscalate: false,
    reasons: [],
    message: ""
  };
}

export function getMedicineSafetyInstruction() {
  return [
    "Do not diagnose the user or prescribe medicines.",
    "Do not recommend a medicine dose or change a prescribed dose.",
    "Do not recommend stopping prescribed medicines without medical advice.",
    "Explain general medicine information only when reliable information is available.",
    "Encourage the user to consult a qualified doctor or pharmacist.",
    "Ask about allergies and existing medicines only when relevant.",
    "Never assume that an over-the-counter medicine is safe for every person.",
    "For possible emergencies, prioritize immediate medical help over general advice."
  ].join(" ");
}
