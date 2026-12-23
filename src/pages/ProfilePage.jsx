import { useEffect, useRef, useState } from "react";
import { BriefcaseBusiness, GraduationCap, Mail, MapPin, Pencil } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import { formatEducationYears } from "../utils/profileForm";
import ProfileForm from "../components/profile/ProfileForm";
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
  const { profile, isProfileLoading } = useProfile();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const editButtonRef = useRef(null);
  const wasEditing = useRef(false);
  const { education } = profile;
  const educationDetails = [education.school, formatEducationYears(education)].filter(Boolean).join(" · ");

  // The form unmounts on close, so hand keyboard focus back to the button that opened it.
  useEffect(() => {
    if (wasEditing.current && !editing) editButtonRef.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  function openEditor() {
    setSaved(false);
    setEditing(true);
  }

  function handleSaved() {
    setSaved(true);
    setEditing(false);
  }

  return (
    <div className="profile-page">
      <header className="profile-page__header"><h1>Profile details</h1><p>Keep your skills, education, location and target roles accurate so job matches stay relevant.</p></header>
      {editing ? (
        <ProfileForm onCancel={() => setEditing(false)} onSaved={handleSaved} />
      ) : (
        <section className="profile-identity">
          <div className="profile-identity__avatar">{initialsOf(profile.name) || "?"}</div>
          <div className="profile-identity__main"><h2>{profile.name || <Missing>Your name</Missing>}</h2><p>{profile.headline || <Missing>Add a headline</Missing>}</p><div className="profile-identity__meta"><span><MapPin size={14} strokeWidth={1.7}/>{profile.location || <Missing>Add your location</Missing>}</span><span><Mail size={14} strokeWidth={1.7}/>{profile.email}</span></div></div>
          <button className="profile-identity__edit" type="button" ref={editButtonRef} onClick={openEditor} disabled={isProfileLoading}><Pencil size={14} strokeWidth={1.8}/>Edit profile</button>
        </section>
      )}
      <p className="profile-page__status" role="status">{saved ? "Profile saved." : ""}</p>
      <ProfileStrength />
      <div className="profile-page__grid">
        {!editing && (
          <>
            <section className="profile-card"><div className="profile-card__heading"><div><h2>About</h2></div></div><p className="profile-card__about">{profile.about || <Missing>Add a short professional summary.</Missing>}</p></section>
            <section className="profile-card"><div className="profile-card__heading"><div><h2>Education</h2></div></div><div className="profile-education"><div><GraduationCap size={19} strokeWidth={1.7}/></div><div><strong>{education.degree || <Missing>Add your education</Missing>}</strong>{educationDetails && <span>{educationDetails}</span>}</div></div></section>
            <section className="profile-card profile-card--wide"><div className="profile-card__heading"><div><h2>Target roles</h2></div></div><div className="profile-role-list">{profile.preferences.roles.length === 0 && <Missing>No target roles yet.</Missing>}{profile.preferences.roles.map((role)=><div key={role}><BriefcaseBusiness size={15} strokeWidth={1.7}/><span>{role}</span></div>)}</div></section>
          </>
        )}
        <section className="profile-card profile-card--wide"><div className="profile-card__heading"><div><h2>Skills</h2></div></div><SkillsEditor /></section>
        <ProjectsEvidence />
        <CertificatesEvidence />
        <PortfolioLinks />
      </div>
    </div>
  );
}
export default ProfilePage;
