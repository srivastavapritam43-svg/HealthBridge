
const symptomQuestions = {
  duration: {
    key: "duration",
    question: {
      Hinglish: "Ye problem kab se ho rahi hai?",
      English: "How long have you been experiencing this?",
      Hindi: "यह समस्या कब से हो रही है?",
      Bengali: "এই সমস্যা কতদিন ধরে হচ্ছে?"
    }
  },
  severity: {
    key: "severity",
    question: {
      Hinglish: "Aapki problem kitni severe hai?",
      English: "How severe is the problem?",
      Hindi: "आपकी समस्या कितनी गंभीर है?",
      Bengali: "সমস্যাটি কতটা গুরুতর?"
    }
  },
  associated: {
    key: "associated",
    question: {
      Hinglish: "Kya iske saath koi aur symptoms bhi hain?",
      English: "Do you have any other symptoms?",
      Hindi: "क्या इसके साथ कोई अन्य लक्षण भी हैं?",
      Bengali: "এর সঙ্গে কি অন্য কোনো উপসর্গও আছে?"
    }
  }
};

const severityOptions = {
  Hinglish: ["Mild", "Moderate", "Severe"],
  English: ["Mild", "Moderate", "Severe"],
  Hindi: ["हल्का", "मध्यम", "गंभीर"],
  Bengali: ["হালকা", "মাঝারি", "গুরুতর"]
};

export function createAssessment() {
  return {
    answers: {},
    askedQuestions: [],
    completed: false
  };
}

export function getNextAssessmentQuestion(assessment, language = "Hinglish") {
  if (!assessment || assessment.completed) return null;

  const order = ["duration", "severity", "associated"];

  for (const key of order) {
    if (!assessment.askedQuestions.includes(key)) {
      return {
        key,
        question: symptomQuestions[key].question[language] ||
          symptomQuestions[key].question.Hinglish,
        options: key === "severity"
          ? severityOptions[language] || severityOptions.Hinglish
          : null
      };
    }
  }

  return null;
}

export function saveAssessmentAnswer(assessment, key, answer) {
  if (!assessment || !key || !answer) {
    return assessment;
  }

  const updated = {
    ...assessment,
    answers: {
      ...assessment.answers,
      [key]: answer
    },
    askedQuestions: assessment.askedQuestions.includes(key)
      ? assessment.askedQuestions
      : [...assessment.askedQuestions, key]
  };

  updated.completed = ["duration", "severity", "associated"]
    .every(question => updated.askedQuestions.includes(question));

  return updated;
}

export function getAssessmentSummary(assessment) {
  if (!assessment) return "";

  return Object.entries(assessment.answers)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}
