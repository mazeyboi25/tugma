import { useState } from "react";

// Logos are hotlinked from the job source; fall back to initials if one fails to load.
function CompanyLogo({ job }) {
  const [failed, setFailed] = useState(false);

  if (!job.companyLogo || failed) return job.companyInitials;

  return (
    <img
      src={job.companyLogo}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default CompanyLogo;
