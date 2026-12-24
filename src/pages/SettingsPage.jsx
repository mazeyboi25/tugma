import { useState } from "react";
import { BriefcaseBusiness, MapPin, WalletCards } from "lucide-react";

import { LIMITS } from "../../convex/lib/limits.js";
import DeleteAccount from "../components/account/DeleteAccount";
import { useProfile } from "../context/ProfileContext";
import "./SettingsPage.css";

const SETUPS = ["Remote", "Hybrid or Remote", "Hybrid", "On-site"];
const PAY = [15000, 20000, 25000, 30000, 35000, 40000, 50000];

function Setting({ id, icon: Icon, label, hint, children }) {
  return (
    <div className="setting">
      <label htmlFor={id}><Icon size={17} strokeWidth={1.8} />{label}</label>
      {children}
      <p id={`${id}-hint`}>{hint}</p>
    </div>
  );
}

function SettingsPage() {
  const { profile: { preferences }, updateProfile } = useProfile();
  const [changed, setChanged] = useState({}); // shown at once, while it saves
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);
  const current = { ...preferences, ...changed };

  async function save(change) {
    setChanged((all) => ({ ...all, ...change }));
    setStatus("");
    setFailed(false);
    try {
      await updateProfile(change);
      setStatus("Saved.");
    } catch (error) {
      console.error("Failed to save settings:", error);
      setChanged({});
      setFailed(true);
    }
  }

  function savePlace() {
    const preferredLocation = current.preferredLocation.trim();
    if (preferredLocation !== preferences.preferredLocation) save({ preferredLocation });
  }

  return (
    <div className="settings-page">
      <header>
        <h1>Settings</h1>
        <p>Choose which jobs appear under Best matches. Discover always shows every job.</p>
      </header>

      <div className="settings-grid">
        <Setting id="setup" icon={BriefcaseBusiness} label="Work setup" hint="Jobs that don't say stay in.">
          <select
            id="setup"
            aria-describedby="setup-hint"
            value={current.workSetup}
            onChange={(event) => save({ workSetup: event.target.value })}
          >
            <option value="">Any</option>
            {SETUPS.map((setup) => <option key={setup}>{setup}</option>)}
          </select>
        </Setting>

        <Setting id="place" icon={MapPin} label="Preferred location" hint="A city or Metro Manila. Remote jobs always stay in.">
          <input
            id="place"
            aria-describedby="place-hint"
            maxLength={LIMITS.short}
            placeholder="Anywhere in the Philippines"
            value={current.preferredLocation}
            onChange={(event) => setChanged({ ...changed, preferredLocation: event.target.value })}
            onBlur={savePlace}
            onKeyDown={(event) => event.key === "Enter" && savePlace()}
          />
        </Setting>

        <Setting id="pay" icon={WalletCards} label="Lowest monthly pay" hint="Only leaves out jobs that list a lower pay in pesos. Most don't list any.">
          <select
            id="pay"
            aria-describedby="pay-hint"
            value={current.minimumSalary}
            onChange={(event) => save({ minimumSalary: Number(event.target.value) })}
          >
            <option value={0}>Any</option>
            {PAY.map((pesos) => <option key={pesos} value={pesos}>₱{pesos.toLocaleString("en-PH")} or more</option>)}
          </select>
        </Setting>
      </div>

      <p className="settings-page__status" role="status">{status}</p>
      <p className="settings-page__failed" role="alert">{failed && "That wasn't saved. Please try again."}</p>

      <DeleteAccount />
    </div>
  );
}

export default SettingsPage;
