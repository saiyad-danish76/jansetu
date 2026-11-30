import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { err } from "@/lib/auth";
import User from "@/models/User";
import Complaint from "@/models/Complaint";
import News from "@/models/News";
import Work from "@/models/Work";
import Contact from "@/models/Contact";

export const dynamic = "force-dynamic";

// Loads DEMO data for Patna. Open: /api/seed?key=YOUR_SEED_KEY
// It resets complaints, news, works and emergency contacts, and re-creates the 3 demo accounts.
export async function GET(req) {
  try {
    const key = new URL(req.url).searchParams.get("key");
    if (!process.env.SEED_KEY || key !== process.env.SEED_KEY) return err("Forbidden", 403);
    await connectDB();

    await Promise.all([
      Complaint.deleteMany({}),
      News.deleteMany({}),
      Work.deleteMany({}),
      Contact.deleteMany({}),
      User.deleteMany({ email: { $in: ["citizen@jansetu.test", "official@jansetu.test", "admin@jansetu.test"] } }),
    ]);

    const hash = await bcrypt.hash("Demo@123", 10);
    const [citizen, official, admin] = await User.create([
      { name: "Rahul Kumar", email: "citizen@jansetu.test", passwordHash: hash, role: "citizen", district: "Patna", panchayat: "Boring Road Ward" },
      { name: "Officer Anita Singh", email: "official@jansetu.test", passwordHash: hash, role: "official", district: "Patna" },
      { name: "JanSetu Admin", email: "admin@jansetu.test", passwordHash: hash, role: "admin", district: "Patna" },
    ]);

    // [place, lat, lng]
    const P = [
      ["Boring Road", 25.615, 85.107],
      ["Kankarbagh", 25.589, 85.165],
      ["Danapur", 25.619, 85.045],
      ["Rajendra Nagar", 25.613, 85.168],
      ["Gandhi Maidan", 25.617, 85.144],
      ["Patliputra Colony", 25.62, 85.096],
      ["Phulwari Sharif", 25.577, 85.085],
      ["Bailey Road", 25.607, 85.083],
      ["Mithapur", 25.596, 85.15],
      ["Kurji", 25.6, 85.11],
      ["Saguna More", 25.613, 85.058],
      ["Digha", 25.635, 85.09],
      ["Ashiana Nagar", 25.593, 85.067],
      ["Anisabad", 25.59, 85.097],
    ];

    // [title, category, placeIndex, status, extraSupport]
    const C = [
      ["Deep pothole near the main crossing", "Road / Pothole", 0, "Reported", 48],
      ["Open drain overflowing on the street", "Drain / Sewage", 1, "In Progress", 31],
      ["Streetlight not working for 2 weeks", "Streetlight", 2, "Seen", 12],
      ["Garbage pile not collected for days", "Garbage / Sanitation", 3, "Reported", 22],
      ["Water pipe leaking, water being wasted", "Water Supply", 4, "Resolved", 17],
      ["Broken road with exposed bricks", "Road / Pothole", 5, "In Progress", 26],
      ["Electric pole leaning dangerously", "Electricity", 6, "Reported", 35],
      ["Manhole cover missing near school", "Drain / Sewage", 7, "Seen", 41],
      ["Waterlogging after every rain", "Drain / Sewage", 8, "Reported", 19],
      ["Dark stretch, 4 streetlights fused", "Streetlight", 9, "Resolved", 14],
      ["Garbage burning near the market", "Garbage / Sanitation", 10, "Reported", 9],
      ["Road cut for pipeline not repaired", "Road / Pothole", 11, "In Progress", 23],
      ["No water supply since 3 days", "Water Supply", 12, "Seen", 28],
      ["Loose hanging electric wires", "Electricity", 13, "Reported", 16],
      ["Damaged speed breaker causing accidents", "Road / Pothole", 0, "Resolved", 11],
      ["Open dump beside the school wall", "Garbage / Sanitation", 4, "Reported", 7],
    ];

    const stepsFor = {
      Reported: ["Reported"],
      Seen: ["Reported", "Seen"],
      "In Progress": ["Reported", "Seen", "In Progress"],
      Resolved: ["Reported", "Seen", "In Progress", "Resolved"],
    };
    const remarks = {
      Reported: "Complaint submitted",
      Seen: "Seen by the department",
      "In Progress": "Work has started at the site",
      Resolved: "Issue fixed and verified",
    };

    const complaintDocs = C.map(([title, category, pi, status, extra], i) => {
      const [place, lat, lng] = P[pi];
      const created = new Date(Date.now() - (i + 1) * 7 * 3600 * 1000);
      return {
        ticketId: "JS-DEMO" + String(i + 1).padStart(2, "0"),
        title,
        description: `${title}. Location: ${place}, Patna. Please look into this soon.`,
        category,
        lat: lat + (i % 3) * 0.0007,
        lng: lng + (i % 4) * 0.0006,
        address: `${place}, Patna`,
        district: "Patna",
        panchayat: place,
        status,
        isAnonymous: i % 7 === 3,
        reportedBy: citizen._id,
        reporterName: citizen.name,
        extraSupport: extra,
        createdAt: created,
        statusHistory: stepsFor[status].map((s, k) => ({
          status: s,
          remark: remarks[s],
          at: new Date(created.getTime() + k * 3 * 3600 * 1000),
        })),
      };
    });
    await Complaint.create(complaintDocs);

    const W = [
      { name: "Boring Road resurfacing", type: "Road", place: 0, scheme: "State Urban Development Fund", amount: 18500000, contractor: "Sample Infra Pvt Ltd", sanctionDate: "2026-03-12", startDate: "2026-04-05", expectedEnd: "2026-12-30", status: "Ongoing", progress: 55 },
      { name: "Kankarbagh main road widening", type: "Road", place: 1, scheme: "15th Finance Commission Grant", amount: 42000000, contractor: "Demo Constructions Ltd", sanctionDate: "2026-10-20", startDate: "2027-01-15", expectedEnd: "2027-09-30", status: "Planned", progress: 0 },
      { name: "Danapur rural link road", type: "Road", place: 2, scheme: "PMGSY (sample)", amount: 9200000, contractor: "Sample Roadworks Co.", sanctionDate: "2025-06-10", startDate: "2025-08-01", expectedEnd: "2026-02-20", status: "Completed", progress: 100 },
      { name: "Rajendra Nagar drainage line", type: "Drain", place: 3, scheme: "Smart City Mission (sample)", amount: 6500000, contractor: "Demo Civil Works", sanctionDate: "2026-05-02", startDate: "2026-06-01", expectedEnd: "2026-12-15", status: "Ongoing", progress: 70 },
      { name: "Patliputra Colony LED streetlights", type: "Streetlight", place: 5, scheme: "Municipal Fund", amount: 2800000, contractor: "Sample Electricals", sanctionDate: "2025-11-15", startDate: "2025-12-10", expectedEnd: "2026-03-10", status: "Completed", progress: 100 },
      { name: "Phulwari Sharif village road", type: "Road", place: 6, scheme: "PMGSY (sample)", amount: 11000000, contractor: "Demo Constructions Ltd", sanctionDate: "2026-11-05", startDate: "2027-02-01", expectedEnd: "2027-08-31", status: "Planned", progress: 0 },
      { name: "Digha ghat approach road", type: "Road", place: 11, scheme: "State Plan Fund", amount: 24000000, contractor: "Sample Infra Pvt Ltd", sanctionDate: "2026-07-18", startDate: "2026-09-01", expectedEnd: "2027-03-31", status: "Ongoing", progress: 30 },
      { name: "Anisabad culvert repair", type: "Drain", place: 13, scheme: "Municipal Fund", amount: 4000000, contractor: "Demo Civil Works", sanctionDate: "2026-08-01", startDate: "2026-09-10", expectedEnd: "2026-12-05", status: "Ongoing", progress: 85 },
    ];
    await Work.create(
      W.map((w) => ({
        name: w.name,
        type: w.type,
        description: "Demo data for presentation. Real data can be imported from government sources later.",
        place: P[w.place][0],
        lat: P[w.place][1] - 0.002,
        lng: P[w.place][2] + 0.002,
        district: "Patna",
        panchayat: P[w.place][0],
        scheme: w.scheme,
        amount: w.amount,
        contractor: w.contractor,
        sanctionDate: new Date(w.sanctionDate),
        startDate: new Date(w.startDate),
        expectedEnd: new Date(w.expectedEnd),
        status: w.status,
        progress: w.progress,
      }))
    );

    await News.create([
      { title: "Drainage cleaning drive starts in Rajendra Nagar", body: "The municipality has started cleaning the main drain. Residents are requested to avoid throwing waste in drains.", authorName: official.name, isOfficial: true, postedBy: official._id, extraSupport: 20 },
      { title: "Free health check-up camp this Sunday", body: "A free health check-up and blood donation camp will be held at the community hall near Boring Road, 9 AM to 2 PM.", authorName: official.name, isOfficial: true, postedBy: official._id, extraSupport: 34 },
      { title: "Potholes on Boring Road causing traffic jams", body: "Many commuters are facing long jams every evening because of damaged road patches. Residents have reported it on JanSetu.", authorName: citizen.name, postedBy: citizen._id, extraSupport: 15 },
      { title: "New LED streetlights installed in Patliputra Colony", body: "Work completed ahead of schedule. Colony residents say the area feels much safer at night.", authorName: citizen.name, postedBy: citizen._id, extraSupport: 27 },
      { title: "Water supply will be low on Tuesday morning", body: "Due to pipeline maintenance, water supply will be affected in Kurji and nearby areas from 6 AM to 10 AM.", authorName: official.name, isOfficial: true, postedBy: official._id, extraSupport: 12 },
    ]);

    await Contact.create([
      { type: "other", name: "National Emergency Number", phone: "112", district: "All", note: "Police, fire and ambulance (all emergencies)" },
      { type: "police", name: "Police", phone: "100", district: "All" },
      { type: "fire", name: "Fire Brigade", phone: "101", district: "All" },
      { type: "ambulance", name: "Ambulance", phone: "102", district: "All" },
      { type: "ambulance", name: "Emergency Ambulance", phone: "108", district: "All" },
      { type: "other", name: "Women Helpline", phone: "181", district: "All" },
      { type: "other", name: "Child Helpline", phone: "1098", district: "All" },
    ]);

    return NextResponse.json({
      ok: true,
      message: "Demo data loaded",
      accounts: [
        { role: "citizen", email: "citizen@jansetu.test", password: "Demo@123" },
        { role: "official", email: "official@jansetu.test", password: "Demo@123" },
        { role: "admin", email: "admin@jansetu.test", password: "Demo@123" },
      ],
    });
  } catch (e) {
    return err(e.message || "Server error", 500);
  }
}
