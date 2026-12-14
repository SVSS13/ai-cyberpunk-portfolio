import { createContext, useContext, useState, useEffect } from "react";

const RecruiterModeContext = createContext({
  recruiterMode: false,
  toggleRecruiterMode: () => {},
  setRecruiterMode: () => {},
});

export const useRecruiterMode = () => useContext(RecruiterModeContext);

export function RecruiterModeProvider({ children }) {
  const [recruiterMode, setRecruiterMode] = useState(() => {
    try {
      return localStorage.getItem("portfolio-recruiter-mode") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("portfolio-recruiter-mode", String(recruiterMode));
    } catch {}
    document.body.classList.toggle("recruiter-mode", recruiterMode);
  }, [recruiterMode]);

  const toggleRecruiterMode = () => setRecruiterMode((prev) => !prev);

  return (
    <RecruiterModeContext.Provider value={{ recruiterMode, toggleRecruiterMode, setRecruiterMode }}>
      {children}
    </RecruiterModeContext.Provider>
  );
}
