import { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { Check, Copy, WandSparkles } from "lucide-react";

import { api } from "../../../convex/_generated/api";
import { useProfile } from "../../context/ProfileContext";
import "./ResumeImprover.css";

const PROBLEMS = {
  ended: "Your free trial of the resume improver has ended.",
  wait: "Please wait half a minute before trying again.",
  unreadable: "No text could be read from this PDF. It may be a scan or password-protected. Try one exported from Word or Google Docs.",
  "too-long": "This resume is too long to review. Try a version under ten pages.",
  "no-answer": "No suggestions came back this time. You can try again in half a minute.",
  unavailable: "The improver isn't available just now. This try wasn't counted, so please try again later.",
  failed: "The connection dropped or something went wrong. If suggestions don't appear within a minute, try again.",
};

const formatDate = (time) =>
  new Intl.DateTimeFormat("en-PH", { month: "long", day: "numeric" }).format(new Date(time));

function trialText({ runsLeft, endsAt }) {
  if (runsLeft === 0) return "Your free trial has ended. A paid plan isn't available yet.";
  const tries = `${runsLeft} ${runsLeft === 1 ? "try" : "tries"} left`;
  return endsAt
    ? `Free trial: ${tries}, until ${formatDate(endsAt)}.`
    : `Free trial: ${tries}. It lasts 7 days from your first one.`;
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  }

  return (
    <button type="button" className="resume-improver__copy" onClick={handleCopy}>
      {copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.8} />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function ResumeImprover() {
  const { profile } = useProfile();
  const status = useQuery(api.improver.status);
  const improve = useAction(api.resumeImprover.improve);
  const [phase, setPhase] = useState("idle");

  if (!status || !profile.resume) return null;

  const { improvement, runsLeft } = status;
  const working = phase === "working";

  async function handleImprove() {
    if (working) return;
    setPhase("working");
    try {
      setPhase(await improve());
    } catch (error) {
      console.error("Failed to improve resume:", error);
      setPhase("failed");
    }
  }

  let message = "Get clearer wording for lines already in your resume. Nothing is changed for you: copy what you like into your own file.";
  if (working) message = "Reading your resume and writing suggestions. This can take a minute or two.";
  else if (PROBLEMS[phase]) message = PROBLEMS[phase];
  else if (improvement?.suggestions.length) message = "Check that each line is still true before you use it.";
  else if (improvement) message = "No wording changes to suggest for this resume.";

  return (
    <section className="resume-improver">
      <h2>Improve your resume's wording</h2>
      <p role={PROBLEMS[phase] ? "alert" : "status"}>{message}</p>

      {improvement?.suggestions.length > 0 && (
        <ol className="resume-improver__list">
          {improvement.suggestions.map(({ original, improved, reason }) => (
            <li key={improved}>
              <h3>Now</h3>
              <p>{original}</p>
              <h3>Suggested</h3>
              <p className="resume-improver__new">{improved}</p>
              <p>{reason}</p>
              <CopyButton text={improved} />
            </li>
          ))}
        </ol>
      )}

      {improvement?.questions.length > 0 && (
        <>
          <h3 className="resume-improver__questions">Details only you can add</h3>
          <ul>
            {improvement.questions.map((question) => <li key={question}>{question}</li>)}
          </ul>
        </>
      )}

      {runsLeft > 0 && (
        <>
          <button type="button" className="resume-improver__run" aria-disabled={working} onClick={handleImprove}>
            <WandSparkles size={16} strokeWidth={1.8} />
            {improvement ? "Suggest again" : "Suggest improvements"}
          </button>
          <p>
            This sends your resume's text, including your name and contact details, to Anthropic, the
            company behind the Claude AI that writes the suggestions.
          </p>
        </>
      )}
      <p>{trialText(status)}</p>
    </section>
  );
}

export default ResumeImprover;
