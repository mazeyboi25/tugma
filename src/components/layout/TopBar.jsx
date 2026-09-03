import { Bell, CheckCircle2, Search } from "lucide-react";
import { useState } from "react";
import "./TopBar.css";
import "./NotificationPanel.css";

const notifications=[
{id:"viewed",title:"Bayan Systems viewed your application",detail:"Junior Software Engineer · a few hours ago"},
{id:"match",title:"3 new matches are above 85%",detail:"Your profile is strongest for front-end roles"},
{id:"resume",title:"Resume profile is ready",detail:"Your current skill signals are available for matching"},
];
function TopBar({activePage}){const[open,setOpen]=useState(false);return <header className="topbar"><div className="topbar__page"><span className="topbar__eyebrow">Candidate workspace</span><strong>{activePage}</strong></div><div className="topbar__actions"><label className="topbar-search"><Search size={17} strokeWidth={1.8}/><input type="text" placeholder="Search jobs, companies, skills..."/><span className="topbar-search__shortcut">⌘ K</span></label><div className="notification-wrap"><button className="topbar__notification" type="button" aria-label="Notifications" aria-expanded={open} onClick={()=>setOpen((value)=>!value)}><Bell size={18} strokeWidth={1.8}/><span/></button>{open&&<div className="notification-panel"><div className="notification-panel__heading"><strong>Notifications</strong><span>{notifications.length} new</span></div>{notifications.map((item)=><div className="notification-item" key={item.id}><CheckCircle2 size={14}/><div><strong>{item.title}</strong><span>{item.detail}</span></div></div>)}</div>}</div></div></header>}
export default TopBar;
