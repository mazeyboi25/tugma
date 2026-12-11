import { AlertCircle, ArrowUpRight, Bookmark, BriefcaseBusiness, CheckCircle2, Clock3, MapPin, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useApplications } from "../../context/ApplicationsContext";
import CompanyLogo from "./CompanyLogo";
import MatchExplainCard from "./MatchExplainCard";
import "./JobDetailDrawer.css";

function JobDetailDrawer({ job, onClose, onSave, isSaved = false }) {
  const { startApplication, hasApplied } = useApplications();
  const alreadyApplied = job ? hasApplied(job.id) : false;
  return (
    <AnimatePresence>
      {job && <>
        <motion.button className="job-drawer__backdrop" type="button" aria-label="Close job details" onClick={onClose} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} />
        <motion.aside className="job-drawer" initial={{x:40,opacity:0}} animate={{x:0,opacity:1}} exit={{x:35,opacity:0}} transition={{type:"spring",damping:28,stiffness:290}}>
          <div className="job-drawer__top"><button className="job-drawer__icon-button" type="button" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.8}/></button><button className={`job-drawer__icon-button ${isSaved?"job-drawer__icon-button--saved":""}`} type="button" onClick={()=>onSave?.(job)} aria-label="Save job"><Bookmark size={18} strokeWidth={1.8} fill={isSaved?"currentColor":"none"}/></button></div>
          <div className="job-drawer__company"><div className="job-drawer__logo"><CompanyLogo key={job.id} job={job} /></div><span>{job.company}</span></div>
          <h2>{job.title}</h2>
          <div className="job-drawer__meta"><span><MapPin size={14} strokeWidth={1.8}/>{job.location}</span><span><BriefcaseBusiness size={14} strokeWidth={1.8}/>{job.setup}</span><span><Clock3 size={14} strokeWidth={1.8}/>{job.type}</span></div>
          <div className="job-drawer__salary"><span>Salary</span><strong>{job.salary}</strong></div>
          <section className="job-drawer__match"><div><span>Your match</span><strong>{job.match}%</strong></div><div className="job-drawer__match-track"><motion.div initial={{width:0}} animate={{width:`${job.match}%`}} transition={{duration:.7,ease:[.22,1,.36,1]}}/></div><p>{job.skills.length?`${job.matchedSkills.length} of ${job.skills.length} skills mentioned in this listing are on your profile.`:"This listing doesn't mention specific skills Tugma can match yet."}</p></section>
          <MatchExplainCard job={job} />
          {job.matchedSkills.length>0&&<section className="job-drawer__section"><h3>You already have</h3><div className="job-drawer__requirements">{job.matchedSkills.map((skill)=><div key={skill}><CheckCircle2 size={15} strokeWidth={1.8}/><span>{skill}</span></div>)}</div></section>}
          {job.missingSkills.length>0&&<section className="job-drawer__section"><h3>Worth improving</h3><div className="job-drawer__requirements job-drawer__requirements--missing">{job.missingSkills.map((skill)=><div key={skill}><AlertCircle size={15} strokeWidth={1.8}/><span>{skill}</span></div>)}</div></section>}
          <section className="job-drawer__section"><h3>About the role</h3><p className="job-drawer__description">{job.description}</p><a className="job-drawer__source" href={job.sourceUrl} target="_blank" rel="noopener noreferrer">Full listing on {job.sourceLabel}<ArrowUpRight size={14} strokeWidth={1.8}/></a></section>
          <div className="job-drawer__footer"><button type="button" className="job-drawer__apply" disabled={alreadyApplied} onClick={()=>{if(!job)return;startApplication(job);onClose?.();}}>{alreadyApplied?"Already in your Applications":`Apply on ${job.sourceLabel}`}</button><p>You'll finish applying on {job.sourceLabel}. Tugma keeps track of it in your Applications.</p></div>
        </motion.aside>
      </>}
    </AnimatePresence>
  );
}
export default JobDetailDrawer;
