import {
  CheckCircle2,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import "./ApplicationToast.css";

function ApplicationToast({
  message,
}) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className="application-toast"
          initial={{
            opacity: 0,
            y: 15,
            scale: 0.97,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: 8,
          }}
        >
          <CheckCircle2
            size={18}
            strokeWidth={1.9}
          />

          <span>
            {message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ApplicationToast;