import {
  useEffect,
  useRef,
} from "react";

import {
  useMutation,
} from "convex/react";

import {
  api,
} from "../../../convex/_generated/api";

function UserSync() {
  const ensureCurrentUser =
    useMutation(
      api.users.ensureCurrentUser
    );

  const ensureCurrentProfile =
    useMutation(
      api.profiles.ensureCurrentProfile
    );

  const hasSynced =
    useRef(false);

  useEffect(() => {
    if (hasSynced.current) {
      return;
    }

    hasSynced.current = true;

    async function syncUser() {
      try {
        await ensureCurrentUser();

        await ensureCurrentProfile();
      } catch (error) {
        console.error(
          "Failed to sync Tugma user:",
          error
        );
      }
    }

    syncUser();
  }, [
    ensureCurrentUser,
    ensureCurrentProfile,
  ]);

  return null;
}

export default UserSync;