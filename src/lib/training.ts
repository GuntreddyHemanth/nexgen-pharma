// Training campaign content and options, shared by the public pages, the form and the admin panel.
// Edit the text here to change what visitors see.

export const training = {
  name: "Online Technical Trainings",
  programme: "Pharmaceutical & Medical Equipment Training",
  headline: "Online Technical Trainings for Freshers & Experienced Professionals",
  sub: "Build your career in the pharma industry",
  motto: ["Learn", "Upskill", "Grow"],
  closing: "Learn Today… Lead Tomorrow… with Nexgen Pharma Enterprises LLP",
};

export const trainingAreas = [
  { key: "engineering", label: "Engineering", icon: "cog" },
  { key: "production", label: "Production", icon: "factory" },
  { key: "qc", label: "Quality Control (QC)", icon: "flask" },
  { key: "qa", label: "Quality Assurance (QA)", icon: "shield" },
  { key: "warehouse", label: "Warehouse", icon: "warehouse" },
  { key: "hr", label: "Human Resource (HR)", icon: "users" },
  { key: "csv", label: "Computer System Validations (CSV)", icon: "monitor" },
  { key: "validation", label: "Qualifications & Validations (DQ/IQ/OQ/PQ)", icon: "badge" },
] as const;

export type TrainingIconName = (typeof trainingAreas)[number]["icon"];

export const qualifications = [
  "ITI",
  "Intermediate",
  "BA / B.Com",
  "B.Sc / M.Sc",
  "Diploma",
  "B.Tech / B.E",
  "B.Pharm / M.Pharm",
  "Other",
] as const;

/** Shown on the poster section as "who can join". */
export const eligibility = ["ITI", "Intermediate", "BA / B.Com", "B.Sc / M.Sc", "B.Pharm / M.Pharm", "Any Diploma", "B.Tech"];

export const whyJoin = [
  { title: "Expert-led practical sessions", body: "Learn from engineers who qualify and validate pharma equipment every week." },
  { title: "Industry-focused curriculum", body: "GMP, utilities, equipment and validation: what plants actually expect on day one." },
  { title: "Flexible learning schedule", body: "Online classes you can attend from anywhere in India." },
  { title: "Career growth support", body: "Mock interviews and guidance to prepare you for roles in pharma companies." },
];

export const syllabus = [
  {
    week: "Module 1",
    title: "GMP, safety & industry overview",
    points: ["How a pharma plant works", "GMP basics and documentation", "Safety and cleanroom behaviour"],
  },
  {
    week: "Module 2",
    title: "Plant utilities & engineering systems",
    points: ["HVAC, water and compressed air systems", "Engineering maintenance practices", "Utility monitoring"],
  },
  {
    week: "Module 3",
    title: "Pharmaceutical & medical equipment",
    points: ["Process and lab equipment", "Critical instruments", "Calibration fundamentals"],
  },
  {
    week: "Module 4",
    title: "Qualification, validation & quality systems",
    points: ["URS, DQ / IQ / OQ / PQ", "FAT / SAT and calibration", "Risk-based requalification"],
  },
];

export const rules = [
  "A minimum of 90% attendance is required to receive the course completion certificate.",
  "Photography, recording or copying of training material needs prior written permission.",
  "Trainees learn qualification practice but may not certify or release equipment.",
  "The programme builds job-ready skills; it does not guarantee employment.",
];

export const faqs = [
  {
    q: "Is the training really free?",
    a: "Yes. The online training is free. Register with the form and our team will call you with the batch details.",
  },
  {
    q: "Who can join?",
    a: "Freshers and working professionals with ITI, Intermediate, a degree (BA, B.Com, B.Sc, M.Sc), B.Pharm / M.Pharm, any diploma or B.Tech.",
  },
  {
    q: "Is it online?",
    a: "Yes, classes are online so you can join from anywhere. You only need a phone or laptop and an internet connection.",
  },
  {
    q: "What happens after I register?",
    a: "You get a registration number straight away. Our team calls or WhatsApps you within one to two working days with the class schedule.",
  },
  {
    q: "Will I get a certificate?",
    a: "Yes, trainees with at least 90% attendance receive a course completion certificate.",
  },
];

export const genders = ["Male", "Female", "Other"] as const;
export const heardFrom = ["Instagram", "Facebook", "WhatsApp", "Friend / College", "Google", "Other"] as const;

/* ---------- follow-up pipeline (admin) ---------- */

export const TRAINEE_STATUSES = ["new", "contacted", "confirmed", "attending", "completed", "dropped"] as const;
export type TraineeStatus = (typeof TRAINEE_STATUSES)[number];

export const traineeStatusLabel: Record<TraineeStatus, string> = {
  new: "New",
  contacted: "Contacted",
  confirmed: "Confirmed",
  attending: "Attending",
  completed: "Completed",
  dropped: "Not interested",
};

export const traineeStatusStyle: Record<TraineeStatus, string> = {
  new: "bg-brand-50 text-brand-700 ring-brand-200",
  contacted: "bg-violet-50 text-violet-700 ring-violet-200",
  confirmed: "bg-amber-50 text-amber-800 ring-amber-200",
  attending: "bg-sky-50 text-sky-700 ring-sky-200",
  completed: "bg-leaf-50 text-leaf-700 ring-leaf-200",
  dropped: "bg-slate-100 text-slate-600 ring-slate-200",
};

export type Trainee = {
  id: number;
  reg_no: string;
  status: TraineeStatus;
  full_name: string;
  dob: string | Date | null;
  gender: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  qualification: string;
  specialization: string;
  experience_type: string;
  experience: string;
  interests: string[];
  emergency_name: string;
  emergency_relation: string;
  emergency_mobile: string;
  place: string;
  heard_from: string;
  source: string;
  notes: string;
  next_followup: string | Date | null;
  created_at: string;
  updated_at: string;
};

export const areaLabel = (key: string) => trainingAreas.find((a) => a.key === key)?.label ?? key;
