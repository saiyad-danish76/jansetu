export const CATEGORIES = [
  { name: "Road / Pothole", icon: "🛣️" },
  { name: "Drain / Sewage", icon: "🚰" },
  { name: "Electricity", icon: "⚡" },
  { name: "Water Supply", icon: "💧" },
  { name: "Garbage / Sanitation", icon: "🗑️" },
  { name: "Streetlight", icon: "💡" },
  { name: "Other", icon: "📍" },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const catIcon = (name) => (CATEGORIES.find((c) => c.name === name) || { icon: "📍" }).icon;

export const STATUSES = ["Reported", "Seen", "In Progress", "Resolved", "Rejected"];

export const STATUS_COLORS = {
  Reported: "#d64545",
  Seen: "#7a5cc4",
  "In Progress": "#e08a1f",
  Resolved: "#2e9e5b",
  Rejected: "#6b7280",
};

export const WORK_STATUSES = ["Planned", "Ongoing", "Completed"];

export const WORK_COLORS = {
  Planned: "#6b7280",
  Ongoing: "#e08a1f",
  Completed: "#2e9e5b",
};

export const DEFAULT_CENTER = [25.5941, 85.1376]; // Patna
