import { FileText, ShieldCheck } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import ResumeUploader from "../components/resume/ResumeUploader";
import ResumeSkills from "../components/resume/ResumeSkills";
import ResumeImprover from "../components/resume/ResumeImprover";
import "./ResumePage.css";

function ResumePage() {
  const { profile } = useProfile();
  return (
    <div className="resume-page">
      <header className="resume-page__header">
        <h1>Resume overview</h1>
        <p>
          Keep your resume here and use it to fill in the skills Tugma matches
          you on.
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
        <section className="resume-insight-card">
          <ShieldCheck size={20} strokeWidth={1.7} />
          <h2>Application privacy</h2>
          <p>
            Only you can open your resume in Tugma. It's never sent to
            employers, so attach it yourself when you apply.
          </p>
        </section>
        {/* Starts over when a different resume is uploaded. */}
        <ResumeSkills key={profile.resume?.updatedAt} />
        <ResumeImprover key={`improve-${profile.resume?.updatedAt}`} />
      </div>
    </div>
  );
}
export default ResumePage;
