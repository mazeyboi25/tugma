import { Building2, MessageCircle, Search } from "lucide-react";
import { useState } from "react";
import "./MessagesPage.css";
const threads=[
{id:"aurora",company:"Aurora Labs",role:"Junior Frontend Developer",preview:"Thanks for applying. We would like to learn more about your recent projects.",time:"4:18 PM",unread:true},
{id:"bayan",company:"Bayan Systems",role:"Junior Software Engineer",preview:"Your application has been viewed by our hiring team.",time:"Yesterday",unread:false},
];
function MessagesPage(){const[query,setQuery]=useState("");const filtered=threads.filter((t)=>`${t.company} ${t.role} ${t.preview}`.toLowerCase().includes(query.toLowerCase()));return <div className="messages-page"><header><span>Conversations</span><h1>Messages</h1><p>Keep employer conversations close to the application they belong to.</p></header><label className="messages-search"><Search size={15}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search conversations..."/></label><div className="messages-list">{filtered.map((thread)=><button type="button" key={thread.id} className={thread.unread?"message-thread message-thread--unread":"message-thread"}><div className="message-thread__icon"><Building2 size={17}/></div><div><div className="message-thread__top"><strong>{thread.company}</strong><span>{thread.time}</span></div><small>{thread.role}</small><p>{thread.preview}</p></div>{thread.unread&&<i/>}</button>)}{filtered.length===0&&<div className="messages-empty"><MessageCircle size={20}/><span>No conversations match that search.</span></div>}</div></div>}
export default MessagesPage;
