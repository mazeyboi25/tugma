import { useState } from "react";
import { useReverification, useUser } from "@clerk/react";
import { useAction } from "convex/react";

import { api } from "../../../convex/_generated/api";
import "./DeleteAccount.css";

function DeleteAccount() {
  const { user } = useUser();
  const deleteData = useAction(api.resumeStorage.deleteAccountData);
  const deleteSignIn = useReverification(() => user.delete()); // may ask for the password again
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (deleting || !window.confirm("Delete your account and everything in it? You can't undo this.")) return;

    setDeleting(true);
    setError("Your account wasn't deleted. Please try again.");
    try {
      // The data goes first: without the sign-in, nobody could ask for it again.
      await deleteData();
      setError("Your data is deleted, but your sign-in isn't yet. Try again to finish.");
      await deleteSignIn();
      window.location.replace("/");
    } catch (failure) {
      console.error("Failed to delete the account:", failure);
      setDeleting(false);
    }
  }

  return (
    <section className="delete-account">
      <h2>Delete your account</h2>
      <p>This deletes your profile and everything on it, your resume, saved jobs, applications and sign-in for good.</p>
      <p>For 30 days Tugma also keeps your account ID and how much you used the resume tools, so deleting an account doesn't reset its limits. Your name, email and resume aren't part of that.</p>
      <button type="button" aria-disabled={deleting} onClick={handleDelete}>
        {deleting ? "Deleting…" : "Delete my account"}
      </button>
      <p role="alert">{!deleting && error}</p>
    </section>
  );
}

export default DeleteAccount;
