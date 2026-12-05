
const highRiskTerms = {
  pregnancy: [
    "pregnant",
    "pregnancy",
    "गर्भवती",
    "গর্ভবতী"
  ],

  child: [
    "my baby",
    "my child",
    "my infant",
    "my toddler",
    "for my child",
    "बच्चा",
    "बच्चे",
    "শিশু",
    "বাচ্চা"
  ],

  elderly: [
    "elderly",
    "senior citizen",
    "old age",
    "बुजुर्ग",
    "বয়স্ক"
  ],

  allergies: [
    "medicine allergy",
    "drug allergy",
    "allergic to medicine",
    "दवा से एलर्जी",
    "ওষুধে অ্যালার্জি"
  ],

  multipleMedicines: [
    "multiple medicines",
    "many medicines",
    "taking several medicines",
    "कई दवाइयां",
    "অনেক ওষুধ"
  ]
};

const unsafeMedicineRequests = [
  "which medicine should i take",
  "what medicine should i take",
  "tell me the dosage",
  "how many tablets should i take",
  "prescribe me medicine",
  "which antibiotic should i take",
  "कौन सी दवा लूं",
  "कितनी गोली लूं",
  "दवा की खुराक बताएं",
  "কোন ওষুধ খাব",
  "কতগুলি ট্যাবলেট খাব"
];

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function assessMedicineSafety(message) {
  const text = normalizeText(message);

  const riskFactors = [];

  for (const [category, terms] of Object.entries(highRiskTerms)) {
    if (terms.some((term) => text.includes(term))) {
      riskFactors.push(category);
    }
  }

  const medicineAdviceRequested = unsafeMedicineRequests.some(
    (term) => text.includes(term)
  );

  return {
    hasHighRiskFactor: riskFactors.length > 0,
    riskFactors,
    medicineAdviceRequested,
    shouldUseExtraCaution:
      riskFactors.length > 0 || medicineAdviceRequested
  };
}

export function getMedicineSafetyMessage(language = "Hinglish") {
  const messages = {
    Hinglish:
      "Medicine ki safety aapki age, allergies, existing medicines aur health conditions par depend karti hai. Bina qualified doctor ya pharmacist ki salah ke medicine ya dosage decide na karein.",

    English:
      "Medicine safety depends on your age, allergies, current medicines and health conditions. Do not decide on a medicine or dosage without advice from a qualified doctor or pharmacist.",

    Hindi:
      "दवा की सुरक्षा आपकी उम्र, एलर्जी, वर्तमान दवाओं और स्वास्थ्य स्थितियों पर निर्भर करती है। योग्य डॉक्टर या फार्मासिस्ट की सलाह के बिना दवा या उसकी खुराक तय न करें।",

    Bengali:
      "ওষুধের নিরাপত্তা আপনার বয়স, অ্যালার্জি, চলতি ওষুধ এবং স্বাস্থ্যের অবস্থার উপর নির্ভর করে। যোগ্য চিকিৎসক বা ফার্মাসিস্টের পরামর্শ ছাড়া ওষুধ বা তার মাত্রা নির্ধারণ করবেন না।"
  };

  return messages[language] || messages.Hinglish;
}
