import { Award } from "lucide-react";
import { useEvidence } from "../../context/EvidenceContext";
import "./CertificatesEvidence.css";
function CertificatesEvidence(){const{evidence}=useEvidence();if(evidence.certificates.length===0)return null;return <section className="certificates-evidence"><div><h2>Certificates</h2></div><div className="certificates-evidence__list">{evidence.certificates.map((item)=><div key={item.id}><Award size={16} strokeWidth={1.7}/><div><strong>{item.name}</strong><span>{item.issuer} · {item.year}</span></div></div>)}</div></section>}
export default CertificatesEvidence;
