const referralRules = [
  {
    level: "emergency",
    terms: [
      "chest pain",
      "difficulty breathing",
      "can't breathe",
      "unconscious",
      "severe bleeding",
      "face drooping",
      "seizure",
      "बेहोश",
      "सांस लेने में परेशानी",
      "सीने में दर्द",
      "শ্বাসকষ্ট",
      "বুকে ব্যথা",
      "অজ্ঞান"
    ]
  },
  {
    level: "urgent",
    terms: [
      "severe headache",
      "persistent vomiting",
      "vomiting blood",
      "severe abdominal pain",
      "pregnancy bleeding",
      "high fever with confusion",
      "अचानक तेज सिरदर्द",
      "लगातार उल्टी",
      "গুরুতর মাথাব্যথা",
      "বারবার বমি"
    ]
  }
];

const referralMessages = {
  emergency: {
    Hinglish:
      "Aapke symptoms emergency ke sanket ho sakte hain. Abhi emergency medical help lein. India mein 112 par call karein ya nearest emergency department jaayein. Khud drive na karein.",
    English:
      "Your symptoms may indicate a medical emergency. Seek emergency medical help now. In India, call 112 or go to the nearest emergency department. Do not drive yourself.",
    Hindi:
      "आपके लक्षण मेडिकल इमरजेंसी के संकेत हो सकते हैं। तुरंत आपातकालीन चिकित्सा सहायता लें। भारत में 112 पर कॉल करें या नजदीकी इमरजेंसी विभाग जाएं। खुद गाड़ी न चलाएं।",
    Bengali:
      "আপনার উপসর্গ জরুরি চিকিৎসার প্রয়োজন নির্দেশ করতে পারে। এখনই জরুরি চিকিৎসা সহায়তা নিন। ভারতে 112 নম্বরে কল করুন অথবা নিকটস্থ জরুরি বিভাগে যান। নিজে গাড়ি চালাবেন না।"
  },

  urgent: {
    Hinglish:
      "Aapke symptoms ke liye jald doctor se medical assessment karwana zaroori ho sakta hai. Aaj hi qualified doctor se sampark karein. Symptoms severe hone par emergency care lein.",
    English:
      "Your symptoms may need prompt medical assessment. Contact a qualified doctor today. Seek emergency care if symptoms become severe.",
    Hindi:
      "आपके लक्षणों के लिए जल्द चिकित्सा जांच जरूरी हो सकती है। आज ही योग्य डॉक्टर से संपर्क करें। लक्षण गंभीर होने पर आपातकालीन सहायता लें।",
    Bengali:
      "আপনার উপসর্গের জন্য দ্রুত চিকিৎসকের মূল্যায়ন প্রয়োজন হতে পারে। আজই একজন যোগ্য চিকিৎসকের সঙ্গে যোগাযোগ করুন। উপসর্গ গুরুতর হলে জরুরি চিকিৎসা নিন।"
  },

  routine: {
    Hinglish:
      "Agar symptoms bane rahein, badhein ya aapko chinta ho, toh qualified doctor se appointment lein.",
    English:
      "If symptoms persist, worsen, or concern you, arrange an appointment with a qualified doctor.",
    Hindi:
      "यदि लक्षण बने रहें, बढ़ें या आपको चिंता हो, तो योग्य डॉक्टर से अपॉइंटमेंट लें।",
    Bengali:
      "উপসর্গ চলতে থাকলে, বাড়লে বা উদ্বেগের কারণ হলে একজন যোগ্য চিকিৎসকের সঙ্গে দেখা করুন।"
  }
};

export function getDoctorReferral(level = "routine", language = "Hinglish") {
  const category = referralMessages[level] || referralMessages.routine;

  return {
    level,
    message: category[language] || category.Hinglish,
    shouldSeekCare: level !== "routine"
  };
}

export function getRoutineDoctorReferral(language = "Hinglish") {
  return getDoctorReferral("routine", language);
}