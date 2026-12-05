
import React, { useState, useRef, useEffect } from "react";
import { supabase } from "../../supabaseClient";

import SymptomAssessment from "./components/SymptomAssessment.jsx";

import {
  assessMedicalSafety
} from "./components/medicalSafetyEngine.js";

import {
  assessMedicineSafety,
  getMedicineSafetyMessage
} from "./components/medicineSafety.js";

import {
  getDoctorReferral
} from "./components/doctorReferral.js";

const translations = {
  Hinglish: {
    title: "HealthBridge AI Assistant",
    subtitle: "Your health concerns deserve clear and careful guidance.",
    warning: "Medical Safety Notice",
    warningText:
      "Yeh AI assistant doctor ya emergency service ka replacement nahi hai. Diagnosis ya prescription ke liye doctor se sampark karein. Emergency mein India ka 112 number call karein.",
    chatTitle: "Health Assistant",
    mode: "AI Assistant · General health information",
    greeting:
      "Hello! Main HealthBridge AI Assistant hoon. Aap apni health concern bata sakte hain. Main safe next steps samajhne mein help karunga.",
    placeholder: "Describe how you are feeling...",
    send: "Send",
    fever: "I have a fever",
    headache: "I have a headache",
    cough: "I have a cough",
    weak: "I feel weak",
    privacy:
      "Messages AI service ko process karne ke liye bheje jaate hain. Sensitive personal ya medical information share na karein.",
    loading: "AI response prepare kar raha hai...",
    emergency:
      "Aapke bataye symptoms emergency ke sanket ho sakte hain. Kripya abhi emergency medical help lein. India mein 112 par call karein ya nearest emergency department jaayein. Khud drive na karein.",
    error:
      "Sorry, AI service se response nahi mil paya. Thodi der baad dobara try karein.",
    empty: "Pehle apni health concern likhein.",
    assessment: "Start Symptom Assessment",
    assessmentIntro:
      "Kuch basic questions ka jawab dekar apni symptoms ki details AI ke saath share karein.",
    cancelAssessment: "Close Assessment"
  },

  English: {
    title: "HealthBridge AI Assistant",
    subtitle: "Your health concerns deserve clear and careful guidance.",
    warning: "Medical Safety Notice",
    warningText:
      "This AI assistant is not a doctor or emergency service. Consult a qualified doctor for diagnosis or prescriptions. Call 112 in India for emergencies.",
    chatTitle: "Health Assistant",
    mode: "AI Assistant · General health information",
    greeting:
      "Hello! I am HealthBridge AI Assistant. Tell me about your health concern. I will help you understand safe next steps.",
    placeholder: "Describe how you are feeling...",
    send: "Send",
    fever: "I have a fever",
    headache: "I have a headache",
    cough: "I have a cough",
    weak: "I feel weak",
    privacy:
      "Messages are sent to an AI service for processing. Do not share sensitive personal or medical information.",
    loading: "Preparing AI response...",
    emergency:
      "Your symptoms may indicate a medical emergency. Please seek emergency medical help now. Call 112 in India or go to the nearest emergency department. Do not drive yourself.",
    error:
      "Sorry, the AI service could not respond. Please try again later.",
    empty: "Please enter your health concern first.",
    assessment: "Start Symptom Assessment",
    assessmentIntro:
      "Answer a few basic questions to share more details about your symptoms with the AI.",
    cancelAssessment: "Close Assessment"
  },

  Hindi: {
    title: "हेल्थब्रिज AI सहायक",
    subtitle: "आपकी स्वास्थ्य संबंधी समस्याओं के लिए सही मार्गदर्शन।",
    warning: "चिकित्सा सुरक्षा सूचना",
    warningText:
      "यह AI सहायक डॉक्टर या आपातकालीन सेवा का विकल्प नहीं है। बीमारी के निदान या दवा के लिए योग्य डॉक्टर से संपर्क करें। भारत में आपातकाल के लिए 112 पर कॉल करें।",
    chatTitle: "स्वास्थ्य सहायक",
    mode: "AI सहायक · सामान्य स्वास्थ्य जानकारी",
    greeting:
      "नमस्ते! मैं हेल्थब्रिज AI सहायक हूँ। आप अपनी स्वास्थ्य समस्या बता सकते हैं। मैं सुरक्षित अगले कदम समझने में मदद करूँगा।",
    placeholder: "बताइए कि आप कैसा महसूस कर रहे हैं...",
    send: "भेजें",
    fever: "मुझे बुखार है",
    headache: "मेरे सिर में दर्द है",
    cough: "मुझे खाँसी है",
    weak: "मुझे कमजोरी महसूस हो रही है",
    privacy:
      "आपके संदेश AI सेवा को प्रोसेसिंग के लिए भेजे जाते हैं। संवेदनशील व्यक्तिगत या चिकित्सा जानकारी साझा न करें।",
    loading: "AI जवाब तैयार कर रहा है...",
    emergency:
      "आपके बताए लक्षण आपातकालीन स्थिति का संकेत हो सकते हैं। कृपया तुरंत चिकित्सा सहायता लें। भारत में 112 पर कॉल करें या नजदीकी आपातकालीन विभाग जाएँ। खुद गाड़ी न चलाएँ।",
    error:
      "क्षमा करें, AI सेवा जवाब नहीं दे पाई। कृपया थोड़ी देर बाद दोबारा प्रयास करें।",
    empty: "कृपया पहले अपनी स्वास्थ्य समस्या लिखें।",
    assessment: "लक्षण मूल्यांकन शुरू करें",
    assessmentIntro:
      "अपने लक्षणों की जानकारी AI के साथ साझा करने के लिए कुछ सामान्य प्रश्नों के जवाब दें।",
    cancelAssessment: "मूल्यांकन बंद करें"
  },

  Bengali: {
    title: "হেলথব্রিজ AI সহায়ক",
    subtitle: "আপনার স্বাস্থ্য সমস্যার জন্য সঠিক ও সতর্ক পরামর্শ।",
    warning: "চিকিৎসা সংক্রান্ত সতর্কতা",
    warningText:
      "এই AI সহায়ক ডাক্তার বা জরুরি চিকিৎসা পরিষেবার বিকল্প নয়। রোগ নির্ণয় বা ওষুধের জন্য চিকিৎসকের পরামর্শ নিন। ভারতে জরুরি অবস্থায় 112 নম্বরে ফোন করুন।",
    chatTitle: "স্বাস্থ্য সহায়ক",
    mode: "AI সহায়ক · সাধারণ স্বাস্থ্য তথ্য",
    greeting:
      "নমস্কার! আমি হেলথব্রিজ AI সহায়ক। আপনার স্বাস্থ্য সমস্যা সম্পর্কে বলুন। আমি নিরাপদ পরবর্তী পদক্ষেপ বুঝতে সাহায্য করব।",
    placeholder: "আপনার কেমন লাগছে তা লিখুন...",
    send: "পাঠান",
    fever: "আমার জ্বর হয়েছে",
    headache: "আমার মাথা ব্যথা করছে",
    cough: "আমার কাশি হচ্ছে",
    weak: "আমার দুর্বল লাগছে",
    privacy:
      "আপনার বার্তাগুলি AI পরিষেবায় প্রক্রিয়াকরণের জন্য পাঠানো হয়। সংবেদনশীল ব্যক্তিগত বা চিকিৎসা সংক্রান্ত তথ্য দেবেন না।",
    loading: "AI উত্তর তৈরি করছে...",
    emergency:
      "আপনার বলা লক্ষণগুলি জরুরি চিকিৎসার প্রয়োজন নির্দেশ করতে পারে। অনুগ্রহ করে এখনই চিকিৎসা সহায়তা নিন। ভারতে 112 নম্বরে ফোন করুন অথবা নিকটস্থ জরুরি বিভাগে যান। নিজে গাড়ি চালাবেন না।",
    error:
      "দুঃখিত, AI পরিষেবা উত্তর দিতে পারেনি। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    empty: "অনুগ্রহ করে প্রথমে আপনার স্বাস্থ্য সমস্যাটি লিখুন।",
    assessment: "উপসর্গ মূল্যায়ন শুরু করুন",
    assessmentIntro:
      "আপনার উপসর্গ সম্পর্কে AI-কে জানাতে কয়েকটি সাধারণ প্রশ্নের উত্তর দিন।",
    cancelAssessment: "মূল্যায়ন বন্ধ করুন"
  }
};

export default function AIHealthAssistant() {
  const [language, setLanguage] = useState("Hinglish");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: translations.Hinglish.greeting
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAssessment, setShowAssessment] = useState(false);

  const messagesEndRef = useRef(null);

  const t = translations[language];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  function changeLanguage(newLanguage) {
    setLanguage(newLanguage);

    setMessages([
      {
        role: "assistant",
        text: translations[newLanguage].greeting
      }
    ]);

    setInput("");
    setShowAssessment(false);
  }

  async function sendMessage(text = input) {
    const message = String(text || "").trim();

    if (!message || loading) return;

    const userMessage = {
      role: "user",
      text: message
    };

    setInput("");

    // SAFETY CHECK 1: Emergency and urgent symptoms
    const medicalSafety = assessMedicalSafety(message);

    if (medicalSafety.shouldEscalate) {
      const referral = getDoctorReferral(
        medicalSafety.level,
        language
      );

      setMessages((previous) => [
        ...previous,
        userMessage,
        {
          role: "assistant",
          text: referral.message
        }
      ]);

      return;
    }

    // SAFETY CHECK 2: Medicine and high-risk user protection
    const medicineSafety = assessMedicineSafety(message);

    const updatedMessages = [
      ...messages,
      userMessage
    ];

    setMessages(updatedMessages);
    setLoading(true);

    try {
      const conversation = updatedMessages
        .slice(1)
        .map((item) => ({
          role: item.role,
          content: item.text
        }));

      // Additional safety context for high-risk situations
      if (medicineSafety.shouldUseExtraCaution) {
        conversation.push({
          role: "user",
          content:
            "Additional safety context for the current conversation: " +
            "Potential risk factors detected: " +
            (medicineSafety.riskFactors.join(", ") ||
              "medicine advice request") +
            ". " +
            getMedicineSafetyMessage(language) +
            " Do not prescribe or suggest personal medicine dosages."
        });
      }

      const { data, error } = await supabase.functions.invoke(
        "gemini-chat",
        {
          body: {
            language,
            messages: conversation
          }
        }
      );

      if (error) {
        throw error;
      }

      if (!data || typeof data.reply !== "string") {
        throw new Error("Invalid AI response");
      }

      let finalReply = data.reply;

      // SAFETY CHECK 3: Doctor/pharmacist referral reminder
      if (medicineSafety.shouldUseExtraCaution) {
        const referral = getDoctorReferral(
          "routine",
          language
        );

        finalReply += "\n\n" + referral.message;
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: finalReply
        }
      ]);

    } catch (error) {
      console.error("HealthBridge AI error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: t.error
        }
      ]);

    } finally {
      setLoading(false);
    }
  }

  function handleAssessmentComplete(result) {
    setShowAssessment(false);

    const assessmentMessage = `
I completed a symptom assessment. Please consider these answers and help me understand safe next steps. Do not diagnose or prescribe medication.

${result.summary}
`;

    sendMessage(assessmentMessage);
  }

  return (
    <div className="ai-assistant-page">
      <style>{`
        .ai-assistant-page {
          min-height: 100vh;
          background: #f7f5fb;
          padding: 32px 16px;
          color: #211b2b;
          font-family: Arial, sans-serif;
        }

        .ai-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .ai-heading {
          text-align: center;
          margin-bottom: 24px;
        }

        .ai-heading h1 {
          font-size: 30px;
          margin-bottom: 8px;
          color: #54218b;
        }

        .ai-heading p {
          color: #71687d;
          font-size: 14px;
        }

        .ai-language {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .ai-language label {
          font-size: 13px;
          font-weight: 700;
          color: #54218b;
        }

        .ai-language select {
          padding: 10px 14px;
          border: 1px solid #d8c5ec;
          border-radius: 9px;
          background: white;
          color: #54218b;
          font-size: 14px;
          outline: none;
          cursor: pointer;
        }

        .ai-warning {
          background: #fff4e5;
          border: 1px solid #f2d5a8;
          color: #714817;
          padding: 14px 16px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.6;
          margin-bottom: 18px;
        }

        .ai-chat-box {
          background: white;
          border: 1px solid #e9e2f1;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 8px 30px rgba(40, 20, 60, 0.06);
        }

        .ai-chat-header {
          padding: 18px 20px;
          background: #6425a3;
          color: white;
        }

        .ai-chat-header h2 {
          margin: 0 0 5px;
          font-size: 18px;
        }

        .ai-chat-header p {
          margin: 0;
          font-size: 12px;
          opacity: .85;
        }

        .ai-messages {
          height: 390px;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .ai-message {
          max-width: 85%;
          padding: 13px 15px;
          border-radius: 14px;
          font-size: 14px;
          line-height: 1.7;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .ai-message.assistant {
          background: #f1ebf8;
          align-self: flex-start;
          border-bottom-left-radius: 4px;
        }

        .ai-message.user {
          background: #6425a3;
          color: white;
          align-self: flex-end;
          border-bottom-right-radius: 4px;
        }

        .ai-suggestions {
          padding: 0 20px 16px;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .ai-suggestions button {
          border: 1px solid #d8c5ec;
          background: white;
          color: #6425a3;
          border-radius: 20px;
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12px;
        }

        .ai-suggestions button:hover {
          background: #f3eafb;
        }

        .ai-suggestions button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .ai-assessment-section {
          margin: 0 20px 18px;
          padding: 16px;
          background: #faf7fd;
          border: 1px solid #e9def3;
          border-radius: 13px;
        }

        .ai-assessment-section p {
          color: #71687d;
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 12px;
        }

        .ai-assessment-button {
          border: none;
          background: #6425a3;
          color: white;
          padding: 11px 16px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .ai-assessment-button:hover {
          background: #4d187f;
        }

        .ai-assessment-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .ai-assessment-close {
          border: 1px solid #d8c5ec;
          background: white;
          color: #6425a3;
          padding: 9px 13px;
          border-radius: 9px;
          cursor: pointer;
          margin-bottom: 12px;
        }

        .ai-input-area {
          border-top: 1px solid #eee8f4;
          padding: 16px;
          display: flex;
          gap: 10px;
        }

        .ai-input-area input {
          flex: 1;
          min-width: 0;
          padding: 13px 14px;
          border: 1px solid #d9d1e2;
          border-radius: 10px;
          outline: none;
          font-size: 14px;
        }

        .ai-input-area input:focus {
          border-color: #6425a3;
        }

        .ai-input-area button {
          background: #6425a3;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 0 20px;
          cursor: pointer;
          font-weight: 600;
        }

        .ai-input-area button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .ai-input-area button:hover:not(:disabled) {
          background: #4d187f;
        }

        .ai-privacy {
          text-align: center;
          color: #81788b;
          font-size: 12px;
          margin-top: 14px;
          line-height: 1.6;
        }

        .ai-loading {
          align-self: flex-start;
          background: #f1ebf8;
          color: #6425a3;
          padding: 12px 15px;
          border-radius: 12px;
          font-size: 13px;
        }

        @media (max-width: 600px) {
          .ai-heading h1 {
            font-size: 24px;
          }

          .ai-messages {
            height: 360px;
            padding: 14px;
          }

          .ai-message {
            max-width: 94%;
          }

          .ai-input-area {
            padding: 12px;
          }

          .ai-input-area button {
            padding: 0 14px;
          }

          .ai-assessment-section {
            margin-left: 12px;
            margin-right: 12px;
          }
        }
      `}</style>

      <div className="ai-container">
        <div className="ai-heading">
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>

        <div className="ai-language">
          <label htmlFor="ai-language">
            Select Language / भाषा चुनें:
          </label>

          <select
            id="ai-language"
            value={language}
            onChange={(event) =>
              changeLanguage(event.target.value)
            }
          >
            <option value="Hinglish">Hinglish</option>
            <option value="English">English</option>
            <option value="Hindi">हिन्दी</option>
            <option value="Bengali">বাংলা</option>
          </select>
        </div>

        <div className="ai-warning">
          <strong>{t.warning}:</strong> {t.warningText}
        </div>

        <div className="ai-chat-box">
          <div className="ai-chat-header">
            <h2>{t.chatTitle}</h2>
            <p>{t.mode}</p>
          </div>

          <div className="ai-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`ai-message ${message.role}`}
              >
                {message.text}
              </div>
            ))}

            {loading && (
              <div className="ai-loading">
                {t.loading}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="ai-suggestions">
            <button
              type="button"
              disabled={loading || showAssessment}
              onClick={() => sendMessage(t.fever)}
            >
              {t.fever}
            </button>

            <button
              type="button"
              disabled={loading || showAssessment}
              onClick={() => sendMessage(t.headache)}
            >
              {t.headache}
            </button>

            <button
              type="button"
              disabled={loading || showAssessment}
              onClick={() => sendMessage(t.cough)}
            >
              {t.cough}
            </button>

            <button
              type="button"
              disabled={loading || showAssessment}
              onClick={() => sendMessage(t.weak)}
            >
              {t.weak}
            </button>
          </div>

          <div className="ai-assessment-section">
            {!showAssessment ? (
              <>
                <p>{t.assessmentIntro}</p>

                <button
                  type="button"
                  className="ai-assessment-button"
                  disabled={loading}
                  onClick={() => setShowAssessment(true)}
                >
                  {t.assessment}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="ai-assessment-close"
                  onClick={() => setShowAssessment(false)}
                >
                  {t.cancelAssessment}
                </button>

                <SymptomAssessment
                  language={language}
                  onComplete={handleAssessmentComplete}
                  onCancel={() => setShowAssessment(false)}
                />
              </>
            )}
          </div>

          <form
            className="ai-input-area"
            onSubmit={(event) => {
              event.preventDefault();

              if (!input.trim()) return;

              sendMessage();
            }}
          >
            <input
              type="text"
              value={input}
              disabled={loading || showAssessment}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t.placeholder}
            />

            <button
              type="submit"
              disabled={loading || showAssessment || !input.trim()}
            >
              {t.send}
            </button>
          </form>
        </div>

        <div className="ai-privacy">
          {t.privacy}
        </div>
      </div>
    </div>
  );
}
