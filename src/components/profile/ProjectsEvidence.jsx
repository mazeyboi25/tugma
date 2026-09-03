import { ExternalLink, FolderKanban } from "lucide-react";
import { useEvidence } from "../../context/EvidenceContext";
import "./EvidenceCards.css";

function ProjectsEvidence(){
  const {evidence}=useEvidence();
  return <section className="evidence-card profile-card--wide"><div className="evidence-card__heading"><div><span>Project evidence</span><h2>Work that proves the skills</h2></div><strong>{evidence.projects.length}</strong></div><div className="evidence-projects">{evidence.projects.map((project)=><a key={project.id} href={project.url} target="_blank" rel="noreferrer"><div className="evidence-projects__icon"><FolderKanban size={17}/></div><div><strong>{project.name}</strong><p>{project.summary}</p><span>{project.skills.join(" · ")}</span></div><ExternalLink size={14}/></a>)}</div></section>;
}
export default ProjectsEvidence;
