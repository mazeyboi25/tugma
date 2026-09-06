import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";

import {
  useConvexAuth,
  useMutation,
  useQuery,
} from "convex/react";

import {
  api,
} from "../../convex/_generated/api";

import {
  readStoredValue,
} from "../utils/localStorage";

const EvidenceContext =
  createContext(null);

export const initialEvidence = {
  projects: [
    {
      id: "mazedocs",
      name: "MazeDocs",
      url: "https://mazedocs.vercel.app",
      summary:
        "Document utility focused on practical PDF workflows.",
      skills: [
        "JavaScript",
        "HTML/CSS",
      ],
    },
    {
      id: "mazecut",
      name: "MazeCut",
      url: "https://mazecut.vercel.app",
      summary:
        "Browser-based media utility with a focused editing workflow.",
      skills: [
        "JavaScript",
        "HTML/CSS",
      ],
    },
    {
      id: "mazelens",
      name: "MazeLens",
      url: "https://mazelens.vercel.app",
      summary:
        "Visual utility project demonstrating polished front-end interaction.",
      skills: [
        "JavaScript",
        "HTML/CSS",
      ],
    },
    {
      id: "mazeflow",
      name: "MazeFlow",
      url: "https://mazeflow.vercel.app",
      summary:
        "Workflow-oriented web project built around clear states and navigation.",
      skills: [
        "JavaScript",
        "MySQL",
      ],
    },
  ],

  certificates: [
    {
      id: "ai-beginners",
      name: "AI for Beginners",
      issuer: "Certificate",
      year: "2026",
    },
  ],

  links: [
    {
      id: "portfolio",
      label: "Portfolio",
      url: "https://mazeyboi.is-a.dev",
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/mazeyboi25",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      url:
        "https://www.linkedin.com/in/kyle-ochavillo-44270b413",
    },
  ],
};

export function EvidenceProvider({
  children,
}) {
  const {
    isAuthenticated,
    isLoading: isAuthLoading,
  } = useConvexAuth();

  const convexEvidence =
    useQuery(
      api.evidence.current
    );

  const initializeEvidence =
    useMutation(
      api.evidence
        .initializeCurrentEvidence
    );

  const addProjectMutation =
    useMutation(
      api.evidence.addProject
    );

  const addCertificateMutation =
    useMutation(
      api.evidence.addCertificate
    );

  const addLinkMutation =
    useMutation(
      api.evidence.addLink
    );

  const migrationStarted =
    useRef(false);

  useEffect(() => {
    if(
      isAuthLoading ||
      !isAuthenticated
    ) {
      return;
    }

    if (
      convexEvidence ===
      undefined
    ) {
      return;
    }

    if (
      migrationStarted.current
    ) {
      return;
    }

    const hasEvidence =
      convexEvidence.projects
        .length > 0 ||
      convexEvidence.certificates
        .length > 0 ||
      convexEvidence.links
        .length > 0;

    if (hasEvidence) {
      return;
    }

    migrationStarted.current =
      true;

    const storedEvidence =
      readStoredValue(
        "tugma.evidence",
        initialEvidence
      );

    async function migrateEvidence() {
      try {
        await initializeEvidence({
          projects:
            storedEvidence.projects.map(
              ({
                name,
                url,
                summary,
                skills,
              }) => ({
                name,
                url,
                summary,
                skills,
              })
            ),

          certificates:
            storedEvidence.certificates.map(
              ({
                name,
                issuer,
                year,
              }) => ({
                name,
                issuer,
                year,
              })
            ),

          links:
            storedEvidence.links.map(
              ({
                label,
                url,
              }) => ({
                label,
                url,
              })
            ),
        });

        window.localStorage.removeItem(
          "tugma.evidence"
        );
      } catch (error) {
        migrationStarted.current =
          false;

        console.error(
          "Failed to migrate evidence:",
          error
        );
      }
    }

    void migrateEvidence();
  }, [
    convexEvidence,
    initializeEvidence,
    isAuthenticated,
    isAuthLoading,
  ]);

  const evidence =
    useMemo(() => {
      if (!convexEvidence) {
        return {
          projects: [],
          certificates: [],
          links: [],
        };
      }

      return {
        projects:
          convexEvidence.projects.map(
            (project) => ({
              ...project,
              id: project._id,
            })
          ),

        certificates:
          convexEvidence.certificates.map(
            (certificate) => ({
              ...certificate,
              id: certificate._id,
            })
          ),

        links:
          convexEvidence.links.map(
            (link) => ({
              ...link,
              id: link._id,
            })
          ),
      };
    }, [convexEvidence]);

  const addProject =
    useCallback(
      async (project) => {
        try {
          await addProjectMutation({
            name:
              project.name,

            url:
              project.url,

            summary:
              project.summary,

            skills:
              project.skills,
          });
        } catch (error) {
          console.error(
            "Failed to add project:",
            error
          );
        }
      },
      [addProjectMutation]
    );

  const addCertificate =
    useCallback(
      async (certificate) => {
        try {
          await addCertificateMutation({
            name:
              certificate.name,

            issuer:
              certificate.issuer,

            year:
              certificate.year,
          });
        } catch (error) {
          console.error(
            "Failed to add certificate:",
            error
          );
        }
      },
      [addCertificateMutation]
    );

  const addLink =
    useCallback(
      async (link) => {
        try {
          await addLinkMutation({
            label:
              link.label,

            url:
              link.url,
          });
        } catch (error) {
          console.error(
            "Failed to add link:",
            error
          );
        }
      },
      [addLinkMutation]
    );

  const value =
    useMemo(
      () => ({
        evidence,

        addProject,

        addCertificate,

        addLink,

        isEvidenceLoading:
          convexEvidence ===
          undefined,
      }),
      [
        evidence,
        addProject,
        addCertificate,
        addLink,
        convexEvidence,
      ]
    );

  return (
    <EvidenceContext.Provider
      value={value}
    >
      {children}
    </EvidenceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEvidence() {
  const context =
    useContext(
      EvidenceContext
    );

  if (!context) {
    throw new Error(
      "useEvidence must be used inside EvidenceProvider"
    );
  }

  return context;
}