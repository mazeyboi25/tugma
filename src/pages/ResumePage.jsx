import { FileText, ShieldCheck, Sparkles } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import ResumeUploader from "../components/resume/ResumeUploader";
import ResumeScore from "../components/resume/ResumeScore";
import ExtractedSkills from "../components/resume/ExtractedSkills";
import "./ResumePage.css";

function ResumePage() {
  const { profile } = useProfile();
  return (
    <div className="resume-page">
      <header className="resume-page__header">
        <span>Resume Studio</span>
        <h1>Resume overview</h1>
        <p>
          Review your current resume, detected skills and the information Tugma
          uses for job matching.
        </p>
      </header>
      <div className="resume-page__layout">
        <section className="resume-file-card">
          <div className="resume-file-card__icon">
            <FileText size={24} strokeWidth={1.6} />
          </div>
          <div>
            <span>Current resume</span>
            {profile.resume ? (
              <>
                <h2>{profile.resume.fileName}</h2>
                <p>
                  {profile.resume.size} · Uploaded {profile.resume.uploadedAt}
                </p>
              </>
            ) : (
              <>
                <h2>No resume uploaded yet</h2>
                <p>Upload a PDF under 5 MB.</p>
              </>
            )}
          </div>
          <ResumeUploader />
        </section>
        <ResumeScore />
        <section className="resume-insight-card">
          <Sparkles size={20} strokeWidth={1.7} />
          <span>Current match signal</span>
          <h2>
            Your profile currently matches front-end and general web roles most
            closely.
          </h2>
          <p>
            This signal is based on the skills currently saved in your Tugma
            profile.
          </p>
        </section>
        <section className="resume-insight-card">
          <ShieldCheck size={20} strokeWidth={1.7} />
          <span>Privacy</span>
          <h2>Application privacy</h2>
          <p>
            Your resume is only attached to an application when you choose to
            submit it.
          </p>
        </section>
        <ExtractedSkills />
      </div>
    </div>
  );
}
export default ResumePage;
