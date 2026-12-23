export const RESUME_TEMPLATES = [
  {
    id: "modern",
    category: "modern",
    name: "Modern",
    description: "A confident accent color and a clear two-column layout.",
    useAccentColor: true,
  },
  {
    id: "classic",
    category: "classic",
    name: "Classic",
    description: "A familiar, centered header with traditional section styling.",
    useAccentColor: false,
  },
  {
    id: "minimal",
    category: "minimal",
    name: "Minimal",
    description: "A compact monochrome layout with quiet visual hierarchy.",
    useAccentColor: false,
  },
];

export const DEFAULT_RESUME_ACCENT_COLOR = "#188b7f";
export const RESUME_ACCENT_COLORS = [
  { name: "Teal", value: "#188b7f" },
  { name: "Blue", value: "#3d6fb6" },
  { name: "Plum", value: "#7a57a5" },
  { name: "Rust", value: "#ba5a3b" },
  { name: "Rose", value: "#b04562" },
];

export const isResumeTemplateId = (id) => RESUME_TEMPLATES.some((template) => template.id === id);
export const isResumeAccentColor = (color) => typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color);

export const SAMPLE_RESUME_DATA = {
  personalInfo: {
    name: "Jordan Lee",
    email: "jordan.lee@example.com",
    phone: "(555) 012-3456",
    address: "Toronto, ON",
    summary: "Product-minded designer who turns complex problems into clear, useful experiences.",
    linkedinLink: "https://linkedin.com/in/jordanlee",
    githubLink: "https://github.com/jordanlee",
  },
  education: [{ school: "Northview University", degree: "B.A. Design", startYear: "2017", endYear: "2021" }],
  experience: [{
    company: "Northstar Studio",
    position: "Product Designer",
    duration: "2022 - Present",
    description: "Led product discovery and shipped accessible experiences across web and mobile.",
  }],
  skills: ["Product design", "Figma", "Research", "Accessibility"],
  projects: [{ title: "Open Path", description: "A guided planning tool for first-time founders." }],
};