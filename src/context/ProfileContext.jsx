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

export const initialProfile = {
  name: "",

  headline:
    "Computer Science Student · Front-End Developer",

  location:
    "Cagayan de Oro City, Philippines",

  email: "",

  about:
    "Computer Science student focused on building clean, useful and accessible web applications.",

  education: {
    degree:
      "Bachelor of Science in Computer Science",

    school:
      "Current university",

    startYear: 2023,

    endYear:
      "Present",
  },

  skills: [
    "JavaScript",
    "HTML/CSS",
    "Java",
    "C++",
    "MySQL",
  ],

  preferences: {
    roles: [
      "Front-End Developer",
      "Junior Web Developer",
      "Software Developer",
    ],

    workSetup:
      "Hybrid or Remote",

    minimumSalary:
      30000,

    preferredLocation:
      "Philippines",
  },

  resume: {
    fileName:
      "No resume uploaded",

    uploadedAt: "",

    size: "",
  },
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
  const saveCurrentProfile =
    useMutation(
      api.profiles.saveCurrentProfile
    );

  const profile =
    useMemo(() => ({
      name:
        convexUser?.name ??
        initialProfile.name,

      email:
        convexUser?.email ??
        initialProfile.email,

      headline:
        convexProfile?.headline ??
        initialProfile.headline,

      location:
        convexProfile?.location ??
        initialProfile.location,

      about:
        convexProfile?.about ??
        initialProfile.about,

      education: {
        degree:
          convexProfile
            ?.educationDegree ??
          initialProfile
            .education
            .degree,

        school:
          convexProfile
            ?.educationSchool ??
          initialProfile
            .education
            .school,

        startYear:
          convexProfile
            ?.educationStartYear ??
          initialProfile
            .education
            .startYear,

        endYear:
          convexProfile
            ?.educationEndYear ??
          initialProfile
            .education
            .endYear,
      },

      // No placeholder skills: match scores are computed from what the user actually saved.
      skills:
        convexProfile
          ?.skills ?? [],

      preferences: {
        roles:
          convexProfile
            ?.targetRoles
            ?.length
            ? convexProfile
                .targetRoles
            : initialProfile
                .preferences
                .roles,

        workSetup:
          convexProfile
            ?.workSetup ??
          initialProfile
            .preferences
            .workSetup,

        minimumSalary:
          convexProfile
            ?.minimumSalary ??
          initialProfile
            .preferences
            .minimumSalary,

        preferredLocation:
          convexProfile
            ?.preferredLocation ??
          initialProfile
            .preferences
            .preferredLocation,
      },

      resume:
        convexResume
          ? {
              fileName:
                convexResume.fileName,

              uploadedAt:
                new Intl.DateTimeFormat(
                  "en-PH",
                  {
                    month:
                      "long",

                    day:
                      "numeric",

                    year:
                      "numeric",
                  }
                ).format(
                  new Date(
                    convexResume.updatedAt
                  )
                ),

              size:
                `${Math.ceil(
                  convexResume.sizeBytes /
                    1024
                )} KB`,
            }
          : initialProfile.resume,
    }), [
      convexProfile,
      convexUser,
      convexResume,
    ]);

  const saveProfile =
    useCallback(
      async (
        nextProfile
      ) => {
        try {
          await saveCurrentProfile({
            headline:
              nextProfile.headline,

            location:
              nextProfile.location,

            about:
              nextProfile.about,

            skills:
              nextProfile.skills,

            targetRoles:
              nextProfile
                .preferences
                .roles,

            workSetup:
              nextProfile
                .preferences
                .workSetup,

            minimumSalary:
              Number(
                nextProfile
                  .preferences
                  .minimumSalary
              ),

            preferredLocation:
              nextProfile
                .preferences
                .preferredLocation,

            educationDegree:
              nextProfile
                .education
                .degree,

            educationSchool:
              nextProfile
                .education
                .school,

            educationStartYear:
              Number(
                nextProfile
                  .education
                  .startYear
              ),

            educationEndYear:
              String(
                nextProfile
                  .education
                  .endYear
              ),
          });
        } catch (error) {
          console.error(
            "Failed to save profile:",
            error
          );
        }
      },
      [
        saveCurrentProfile,
      ]
    );

  const addSkill =
    useCallback(
      (skill) => {
        const cleaned =
          skill.trim();

        if (!cleaned) {
          return;
        }

        const exists =
          profile.skills.some(
            (item) =>
              item.toLowerCase() ===
              cleaned.toLowerCase()
          );

        if (exists) {
          return;
        }

        void saveProfile({
          ...profile,

          skills: [
            ...profile.skills,
            cleaned,
          ],
        });
      },
      [
        profile,
        saveProfile,
      ]
    );

  const removeSkill =
    useCallback(
      (skill) => {
        void saveProfile({
          ...profile,

          skills:
            profile.skills.filter(
              (item) =>
                item !== skill
            ),
        });
      },
      [
        profile,
        saveProfile,
      ]
    );

  const updateAbout =
    useCallback(
      (about) => {
        void saveProfile({
          ...profile,
          about,
        });
      },
      [
        profile,
        saveProfile,
      ]
    );

  const updatePreferences =
    useCallback(
      (next) => {
        void saveProfile({
          ...profile,

          preferences: {
            ...profile.preferences,
            ...next,
          },
        });
      },
      [
        profile,
        saveProfile,
      ]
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

        updateAbout,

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
        updateAbout,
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