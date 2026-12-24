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

import {
  LIMITS,
} from "../../convex/lib/limits.js";

const ProfileContext =
  createContext(null);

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

  const addSkill =
    useMutation(
      api.profiles.addSkill
    );

  const removeSkill =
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
        workSetup: convexProfile?.workSetup ?? "",
        minimumSalary: convexProfile?.minimumSalary ?? 0,
        preferredLocation: convexProfile?.preferredLocation ?? "",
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
            file.name.slice(-LIMITS.short),

          sizeBytes:
            file.size,

          mimeType:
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
        const {
          downloadUrl,
        } =
          await createResumeDownloadUrl({
            storageKey:
              convexResume.storageKey,
          });

        return downloadUrl;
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

        // All of these reject on failure, so the page can keep the text and show an error.
        addSkill,

        removeSkill,

        updateProfile: updateCurrentProfile,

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