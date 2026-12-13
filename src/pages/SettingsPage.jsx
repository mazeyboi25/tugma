import { useState } from "react";
import { BriefcaseBusiness, MapPin, WalletCards } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import "./SettingsPage.css";
// Typed text stays local and saves when the field loses focus; saving on every
// keystroke let the server value reset the box mid-typing and drop letters.
function LocationInput({saved,onSave}){const[value,setValue]=useState(saved);return <input value={value} onChange={(e)=>setValue(e.target.value)} onBlur={()=>{const next=value.trim();if(next&&next!==saved)onSave(next);}} onKeyDown={(e)=>{if(e.key==="Enter")e.currentTarget.blur();}}/>}

function SettingsPage(){const{profile,updatePreferences}=useProfile();const p=profile.preferences;return <div className="settings-page"><header><span>Preferences</span><h1>Settings</h1><p>Control the signals Tugma uses when ranking opportunities for you.</p></header><div className="settings-grid"><label><div><BriefcaseBusiness size={17}/><span>Work setup</span></div><select value={p.workSetup} onChange={(e)=>updatePreferences({workSetup:e.target.value})}><option>Hybrid or Remote</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label><label><div><MapPin size={17}/><span>Preferred location</span></div><LocationInput key={p.preferredLocation} saved={p.preferredLocation} onSave={(preferredLocation)=>updatePreferences({preferredLocation})}/></label><label><div><WalletCards size={17}/><span>Minimum monthly salary</span></div><select value={p.minimumSalary} onChange={(e)=>updatePreferences({minimumSalary:Number(e.target.value)})}><option value={25000}>₱25,000+</option><option value={30000}>₱30,000+</option><option value={35000}>₱35,000+</option><option value={40000}>₱40,000+</option></select></label></div><p className="settings-note">These are candidate-side preferences only. They do not automatically submit or modify an application.</p></div>}
export default SettingsPage;
