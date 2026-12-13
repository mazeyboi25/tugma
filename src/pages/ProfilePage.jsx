import { BriefcaseBusiness, GraduationCap, Mail, MapPin } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import SkillsEditor from "../components/profile/SkillsEditor";
import ProfileStrength from "../components/profile/ProfileStrength";
import ProjectsEvidence from "../components/profile/ProjectsEvidence";
import CertificatesEvidence from "../components/profile/CertificatesEvidence";
import PortfolioLinks from "../components/profile/PortfolioLinks";
import "./ProfilePage.css";

function initialsOf(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
}

// Shown in place of a field the user hasn't filled in yet.
function Missing({ children }) {
  return <span className="profile-missing">{children}</span>;
}

function ProfilePage() {
  const { profile } = useProfile();
  const { education } = profile;
  return (
    <div className="profile-page">
      <header className="profile-page__header"><span>Candidate profile</span><h1>Profile details</h1><p>Keep your skills, education, location and target roles accurate so job matches stay relevant.</p></header>
      <section className="profile-identity">
        <div className="profile-identity__avatar">{initialsOf(profile.name) || "?"}</div>
        <div className="profile-identity__main"><h2>{profile.name || <Missing>Your name</Missing>}</h2><p>{profile.headline || <Missing>Add a headline</Missing>}</p><div className="profile-identity__meta"><span><MapPin size={14} strokeWidth={1.7}/>{profile.location || <Missing>Add your location</Missing>}</span><span><Mail size={14} strokeWidth={1.7}/>{profile.email}</span></div></div>
      </section>
      <ProfileStrength />
      <div className="profile-page__grid">
        <section className="profile-card"><div className="profile-card__heading"><div><span>About</span><h2>Professional summary</h2></div></div><p className="profile-card__about">{profile.about || <Missing>Add a short professional summary.</Missing>}</p></section>
        <section className="profile-card"><div className="profile-card__heading"><div><span>Education</span><h2>Current studies</h2></div></div><div className="profile-education"><div><GraduationCap size={19} strokeWidth={1.7}/></div><div><strong>{education.degree || <Missing>Add your education</Missing>}</strong>{(education.school || education.startYear) && <span>{[education.school, education.startYear && `${education.startYear} to ${education.endYear || "present"}`].filter(Boolean).join(" · ")}</span>}</div></div></section>
        <section className="profile-card profile-card--wide"><div className="profile-card__heading"><div><span>Target roles</span><h2>Roles you want to match</h2></div></div><div className="profile-role-list">{profile.preferences.roles.length === 0 && <Missing>No target roles yet.</Missing>}{profile.preferences.roles.map((role)=><div key={role}><BriefcaseBusiness size={15} strokeWidth={1.7}/><span>{role}</span></div>)}</div></section>
        <section className="profile-card profile-card--wide"><div className="profile-card__heading"><div><span>Skills</span><h2>Current skills</h2></div></div><SkillsEditor /></section>
        <ProjectsEvidence />
        <CertificatesEvidence />
        <PortfolioLinks />
      </div>
    </div>
  );
}
export default ProfilePage;
