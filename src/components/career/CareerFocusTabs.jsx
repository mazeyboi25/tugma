import { CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import "./CareerFocusTabs.css";

const CLOSEST = 5;

function CareerFocusTabs({ tracks }) {
  const [showAll, setShowAll] = useState(false);
  const [activeId, setActiveId] = useState(null); // null follows the first track, which changes once the profile loads

  const activeTrack = useMemo(
    () => tracks.find((track) => track.id === activeId) ?? tracks[0],
    [activeId, tracks]
  );

  if (!activeTrack) return null;

  return (
    <div className="career-focus">
      <div>
        <div className="career-focus__tabs" role="tablist" aria-label="Career role comparison">
        {(showAll ? tracks : tracks.slice(0, CLOSEST)).map((track) => (
          <button
            key={track.id}
            type="button"
            role="tab"
            aria-selected={activeTrack.id === track.id}
            className={activeTrack.id === track.id ? "career-focus__tab career-focus__tab--active" : "career-focus__tab"}
            onClick={() => setActiveId(track.id)}
          >
            <span>{track.title}</span>
            <small>{track.matched.length} of {track.matched.length + track.missing.length} skills</small>
          </button>
        ))}
        </div>
        {!showAll && tracks.length > CLOSEST && (
          <button type="button" className="career-focus__more" onClick={() => setShowAll(true)}>
            Show all {tracks.length} roles
          </button>
        )}
      </div>

      <motion.div
        key={activeTrack.id}
        className="career-focus__panel"
        role="tabpanel"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="career-focus__panel-head">
          <div>
            <h3>{activeTrack.title}</h3>
          </div>
          <strong>{activeTrack.matched.length} of {activeTrack.matched.length + activeTrack.missing.length}</strong>
        </div>

        <p>{activeTrack.description}</p>

        <div className="career-focus__columns">
          <div>
            <span>Current matches</span>
            <div className="career-focus__skills">
              {activeTrack.matched.length ? activeTrack.matched.map((skill) => (
                <span key={skill}><CheckCircle2 size={12} strokeWidth={1.8} />{skill}</span>
              )) : <small>None yet.</small>}
            </div>
          </div>

          <div>
            <span>Next gaps</span>
            <div className="career-focus__gaps">
              {activeTrack.missing.length ? activeTrack.missing.map((skill) => (
                <span key={skill}>{skill}</span>
              )) : <small>You have every skill listed for this role.</small>}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default CareerFocusTabs;
