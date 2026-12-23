import {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from "react";

import {
  useAction,
  useMutation,
  useQuery,
} from "convex/react";

import {
  api,
} from "../../convex/_generated/api";

const ProfileContext =
  createContext(null);

// Defaults for the preference controls in Settings. They are shown as the current choice
// but never saved until the user changes one.
const DEFAULT_PREFERENCES = {
  workSetup: "Hybrid or Remote",
  minimumSalary: 30000,
  preferredLocation: "Philippines",
};

export function ProfileProvider({
  children,
}) {
  const convexProfile =
    useQuery(
      api.profiles.current
    );

  const convexUser =
    useQuery(
      api.users.current
    );

  const convexResume =
    useQuery(
      api.resumes.current
    );

  const createResumeUploadUrl =
    useAction(
      api.resumeStorage.createUploadUrl
    );

  const createResumeDownloadUrl =
    useAction(
      api.resumeStorage.createDownloadUrl
    );

  const saveResumeMetadata =
    useMutation(
      api.resumes.saveMetadata
    );

  const deleteResumeFromStorage =
  useAction(
    api.resumeStorage.deleteResume
  );
  const updateCurrentProfile =
    useMutation(
      api.profiles.updateCurrentProfile
    );

  const addSkillMutation =
    useMutation(
      api.profiles.addSkill
    );

  const removeSkillMutation =
    useMutation(
      api.profiles.removeSkill
    );

  // Only what the user actually saved: empty fields stay empty (pages show prompts),
  // so placeholder text can't be saved back or counted as complete.
  const profile =
    useMemo(() => ({
      name: convexUser?.name ?? "",
      email: convexUser?.email ?? "",
      headline: convexProfile?.headline ?? "",
      location: convexProfile?.location ?? "",
      about: convexProfile?.about ?? "",

      education: {
        degree: convexProfile?.educationDegree ?? "",
        school: convexProfile?.educationSchool ?? "",
        startYear: convexProfile?.educationStartYear ?? null,
        endYear: convexProfile?.educationEndYear ?? "",
      },

      skills: convexProfile?.skills ?? [],

      preferences: {
        roles: convexProfile?.targetRoles ?? [],
        workSetup: convexProfile?.workSetup ?? DEFAULT_PREFERENCES.workSetup,
        minimumSalary: convexProfile?.minimumSalary ?? DEFAULT_PREFERENCES.minimumSalary,
        preferredLocation: convexProfile?.preferredLocation ?? DEFAULT_PREFERENCES.preferredLocation,
      },

      resume: convexResume
        ? {
            fileName: convexResume.fileName,
            updatedAt: convexResume.updatedAt,
            uploadedAt: new Intl.DateTimeFormat("en-PH", {
              month: "long",
              day: "numeric",
              year: "numeric",
            }).format(new Date(convexResume.updatedAt)),
            size: `${Math.ceil(convexResume.sizeBytes / 1024)} KB`,
          }
        : null,
    }), [
      convexProfile,
      convexUser,
      convexResume,
    ]);

  // Each edit sends only the fields it changes; the server applies it atomically.
  const runProfileMutation =
    useCallback(
      async (mutate, args) => {
        try {
          await mutate(args);
        } catch (error) {
          console.error("Failed to save profile:", error);
        }
      },
      []
    );

  const addSkill =
    useCallback(
      (skill) => {
        const cleaned = skill.trim();
        if (!cleaned) return;
        void runProfileMutation(addSkillMutation, { skill: cleaned });
      },
      [runProfileMutation, addSkillMutation]
    );

  const removeSkill =
    useCallback(
      (skill) => {
        void runProfileMutation(removeSkillMutation, { skill });
      },
      [runProfileMutation, removeSkillMutation]
    );

  const updatePreferences =
    useCallback(
      (next) => {
        const args = {};
        if (next.roles !== undefined) args.targetRoles = next.roles;
        if (next.workSetup !== undefined) args.workSetup = next.workSetup;
        if (next.minimumSalary !== undefined) args.minimumSalary = Number(next.minimumSalary);
        if (next.preferredLocation !== undefined) args.preferredLocation = next.preferredLocation;
        void runProfileMutation(updateCurrentProfile, args);
      },
      [runProfileMutation, updateCurrentProfile]
    );

  const replaceResume =
  useCallback(
    async (file) => {
      if (!file) {
        return;
      }

      const oldStorageKey =
        convexResume?.storageKey;

      try {
        const {
          uploadUrl,
          storageKey,
        } =
          await createResumeUploadUrl({
            fileName:
              file.name,

            mimeType:
              file.type ||
              "application/pdf",

            sizeBytes:
              file.size,
          });

        const uploadResponse =
          await fetch(
            uploadUrl,
            {
              method:
                "PUT",

              headers: {
                "Content-Type":
                  "application/pdf",
              },

              body:
                file,
            }
          );

        if (
          !uploadResponse.ok
        ) {
          throw new Error(
            "Failed to upload resume to S3"
          );
        }

        await saveResumeMetadata({
          fileName:
            file.name,

          sizeBytes:
            file.size,

          mimeType:
            file.type ||
            "application/pdf",

          storageKey,
        });

        if (
          oldStorageKey &&
          oldStorageKey !==
            storageKey
        ) {
          try {
            await deleteResumeFromStorage({
              storageKey:
                oldStorageKey,
            });
          } catch (deleteError) {
            console.error(
              "New resume saved, but old resume could not be deleted:",
              deleteError
            );
          }
        }
      } catch (error) {
        console.error(
          "Failed to upload resume:",
          error
        );
        throw error; // the uploader tells the person
      }
    },
    [
      convexResume,
      createResumeUploadUrl,
      saveResumeMetadata,
      deleteResumeFromStorage,
    ]
  );

  const getResumeDownloadUrl =
    useCallback(
      async () => {
        if (
          !convexResume?.storageKey
        ) {
          return null;
        }

        try {
          const {
            downloadUrl,
          } =
            await createResumeDownloadUrl({
              storageKey:
                convexResume.storageKey,
            });

          return downloadUrl;
        } catch (error) {
          console.error(
            "Failed to get resume download URL:",
            error
          );

          return null;
        }
      },
      [
        convexResume,
        createResumeDownloadUrl,
      ]
    );

  const value =
    useMemo(
      () => ({
        profile,

        addSkill,

        removeSkill,

        // Rejects on failure, so the form can keep the text and show an error.
        updateProfile: updateCurrentProfile,

        updatePreferences,

        replaceResume,

        getResumeDownloadUrl,

        isProfileLoading:
          convexProfile ===
            undefined ||
          convexUser ===
            undefined ||
          convexResume ===
            undefined,
      }),
      [
        profile,
        addSkill,
        removeSkill,
        updateCurrentProfile,
        updatePreferences,
        replaceResume,
        getResumeDownloadUrl,
        convexProfile,
        convexUser,
        convexResume,
      ]
    );

  return (
    <ProfileContext.Provider
      value={value}
    >
      {children}
    </ProfileContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProfile() {
  const context =
    useContext(
      ProfileContext
    );

  if (!context) {
    throw new Error(
      "useProfile must be used inside ProfileProvider"
    );
  }

  return context;
}