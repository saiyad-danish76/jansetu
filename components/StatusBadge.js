import { STATUS_COLORS } from "@/lib/constants";

export default function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || "#6b7280";
  return (
    <span className="badge" style={{ background: color + "1f", color }}>
      <span className="dot" style={{ background: color }} /> {status}
    </span>
  );
}
