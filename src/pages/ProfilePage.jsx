import {
  BriefcaseBusiness,
  GraduationCap,
  Mail,
  MapPin,
} from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import "./ProfilePage.css";

function ProfilePage() {
  const { profile } = useProfile();

  return (
    <div className="profile-page">
      <header className="profile-page__header">
        <span>Candidate profile</span>
        <h1>Profile details</h1>
        <p>Keep your skills, education, location and target roles accurate so job matches stay relevant.</p>
      </header>

      <section className="profile-identity">
        <div className="profile-identity__avatar">KO</div>
        <div className="profile-identity__main">
          <h2>{profile.name}</h2>
          <p>{profile.headline}</p>
          <div className="profile-identity__meta">
            <span><MapPin size={14} strokeWidth={1.7} />{profile.location}</span>
            <span><Mail size={14} strokeWidth={1.7} />{profile.email}</span>
          </div>
        </div>
      </section>

      <div className="profile-page__grid">
        <section className="profile-card">
          <div className="profile-card__heading"><div><span>About</span><h2>Professional summary</h2></div></div>
          <p className="profile-card__about">{profile.about}</p>
        </section>

        <section className="profile-card">
          <div className="profile-card__heading"><div><span>Education</span><h2>Current studies</h2></div></div>
          <div className="profile-education">
            <div><GraduationCap size={19} strokeWidth={1.7} /></div>
            <div>
              <strong>{profile.education.degree}</strong>
              <span>{profile.education.startYear} to {profile.education.endYear}</span>
            </div>
          </div>
        </section>

        <section className="profile-card profile-card--wide">
          <div className="profile-card__heading"><div><span>Target roles</span><h2>Roles you want to match</h2></div></div>
          <div className="profile-role-list">
            {profile.preferences.roles.map((role) => (
              <div key={role}><BriefcaseBusiness size={15} strokeWidth={1.7} /><span>{role}</span></div>
            ))}
          </div>
        </section>

        <section className="profile-card profile-card--wide">
          <div className="profile-card__heading"><div><span>Skills</span><h2>Current skills</h2></div></div>
          <div className="profile-skill-list">
            {profile.skills.map((skill) => <span key={skill}>{skill}</span>)}
          </div>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
