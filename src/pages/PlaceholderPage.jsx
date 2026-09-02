import { motion } from "motion/react";

import "./PlaceholderPage.css";

function PlaceholderPage({ title }) {
  return (
    <motion.section
      className="placeholder-page"
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
      }}
    >
      <span className="placeholder-page__eyebrow">
        Tugma workspace
      </span>

      <h1>{title}</h1>

      <p>
        We're building this part of your workspace next.
      </p>

      <div className="placeholder-page__note">
        <span />
        Still a little empty in here.
      </div>
    </motion.section>
  );
}

export default PlaceholderPage;