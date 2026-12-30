// LanguageContext.jsx

import React, { createContext, useContext, useState } from "react";
import en from "../../data/en";
import sq from "../../data/sq";

const translations = {
  en,
  sq,
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("en");

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "sq" : "en"));
  };

  const t = (key) => translations[language][key] || key;

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// ✅ Add this line to fix the error:
export const useLanguage = () => useContext(LanguageContext);
