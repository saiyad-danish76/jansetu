import Link from "next/link";
import StatusBadge from "./StatusBadge";
import { catIcon } from "@/lib/constants";
import { timeAgo } from "@/lib/util";
// Consistency is the key to becoming a better developer.

export default function ComplaintCard({ c, children }) {
  const photo = c.media && c.media.find((m) => m.type === "image");
  return (
    <div className="card complaint">
      <Link href={"/complaints/" + c.id} className="complaint-link">
        <div className="thumb">
          {photo ? <img src={photo.url} alt="" /> : <span className="thumb-icon">{catIcon(c.category)}</span>}
        </div>
        <div className="complaint-body">
          <div className="complaint-title">{c.title}</div>
          <div className="muted small">
            {c.category} · {c.panchayat || c.district}
          </div>
          <div className="row between mt4">
            <StatusBadge status={c.status} />
            <span className="muted small">
              👍 {c.upvoteCount} · {timeAgo(c.createdAt)}
            </span>
          </div>
        </div>
      </Link>
      {children}
    </div>
  );
}
