import { createContext, useCallback, useContext, useMemo, useState } from "react";

const EvidenceContext = createContext(null);

export const initialEvidence = {
  projects: [
    { id:"mazedocs", name:"MazeDocs", url:"https://mazedocs.vercel.app", summary:"Document utility focused on practical PDF workflows.", skills:["JavaScript","HTML/CSS"] },
    { id:"mazecut", name:"MazeCut", url:"https://mazecut.vercel.app", summary:"Browser-based media utility with a focused editing workflow.", skills:["JavaScript","HTML/CSS"] },
    { id:"mazelens", name:"MazeLens", url:"https://mazelens.vercel.app", summary:"Visual utility project demonstrating polished front-end interaction.", skills:["JavaScript","HTML/CSS"] },
    { id:"mazeflow", name:"MazeFlow", url:"https://mazeflow.vercel.app", summary:"Workflow-oriented web project built around clear states and navigation.", skills:["JavaScript","MySQL"] },
  ],
  certificates: [
    { id:"ai-beginners", name:"AI for Beginners", issuer:"Certificate", year:"2026" },
  ],
  links: [
    { id:"portfolio", label:"Portfolio", url:"https://mazeyboi.is-a.dev" },
    { id:"github", label:"GitHub", url:"https://github.com/mazeyboi25" },
    { id:"linkedin", label:"LinkedIn", url:"https://www.linkedin.com/in/kyle-ochavillo-44270b413" },
  ],
};

export function EvidenceProvider({children}) {
  const [evidence,setEvidence] = useState(initialEvidence);
  const addProject = useCallback((project)=>setEvidence((current)=>({...current,projects:[...current.projects,{...project,id:`project-${Date.now()}`}] })),[]);
  const addCertificate = useCallback((certificate)=>setEvidence((current)=>({...current,certificates:[...current.certificates,{...certificate,id:`certificate-${Date.now()}`}] })),[]);
  const addLink = useCallback((link)=>setEvidence((current)=>({...current,links:[...current.links,{...link,id:`link-${Date.now()}`}] })),[]);
  const value=useMemo(()=>({evidence,addProject,addCertificate,addLink}),[evidence,addProject,addCertificate,addLink]);
  return <EvidenceContext.Provider value={value}>{children}</EvidenceContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export function useEvidence(){const context=useContext(EvidenceContext);if(!context)throw new Error("useEvidence must be used inside EvidenceProvider");return context;}
