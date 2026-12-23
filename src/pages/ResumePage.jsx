import { FileText, ShieldCheck, Sparkles } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import { getCareerReadiness } from "../utils/careerReadiness";
import ResumeUploader from "../components/resume/ResumeUploader";
import ResumeScore from "../components/resume/ResumeScore";
import ResumeSkills from "../components/resume/ResumeSkills";
import ResumeImprover from "../components/resume/ResumeImprover";
import "./ResumePage.css";

function ResumePage() {
  const { profile } = useProfile();
  const closest = getCareerReadiness(profile)[0];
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
        <ResumeScore />
        <section className="resume-insight-card">
          <Sparkles size={20} strokeWidth={1.7} />
          <h2>
            {closest.score > 0
              ? `Your skills match ${closest.title} roles most closely.`
              : "Add skills to your profile to see which roles you match."}
          </h2>
          <p>
            This signal is based on the skills currently saved in your Tugma
            profile.
          </p>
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
