import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const ProfileContext = createContext(null);

export const initialProfile = {
  name: "Kyle Benedict T. Ochavillo",
  headline: "Computer Science Student · Front-End Developer",
  location: "Cagayan de Oro City, Philippines",
  email: "kylebenedict25@gmail.com",
  about:
    "Computer Science student focused on building clean, useful and accessible web applications.",
  education: {
    degree: "Bachelor of Science in Computer Science",
    school: "Current university",
    startYear: 2023,
    endYear: "Present",
  },
  skills: ["JavaScript", "HTML/CSS", "Java", "C++", "MySQL"],
  preferences: {
    roles: [
      "Front-End Developer",
      "Junior Web Developer",
      "Software Developer",
    ],
    workSetup: "Hybrid or Remote",
    minimumSalary: 30000,
    preferredLocation: "Philippines",
  },
  resume: {
    fileName: "Kyle-Ochavillo-Resume.pdf",
    uploadedAt: "September 3, 2026",
    size: "428 KB",
  },
};

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(initialProfile);

  const addSkill = useCallback((skill) => {
    const cleanedSkill = skill.trim();
    if (!cleanedSkill) return;

    setProfile((current) => {
      const exists = current.skills.some(
        (item) => item.toLowerCase() === cleanedSkill.toLowerCase()
      );
      if (exists) return current;
      return { ...current, skills: [...current.skills, cleanedSkill] };
    });
  }, []);

  const removeSkill = useCallback((skill) => {
    setProfile((current) => ({
      ...current,
      skills: current.skills.filter((item) => item !== skill),
    }));
  }, []);

  const updateAbout = useCallback((about) => {
    setProfile((current) => ({ ...current, about }));
  }, []);

  const updatePreferences = useCallback((nextPreferences) => {
    setProfile((current) => ({
      ...current,
      preferences: { ...current.preferences, ...nextPreferences },
    }));
  }, []);

  const replaceResume = useCallback((file) => {
    if (!file) return;
    const sizeInKb = Math.ceil(file.size / 1024);
    const uploadedAt = new Intl.DateTimeFormat("en-PH", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date());

    setProfile((current) => ({
      ...current,
      resume: {
        fileName: file.name,
        uploadedAt,
        size: `${sizeInKb} KB`,
      },
    }));
  }, []);

  const value = useMemo(
    () => ({
      profile,
      addSkill,
      removeSkill,
      updateAbout,
      updatePreferences,
      replaceResume,
    }),
    [
      profile,
      addSkill,
      removeSkill,
      updateAbout,
      updatePreferences,
      replaceResume,
    ]
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }
  return context;
}
