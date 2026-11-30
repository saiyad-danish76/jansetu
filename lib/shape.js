// Converts a Complaint document to the public JSON shape (hides anonymous reporters).
export function publicComplaint(c, userId) {
  const o = c.toObject ? c.toObject() : c;
  const ups = o.upvotes || [];
  return {
    id: String(o._id),
    ticketId: o.ticketId,
    title: o.title,
    description: o.description,
    category: o.category,
    media: o.media || [],
    afterMedia: o.afterMedia || [],
    lat: o.lat,
    lng: o.lng,
    address: o.address,
    district: o.district,
    panchayat: o.panchayat,
    status: o.status,
    statusHistory: (o.statusHistory || []).map((h) => ({ status: h.status, remark: h.remark, at: h.at })),
    reporterName: o.isAnonymous ? "Anonymous" : o.reporterName || "Citizen",
    upvoteCount: ups.length + (o.extraSupport || 0),
    upvoted: userId ? ups.some((u) => String(u) === String(userId)) : false,
    createdAt: o.createdAt,
  };
}

// Only accept media that was uploaded to our Cloudinary account.
export function cleanMedia(list, max = 5) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((m) => m && typeof m.url === "string" && m.url.startsWith("https://res.cloudinary.com/"))
    .slice(0, max)
    .map((m) => ({ url: m.url, type: m.type === "video" ? "video" : "image" }));
}
