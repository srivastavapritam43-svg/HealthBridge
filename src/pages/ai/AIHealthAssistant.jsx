
import React, { useState, useRef, useEffect } from "react";
import { supabase } from "../../supabaseClient";

import SymptomAssessment from "./components/SymptomAssessment.jsx";

import { assessMedicalSafety } from "./components/medicalSafetyEngine.js";

import {
  assessMedicineSafety,
  getMedicineSafetyMessage
} from "./components/medicineSafety.js";

import { getDoctorReferral } from "./components/doctorReferral.js";

const translations = {
  Hinglish: {
    title: "Your Health, Our Priority.",
    subtitle: "Smart health guidance, whenever you need it.",
    warning: "Medical Safety Notice",
    warningText: "Yeh AI doctor ya emergency service ka replacement nahi hai. Diagnosis ya prescription ke liye qualified doctor se sampark karein. Emergency mein India ka 112 number call karein.",
    chatTitle: "HealthBridge AI",
    mode: "Your personal health information assistant",
    greeting: "Hello! Main HealthBridge AI Assistant hoon. Aap apni health concern bata sakte hain. Main aapko safe next steps samajhne mein help karunga.",
    placeholder: "Describe your symptoms...",
    send: "Send",
    fever: "Fever",
    headache: "Headache",
    cough: "Cough",
    weak: "Weakness",
    privacy: "Your messages are processed by an AI service. Please avoid sharing sensitive personal or medical information.",
    loading: "Aapke liye response prepare ho raha hai...",
    emergency: "Aapke symptoms emergency ke sanket ho sakte hain. Abhi emergency medical help lein. India mein 112 par call karein ya nearest emergency department jaayein. Khud drive na karein.",
    error: "Sorry, AI service se response nahi mil paya. Thodi der baad dobara try karein.",
    empty: "Pehle apni health concern likhein.",
    assessment: "Start Symptom Assessment",
    assessmentIntro: "Kuch basic questions ke through apne symptoms ki details share karein.",
    cancelAssessment: "Close Assessment",
    heroTag: "AI-POWERED HEALTH SUPPORT",
    heroText: "Understand your symptoms. Explore safer next steps.",
    trust1: "AI-powered assistance",
    trust2: "Multiple languages",
    trust3: "Safety-first guidance",
    online: "AI Assistant Available",
    chatHint: "Ask your health-related questions",
    quickTitle: "How can I help you today?",
    privacyTitle: "Your privacy matters",
    photoCaption: "Care starts with understanding."
  },

  English: {
    title: "Your Health, Our Priority.",
    subtitle: "Smart health guidance, whenever you need it.",
    warning: "Medical Safety Notice",
    warningText: "This AI is not a doctor or emergency service. Consult a qualified doctor for diagnosis or prescriptions. Call 112 in India for emergencies.",
    chatTitle: "HealthBridge AI",
    mode: "Your personal health information assistant",
    greeting: "Hello! I am HealthBridge AI Assistant. Tell me about your health concern. I will help you understand safe next steps.",
    placeholder: "Describe your symptoms...",
    send: "Send",
    fever: "Fever",
    headache: "Headache",
    cough: "Cough",
    weak: "Weakness",
    privacy: "Your messages are processed by an AI service. Please avoid sharing sensitive personal or medical information.",
    loading: "Preparing your response...",
    emergency: "Your symptoms may indicate a medical emergency. Seek emergency medical help now. Call 112 in India or visit the nearest emergency department. Do not drive yourself.",
    error: "Sorry, the AI service could not respond. Please try again later.",
    empty: "Please enter your health concern first.",
    assessment: "Start Symptom Assessment",
    assessmentIntro: "Answer a few basic questions to share more details about your symptoms.",
    cancelAssessment: "Close Assessment",
    heroTag: "AI-POWERED HEALTH SUPPORT",
    heroText: "Understand your symptoms. Explore safer next steps.",
    trust1: "AI-powered assistance",
    trust2: "Multiple languages",
    trust3: "Safety-first guidance",
    online: "AI Assistant Available",
    chatHint: "Ask your health-related questions",
    quickTitle: "How can I help you today?",
    privacyTitle: "Your privacy matters",
    photoCaption: "Care starts with understanding."
  },

  Hindi: {
    title: "आपका स्वास्थ्य, हमारी प्राथमिकता।",
    subtitle: "जब भी जरूरत हो, स्मार्ट स्वास्थ्य मार्गदर्शन।",
    warning: "चिकित्सा सुरक्षा सूचना",
    warningText: "यह AI डॉक्टर या आपातकालीन सेवा का विकल्प नहीं है। निदान या दवा के लिए योग्य डॉक्टर से संपर्क करें। भारत में आपातकाल के लिए 112 पर कॉल करें।",
    chatTitle: "हेल्थब्रिज AI",
    mode: "आपका व्यक्तिगत स्वास्थ्य सहायक",
    greeting: "नमस्ते! मैं हेल्थब्रिज AI सहायक हूँ। आप अपनी स्वास्थ्य समस्या बता सकते हैं। मैं सुरक्षित अगले कदम समझने में मदद करूँगा।",
    placeholder: "अपने लक्षण बताइए...",
    send: "भेजें",
    fever: "बुखार",
    headache: "सिरदर्द",
    cough: "खाँसी",
    weak: "कमजोरी",
    privacy: "आपके संदेश AI सेवा द्वारा प्रोसेस किए जाते हैं। संवेदनशील व्यक्तिगत या चिकित्सा जानकारी साझा न करें।",
    loading: "आपके लिए जवाब तैयार हो रहा है...",
    emergency: "आपके लक्षण आपातकालीन स्थिति का संकेत हो सकते हैं। तुरंत चिकित्सा सहायता लें। भारत में 112 पर कॉल करें या नजदीकी आपातकालीन विभाग जाएँ। खुद गाड़ी न चलाएँ।",
    error: "क्षमा करें, AI सेवा जवाब नहीं दे पाई। कृपया बाद में प्रयास करें।",
    empty: "कृपया पहले अपनी स्वास्थ्य समस्या लिखें।",
    assessment: "लक्षण मूल्यांकन शुरू करें",
    assessmentIntro: "अपने लक्षणों के बारे में कुछ सामान्य प्रश्नों के जवाब दें।",
    cancelAssessment: "मूल्यांकन बंद करें",
    heroTag: "AI आधारित स्वास्थ्य सहायता",
    heroText: "अपने लक्षण समझें और सुरक्षित अगले कदम जानें।",
    trust1: "AI सहायता",
    trust2: "कई भाषाएँ",
    trust3: "सुरक्षा पहले",
    online: "AI सहायक उपलब्ध",
    chatHint: "अपने स्वास्थ्य से जुड़े सवाल पूछें",
    quickTitle: "आज हम आपकी कैसे मदद करें?",
    privacyTitle: "आपकी गोपनीयता महत्वपूर्ण है",
    photoCaption: "देखभाल की शुरुआत समझने से होती है।"
  },

  Bengali: {
    title: "আপনার স্বাস্থ্য, আমাদের অগ্রাধিকার।",
    subtitle: "প্রয়োজনের সময় স্মার্ট স্বাস্থ্য সহায়তা।",
    warning: "চিকিৎসা সংক্রান্ত সতর্কতা",
    warningText: "এই AI ডাক্তার বা জরুরি চিকিৎসা পরিষেবার বিকল্প নয়। রোগ নির্ণয় বা ওষুধের জন্য চিকিৎসকের পরামর্শ নিন। ভারতে জরুরি অবস্থায় 112 নম্বরে ফোন করুন।",
    chatTitle: "হেলথব্রিজ AI",
    mode: "আপনার ব্যক্তিগত স্বাস্থ্য সহায়ক",
    greeting: "নমস্কার! আমি হেলথব্রিজ AI সহায়ক। আপনার স্বাস্থ্য সমস্যা সম্পর্কে বলুন। আমি নিরাপদ পরবর্তী পদক্ষেপ বুঝতে সাহায্য করব।",
    placeholder: "আপনার উপসর্গ লিখুন...",
    send: "পাঠান",
    fever: "জ্বর",
    headache: "মাথাব্যথা",
    cough: "কাশি",
    weak: "দুর্বলতা",
    privacy: "আপনার বার্তাগুলি AI পরিষেবায় প্রক্রিয়াকরণের জন্য পাঠানো হয়। সংবেদনশীল ব্যক্তিগত বা চিকিৎসা সংক্রান্ত তথ্য দেবেন না।",
    loading: "AI উত্তর তৈরি করছে...",
    emergency: "আপনার লক্ষণগুলি জরুরি চিকিৎসার প্রয়োজন নির্দেশ করতে পারে। এখনই চিকিৎসা সহায়তা নিন। ভারতে 112 নম্বরে ফোন করুন অথবা নিকটস্থ জরুরি বিভাগে যান। নিজে গাড়ি চালাবেন না।",
    error: "দুঃখিত, AI পরিষেবা উত্তর দিতে পারেনি। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    empty: "অনুগ্রহ করে প্রথমে আপনার স্বাস্থ্য সমস্যাটি লিখুন।",
    assessment: "উপসর্গ মূল্যায়ন শুরু করুন",
    assessmentIntro: "আপনার উপসর্গ সম্পর্কে কয়েকটি সাধারণ প্রশ্নের উত্তর দিন।",
    cancelAssessment: "মূল্যায়ন বন্ধ করুন",
    heroTag: "AI চালিত স্বাস্থ্য সহায়তা",
    heroText: "আপনার উপসর্গ বুঝুন এবং নিরাপদ পরবর্তী পদক্ষেপ জানুন।",
    trust1: "AI সহায়তা",
    trust2: "একাধিক ভাষা",
    trust3: "নিরাপত্তা প্রথম",
    online: "AI সহায়ক উপলব্ধ",
    chatHint: "স্বাস্থ্য সম্পর্কিত প্রশ্ন করুন",
    quickTitle: "আজ আমরা কীভাবে সাহায্য করতে পারি?",
    privacyTitle: "আপনার গোপনীয়তা গুরুত্বপূর্ণ",
    photoCaption: "যত্নের শুরু বোঝাপড়া থেকে।"
  }
};

const heroImage =
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=85";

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

      if (error) throw error;

      if (!data || typeof data.reply !== "string") {
        throw new Error("Invalid AI response");
      }

      let finalReply = data.reply;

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
    <div className="hb-ai-page">
      <style>{`
        .hb-ai-page {
          --hb-navy: #102b3f;
          --hb-teal: #0d9488;
          --hb-teal-dark: #087c73;
          --hb-text: #233746;
          --hb-muted: #718392;
          --hb-border: #e5edf0;
          min-height: 100vh;
          padding: 34px 20px 60px;
          background: #f4f8fa;
          color: var(--hb-text);
          font-family: Inter, Arial, sans-serif;
        }

        .hb-ai-page * {
          box-sizing: border-box;
        }

        .hb-ai-container {
          max-width: 1120px;
          margin: auto;
        }

        .hb-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
          gap: 16px;
        }

        .hb-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -.5px;
          color: var(--hb-navy);
        }

        .hb-brand-icon {
          width: 43px;
          height: 43px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          background: linear-gradient(145deg, #0d9488, #087c73);
          color: white;
          font-size: 23px;
          box-shadow: 0 7px 16px rgba(13,148,136,.22);
        }

        .hb-language {
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid var(--hb-border);
          border-radius: 13px;
          padding: 8px 12px;
        }

        .hb-language label {
          font-size: 12px;
          font-weight: 700;
          color: var(--hb-muted);
        }

        .hb-language select {
          border: none;
          outline: none;
          color: var(--hb-navy);
          font-size: 13px;
          font-weight: 700;
          background: transparent;
          cursor: pointer;
        }

        .hb-hero {
          position: relative;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          min-height: 330px;
          overflow: hidden;
          border-radius: 25px;
          background: linear-gradient(120deg, #102b3f 0%, #174d5a 65%, #087c73 100%);
          box-shadow: 0 18px 40px rgba(16,43,63,.13);
          margin-bottom: 23px;
        }

        .hb-hero-content {
          padding: 48px 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          z-index: 2;
        }

        .hb-hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
          padding: 8px 12px;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 30px;
          color: #c6fff3;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
          background: rgba(255,255,255,.08);
          margin-bottom: 19px;
        }

        .hb-hero-content h1 {
          max-width: 520px;
          color: white;
          font-size: clamp(30px, 4vw, 46px);
          line-height: 1.13;
          letter-spacing: -1.5px;
          margin: 0 0 15px;
        }

        .hb-hero-content > p {
          max-width: 430px;
          color: #d6e9ed;
          line-height: 1.7;
          font-size: 15px;
          margin: 0;
        }

        .hb-trust-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 16px;
          margin-top: 25px;
        }

        .hb-trust-item {
          color: #e0f5f3;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .hb-trust-check {
          color: #76f0d0;
          font-size: 14px;
        }

        .hb-hero-image-wrap {
          position: relative;
          min-height: 330px;
          overflow: hidden;
        }

        .hb-hero-image-wrap::before {
          content: "";
          position: absolute;
          z-index: 1;
          inset: 0;
          background: linear-gradient(90deg, #174d5a 0%, rgba(23,77,90,.12) 45%, rgba(16,43,63,.08) 100%);
        }

        .hb-hero-image {
          width: 100%;
          height: 100%;
          position: absolute;
          inset: 0;
          object-fit: cover;
          object-position: center;
        }

        .hb-photo-caption {
          position: absolute;
          z-index: 2;
          bottom: 23px;
          right: 22px;
          padding: 11px 15px;
          border-radius: 12px;
          background: rgba(255,255,255,.92);
          color: var(--hb-navy);
          font-size: 12px;
          font-weight: 700;
          box-shadow: 0 8px 20px rgba(0,0,0,.12);
        }

        .hb-warning {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          padding: 17px 19px;
          background: #fff9ed;
          border: 1px solid #f1dfb9;
          border-radius: 15px;
          color: #76501b;
          margin-bottom: 23px;
          font-size: 12px;
          line-height: 1.7;
        }

        .hb-warning-icon {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: #ffedc9;
          display: grid;
          place-items: center;
          font-size: 17px;
        }

        .hb-warning strong {
          display: block;
          margin-bottom: 2px;
          font-size: 13px;
        }

        .hb-chat-card {
          background: white;
          border: 1px solid var(--hb-border);
          border-radius: 22px;
          overflow: hidden;
          box-shadow: 0 12px 38px rgba(20,50,70,.06);
        }

        .hb-chat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid var(--hb-border);
          gap: 12px;
        }

        .hb-chat-profile {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .hb-chat-avatar {
          width: 47px;
          height: 47px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 15px;
          color: white;
          background: linear-gradient(145deg, #0d9488, #12677c);
          font-size: 23px;
        }

        .hb-chat-header h2 {
          color: var(--hb-navy);
          font-size: 16px;
          margin: 0 0 4px;
        }

        .hb-chat-header p {
          color: var(--hb-muted);
          font-size: 11px;
          margin: 0;
        }

        .hb-online {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 8px 12px;
          border-radius: 30px;
          color: #087c73;
          background: #e9f8f4;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .hb-online-dot {
          width: 7px;
          height: 7px;
          background: #12b886;
          border-radius: 50%;
          box-shadow: 0 0 0 4px rgba(18,184,134,.12);
        }

        .hb-chat-intro {
          padding: 22px 25px 0;
        }

        .hb-chat-intro h3 {
          color: var(--hb-navy);
          font-size: 17px;
          margin: 0 0 6px;
        }

        .hb-chat-intro p {
          color: var(--hb-muted);
          font-size: 12px;
          margin: 0;
        }

        .hb-messages {
          height: 390px;
          overflow-y: auto;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 17px;
          scroll-behavior: smooth;
        }

        .hb-message-row {
          display: flex;
          align-items: flex-end;
          gap: 9px;
          max-width: 90%;
        }

        .hb-message-row.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .hb-message-avatar {
          width: 30px;
          height: 30px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #e8f5f3;
          color: #087c73;
          font-size: 15px;
        }

        .hb-message-row.user .hb-message-avatar {
          background: #e9eef5;
          color: #38536a;
        }

        .hb-message {
          padding: 13px 16px;
          border-radius: 16px;
          font-size: 13px;
          line-height: 1.75;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .hb-message.assistant {
          background: #f0f6f7;
          color: #314b5b;
          border-bottom-left-radius: 5px;
        }

        .hb-message.user {
          background: #116b75;
          color: white;
          border-bottom-right-radius: 5px;
        }

        .hb-suggestions {
          padding: 0 24px 21px;
        }

        .hb-suggestions-label {
          color: var(--hb-muted);
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .hb-suggestion-list {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .hb-suggestion {
          display: flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #dce9eb;
          background: white;
          color: #315566;
          border-radius: 30px;
          padding: 9px 14px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .hb-suggestion:hover:not(:disabled) {
          border-color: #0d9488;
          background: #edf9f6;
          transform: translateY(-2px);
        }

        .hb-suggestion:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .hb-assessment {
          margin: 0 24px 20px;
          padding: 19px;
          background: linear-gradient(120deg, #eff9f7, #f5f9fb);
          border: 1px solid #dceeea;
          border-radius: 16px;
        }

        .hb-assessment-top {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .hb-assessment-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: white;
          color: #0d9488;
          font-size: 20px;
        }

        .hb-assessment h3 {
          font-size: 14px;
          color: var(--hb-navy);
          margin: 0 0 4px;
        }

        .hb-assessment p {
          font-size: 12px;
          color: var(--hb-muted);
          line-height: 1.6;
          margin: 0;
        }

        .hb-primary-button {
          background: #0d9488;
          border: none;
          color: white;
          padding: 11px 16px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .hb-primary-button:hover:not(:disabled) {
          background: #087c73;
          transform: translateY(-1px);
        }

        .hb-primary-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .hb-close-button {
          background: white;
          color: #315566;
          border: 1px solid #dce9eb;
          border-radius: 9px;
          padding: 9px 13px;
          margin-bottom: 14px;
          cursor: pointer;
          font-size: 12px;
        }

        .hb-input-area {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 17px 21px;
          border-top: 1px solid var(--hb-border);
          background: #fbfdfe;
        }

        .hb-input-area input {
          flex: 1;
          min-width: 0;
          padding: 14px 16px;
          border: 1px solid #dce7eb;
          border-radius: 12px;
          outline: none;
          background: white;
          color: var(--hb-text);
          font-size: 13px;
          transition: .2s;
        }

        .hb-input-area input:focus {
          border-color: #0d9488;
          box-shadow: 0 0 0 3px rgba(13,148,136,.1);
        }

        .hb-input-area input::placeholder {
          color: #9aabb4;
        }

        .hb-send-button {
          min-width: 92px;
          padding: 14px 17px;
          border: none;
          border-radius: 12px;
          background: #0d9488;
          color: white;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .hb-send-button:hover:not(:disabled) {
          background: #087c73;
        }

        .hb-send-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .hb-loading {
          align-self: flex-start;
          background: #edf7f5;
          color: #087c73;
          border-radius: 13px;
          padding: 12px 15px;
          font-size: 12px;
          animation: hbPulse 1.4s infinite;
        }

        @keyframes hbPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .6; }
        }

        .hb-privacy {
          display: flex;
          align-items: flex-start;
          justify-content: center;
          gap: 8px;
          max-width: 780px;
          margin: 22px auto 0;
          color: #80919d;
          text-align: center;
          font-size: 11px;
          line-height: 1.7;
        }

        .hb-privacy-icon {
          color: #0d9488;
          flex-shrink: 0;
        }

        .hb-footer {
          margin-top: 38px;
          text-align: center;
          color: #96a5ae;
          font-size: 11px;
        }

        @media (max-width: 760px) {
          .hb-ai-page {
            padding: 19px 12px 40px;
          }

          .hb-topbar {
            margin-bottom: 19px;
          }

          .hb-brand {
            font-size: 16px;
          }

          .hb-brand-icon {
            width: 38px;
            height: 38px;
          }

          .hb-hero {
            grid-template-columns: 1fr;
            min-height: auto;
          }

          .hb-hero-content {
            padding: 32px 25px 28px;
          }

          .hb-hero-content h1 {
            font-size: 34px;
          }

          .hb-hero-image-wrap {
            min-height: 210px;
          }

          .hb-hero-image-wrap::before {
            background: linear-gradient(180deg, #174d5a 0%, rgba(23,77,90,.05) 45%);
          }

          .hb-chat-header {
            padding: 16px;
          }

          .hb-online {
            font-size: 0;
            padding: 10px;
          }

          .hb-online-dot {
            width: 8px;
            height: 8px;
          }

          .hb-chat-intro {
            padding: 18px 17px 0;
          }

          .hb-messages {
            height: 380px;
            padding: 17px 13px;
          }

          .hb-message-row {
            max-width: 96%;
          }

          .hb-message {
            font-size: 12px;
          }

          .hb-suggestions {
            padding: 0 15px 17px;
          }

          .hb-assessment {
            margin: 0 12px 15px;
            padding: 15px;
          }

          .hb-input-area {
            padding: 12px;
          }

          .hb-send-button {
            min-width: 70px;
            padding: 13px 10px;
          }
        }

        @media (max-width: 420px) {
          .hb-topbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .hb-language {
            width: 100%;
            justify-content: space-between;
          }

          .hb-hero-content h1 {
            font-size: 30px;
          }

          .hb-trust-list {
            gap: 9px 12px;
          }

          .hb-suggestion {
            padding: 8px 11px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hb-ai-page *,
          .hb-ai-page *::before,
          .hb-ai-page *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="hb-ai-container">

        {/* TOP NAVIGATION */}
        <header className="hb-topbar">
          <div className="hb-brand">
            <div className="hb-brand-icon">✚</div>
            <span>HealthBridge</span>
          </div>

          <div className="hb-language">
            <label htmlFor="ai-language">Language</label>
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
        </header>

        {/* HERO SECTION */}
        <section className="hb-hero">
          <div className="hb-hero-content">
            <div className="hb-hero-tag">
              <span>✦</span>
              {t.heroTag}
            </div>

            <h1>{t.title}</h1>

            <p>{t.heroText}</p>

            <div className="hb-trust-list">
              <span className="hb-trust-item">
                <span className="hb-trust-check">✓</span>
                {t.trust1}
              </span>

              <span className="hb-trust-item">
                <span className="hb-trust-check">✓</span>
                {t.trust2}
              </span>

              <span className="hb-trust-item">
                <span className="hb-trust-check">✓</span>
                {t.trust3}
              </span>
            </div>
          </div>

          <div className="hb-hero-image-wrap">
            <img
              className="hb-hero-image"
              src={heroImage}
              alt="Healthcare professional assisting a patient"
              loading="eager"
            />

            <div className="hb-photo-caption">
              ✦ {t.photoCaption}
            </div>
          </div>
        </section>

        {/* MEDICAL DISCLAIMER */}
        <div className="hb-warning">
          <div className="hb-warning-icon">⚠</div>
          <div>
            <strong>{t.warning}</strong>
            {t.warningText}
          </div>
        </div>

        {/* AI CHAT */}
        <section className="hb-chat-card">

          <div className="hb-chat-header">
            <div className="hb-chat-profile">
              <div className="hb-chat-avatar">✚</div>

              <div>
                <h2>{t.chatTitle}</h2>
                <p>{t.mode}</p>
              </div>
            </div>

            <div className="hb-online">
              <span className="hb-online-dot"></span>
              {t.online}
            </div>
          </div>

          <div className="hb-chat-intro">
            <h3>{t.quickTitle}</h3>
            <p>{t.chatHint}</p>
          </div>

          <div className="hb-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`hb-message-row ${message.role}`}
              >
                <div className="hb-message-avatar">
                  {message.role === "assistant" ? "✚" : "●"}
                </div>

                <div className={`hb-message ${message.role}`}>
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="hb-loading">
                {t.loading}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* QUICK SUGGESTIONS */}
          <div className="hb-suggestions">
            <div className="hb-suggestions-label">
              Quick topics
            </div>

            <div className="hb-suggestion-list">
              <button
                type="button"
                className="hb-suggestion"
                disabled={loading || showAssessment}
                onClick={() => sendMessage(t.fever)}
              >
                🌡️ {t.fever}
              </button>

              <button
                type="button"
                className="hb-suggestion"
                disabled={loading || showAssessment}
                onClick={() => sendMessage(t.headache)}
              >
                🤕 {t.headache}
              </button>

              <button
                type="button"
                className="hb-suggestion"
                disabled={loading || showAssessment}
                onClick={() => sendMessage(t.cough)}
              >
                😷 {t.cough}
              </button>

              <button
                type="button"
                className="hb-suggestion"
                disabled={loading || showAssessment}
                onClick={() => sendMessage(t.weak)}
              >
                💧 {t.weak}
              </button>
            </div>
          </div>

          {/* SYMPTOM ASSESSMENT */}
          <div className="hb-assessment">
            {!showAssessment ? (
              <>
                <div className="hb-assessment-top">
                  <div className="hb-assessment-icon">📋</div>
                  <div>
                    <h3>{t.assessment}</h3>
                    <p>{t.assessmentIntro}</p>
                  </div>
                </div>

                <button
                  type="button"
                  className="hb-primary-button"
                  disabled={loading}
                  onClick={() => setShowAssessment(true)}
                >
                  {t.assessment} →
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="hb-close-button"
                  onClick={() => setShowAssessment(false)}
                >
                  ← {t.cancelAssessment}
                </button>

                <SymptomAssessment
                  language={language}
                  onComplete={handleAssessmentComplete}
                  onCancel={() => setShowAssessment(false)}
                />
              </>
            )}
          </div>

          {/* MESSAGE INPUT */}
          <form
            className="hb-input-area"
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
              aria-label={t.placeholder}
            />

            <button
              className="hb-send-button"
              type="submit"
              disabled={loading || showAssessment || !input.trim()}
            >
              {t.send} →
            </button>
          </form>
        </section>

        {/* PRIVACY NOTICE */}
        <div className="hb-privacy">
          <span className="hb-privacy-icon">🔒</span>
          <span>
            <strong>{t.privacyTitle}.</strong>{" "}
            {t.privacy}
          </span>
        </div>

        <div className="hb-footer">
          HealthBridge · AI-powered general health information
        </div>

      </div>
    </div>
  );
}
