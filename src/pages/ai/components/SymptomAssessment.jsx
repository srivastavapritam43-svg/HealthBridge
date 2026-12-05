
import { useState } from "react";
import "./SymptomAssessment.css";

import {
  createAssessment,
  getNextAssessmentQuestion,
  saveAssessmentAnswer,
  getAssessmentSummary
} from "./symptomAssessmentLogic.js";

export default function SymptomAssessment({
  language = "Hinglish",
  onComplete,
  onCancel
}) {
  const [assessment, setAssessment] = useState(() =>
    createAssessment()
  );

  const [answer, setAnswer] = useState("");

  const question = getNextAssessmentQuestion(
    assessment,
    language
  );

  const labels = {
    Hinglish: {
      title: "Symptom Assessment",
      next: "Next",
      finish: "Complete Assessment",
      cancel: "Cancel",
      placeholder: "Apna answer likhein...",
      completed: "Assessment complete!",
      summary: "Aapke answers ka summary:",
      empty: "Please apna answer enter karein."
    },
    English: {
      title: "Symptom Assessment",
      next: "Next",
      finish: "Complete Assessment",
      cancel: "Cancel",
      placeholder: "Enter your answer...",
      completed: "Assessment completed!",
      summary: "Your answer summary:",
      empty: "Please enter your answer."
    },
    Hindi: {
      title: "लक्षण मूल्यांकन",
      next: "आगे बढ़ें",
      finish: "पूरा करें",
      cancel: "रद्द करें",
      placeholder: "अपना जवाब लिखें...",
      completed: "मूल्यांकन पूरा हुआ!",
      summary: "आपके जवाबों का सारांश:",
      empty: "कृपया अपना जवाब लिखें।"
    },
    Bengali: {
      title: "উপসর্গ মূল্যায়ন",
      next: "পরবর্তী",
      finish: "সম্পন্ন করুন",
      cancel: "বাতিল",
      placeholder: "আপনার উত্তর লিখুন...",
      completed: "মূল্যায়ন সম্পন্ন!",
      summary: "আপনার উত্তরের সারাংশ:",
      empty: "অনুগ্রহ করে উত্তর লিখুন।"
    }
  };

  const t = labels[language] || labels.Hinglish;

  const handleNext = () => {
    if (!answer.trim() || !question) {
      alert(t.empty);
      return;
    }

    const updated = saveAssessmentAnswer(
      assessment,
      question.key,
      answer.trim()
    );

    setAssessment(updated);
    setAnswer("");

    if (updated.completed && onComplete) {
      onComplete({
        answers: updated.answers,
        summary: getAssessmentSummary(updated)
      });
    }
  };

  return (
    <section className="symptom-assessment">
      <div className="assessment-header">
        <h2>{t.title}</h2>

        {onCancel && (
          <button type="button" onClick={onCancel}>
            {t.cancel}
          </button>
        )}
      </div>

      {question ? (
        <div className="assessment-question">
          <p>{question.question}</p>

          {question.options ? (
            <div className="assessment-options">
              {question.options.map((option) => (
                <button
                  type="button"
                  key={option}
                  className={
                    answer === option ? "selected" : ""
                  }
                  onClick={() => setAnswer(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <textarea
              value={answer}
              onChange={(event) =>
                setAnswer(event.target.value)
              }
              placeholder={t.placeholder}
              rows={3}
              maxLength={500}
            />
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={!answer.trim()}
            className="assessment-next"
          >
            {assessment.askedQuestions.length === 2
              ? t.finish
              : t.next}
          </button>
        </div>
      ) : (
        <div className="assessment-complete">
          <h3>{t.completed}</h3>
          <p>{t.summary}</p>
          <pre>{getAssessmentSummary(assessment)}</pre>
        </div>
      )}
    </section>
  );
}
