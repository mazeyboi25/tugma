import { ExternalLink, Link2 } from "lucide-react";
import { useEvidence } from "../../context/EvidenceContext";
import "./PortfolioLinks.css";
function PortfolioLinks(){const{evidence}=useEvidence();if(evidence.links.length===0)return null;return <section className="portfolio-links"><div><h2>Links</h2></div><div className="portfolio-links__list">{evidence.links.map((link)=><a key={link.id} href={link.url} target="_blank" rel="noreferrer"><Link2 size={14}/><span>{link.label}</span><ExternalLink size={12}/></a>)}</div></section>}
export default PortfolioLinks;
