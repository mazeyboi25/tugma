export const backendContracts = {
  profile: {
    read: "profile:getCurrent",
    update: "profile:updateCurrent",
  },
  jobs: {
    list: "jobs:listForCandidate",
    save: "jobs:toggleSaved",
  },
  applications: {
    create: "applications:create",
    list: "applications:listMine",
    withdraw: "applications:withdraw",
  },
  evidence: {
    list: "evidence:listMine",
    upsert: "evidence:upsert",
  },
  files: {
    createUploadUrl: "files:createUploadUrl",
    attachResume: "files:attachResume",
  },
};

export const storagePlan = {
  convex: ["profiles", "jobs", "applications", "savedJobs", "evidence"],
  aws: ["resume PDFs", "certificates", "project attachments"],
};
