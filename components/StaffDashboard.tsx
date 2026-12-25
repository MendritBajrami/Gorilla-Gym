"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ClipboardList,
  Dumbbell,
  LogOut,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { business } from "@/lib/data";

type Role = "trainer" | "manager" | "cleaner" | "owner";
type StaffUser = {
  id: number;
  full_name: string;
  email: string;
  role: Role | "member";
  fitness_id: string;
  phone?: string;
  plan_name?: string;
  days_left?: number;
  ends_on?: string;
};
type MembershipRequest = {
  id: number;
  request_type: string;
  plan_name: string;
  duration_days: number;
  price_eur: number;
  status: string;
  created_at: string;
  member_name: string;
  member_email: string;
  fitness_id: string;
  requested_by_name?: string;
  prospect_name?: string;
  prospect_email?: string;
  prospect_personal_id?: string;
};
type Application = {
  id: string;
  role: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  status: string;
  created_at: string;
};
type Assignment = {
  trainer_id: number;
  trainer_name: string;
  member_id: number;
  member_name: string;
  fitness_id: string;
};
type Tab = "overview" | "members" | "requests" | "careers" | "team";

const roleLabel = (role: string, sq: boolean) =>
  role === "owner"
    ? sq ? "Pronari" : "Owner"
    : role === "manager"
      ? sq ? "Menaxher" : "Manager"
      : role === "trainer"
        ? sq ? "Trajner" : "Trainer"
        : role === "cleaner"
          ? sq ? "Mirëmbajtës" : "Cleaner"
          : sq ? "Anëtar" : "Member";

export default function StaffDashboard() {
  const router = useRouter();
  const [lang, setLang] = useState<"sq" | "en">("sq");
  const sq = lang === "sq";
  const [user, setUser] = useState<StaffUser | null>(null);
  const [members, setMembers] = useState<StaffUser[]>([]);
  const [allUsers, setAllUsers] = useState<StaffUser[]>([]);
  const [trainers, setTrainers] = useState<StaffUser[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [requests, setRequests] = useState<MembershipRequest[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [memberId, setMemberId] = useState("");
  const [gender, setGender] = useState<"women" | "men">("women");
  const [duration, setDuration] = useState(30);
  const [requestType, setRequestType] = useState("new");
  const [note, setNote] = useState("");
  const [prospectName, setProspectName] = useState("");
  const [prospectEmail, setProspectEmail] = useState("");
  const [prospectPersonalId, setProspectPersonalId] = useState("");
  const [trainerId, setTrainerId] = useState("");
  const [assignedMember, setAssignedMember] = useState("");
  const [staffAccountId, setStaffAccountId] = useState("");
  const [staffRole, setStaffRole] = useState<"manager" | "trainer" | "cleaner">("trainer");
  const [search, setSearch] = useState("");
  const plans = business.prices[gender];
  const selectedPlan = useMemo(() => plans.find((plan) => plan.days === duration), [duration, plans]);
  const filteredMembers = members.filter((member) =>
    `${member.full_name} ${member.email} ${member.fitness_id}`.toLowerCase().includes(search.toLowerCase()),
  );

  const load = useCallback(async () => {
    const me = await fetch("/api/me", { cache: "no-store" });
    if (me.status === 401) {
      router.replace("/staff/login");
      return;
    }
    const meBody = await me.json() as { user?: StaffUser; error?: string };
    if (!me.ok || !meBody.user) {
      throw new Error(meBody.error || (sq ? "Nuk u ngarkua llogaria." : "Account could not be loaded."));
    }
    const current = meBody.user;
    if (!(current.role === "trainer" || current.role === "manager" || current.role === "cleaner" || current.role === "owner")) {
      router.replace("/profile");
      return;
    }
    setUser(current);

    if (current.role === "cleaner") {
      setMembers([]);
      setRequests([]);
      return;
    }

    const [memberResponse, requestResponse] = await Promise.all([
      fetch("/api/staff/members", { cache: "no-store" }),
      fetch("/api/membership-requests", { cache: "no-store" }),
    ]);
    if (!memberResponse.ok || !requestResponse.ok) {
      throw new Error(sq ? "Të dhënat e panelit nuk u ngarkuan." : "Dashboard data could not be loaded.");
    }
    setMembers((await memberResponse.json() as { members: StaffUser[] }).members);
    setRequests((await requestResponse.json() as { requests: MembershipRequest[] }).requests);

    if (current.role === "manager" || current.role === "owner") {
      const [jobsResponse, teamResponse, assignmentsResponse] = await Promise.all([
        fetch("/api/staff/jobs", { cache: "no-store" }),
        fetch("/api/staff/team", { cache: "no-store" }),
        fetch("/api/staff/assignments", { cache: "no-store" }),
      ]);
      if (jobsResponse.ok) {
        setApplications((await jobsResponse.json() as { applications: Application[] }).applications);
      }
      if (teamResponse.ok) {
        setTrainers((await teamResponse.json() as { trainers: StaffUser[] }).trainers);
      }
      if (assignmentsResponse.ok) {
        setAssignments((await assignmentsResponse.json() as { assignments: Assignment[] }).assignments);
      }
    }
    if (current.role === "owner") {
      const res = await fetch("/api/staff/users", { cache: "no-store" });
      if (res.ok) setAllUsers((await res.json() as { users: StaffUser[] }).users);
    }
  }, [router, sq]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load().catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : (sq ? "Gabim." : "Something went wrong.")),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load, sq]);

  const act = async (url: string, method: string, body?: Record<string, unknown>) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || (sq ? "Kërkesa dështoi." : "Request failed."));
      setMessage(sq ? "U ruajt me sukses." : "Saved successfully.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (sq ? "Kërkesa dështoi." : "Request failed."));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await authClient.signOut();
    router.replace("/");
  };

  const submitMembershipRequest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPlan) return;
    void act("/api/membership-requests", "POST", {
      memberId: requestType === "new" ? undefined : Number(memberId),
      requestType,
      gender,
      durationDays: duration,
      note,
      prospectName: requestType === "new" ? prospectName : undefined,
      prospectEmail: requestType === "new" ? prospectEmail : undefined,
      prospectPersonalId: requestType === "new" ? prospectPersonalId : undefined,
    });
  };

  const submitAssignment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void act("/api/staff/assignments", "POST", { trainerId: Number(trainerId), memberId: Number(assignedMember) });
  };

  const submitStaff = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void act("/api/staff/roles", "PATCH", { userId: Number(staffAccountId), role: staffRole });
  };

  const dates = (value: string) =>
    new Intl.DateTimeFormat(sq ? "sq-XK" : "en-GB", { dateStyle: "medium" }).format(new Date(value));

  const nav: Array<[Tab, string, typeof Users]> = [
    ["overview", sq ? "Përmbledhje" : "Overview", ClipboardList],
    ["members", sq ? "Anëtarët" : "Members", Users],
    ["requests", sq ? "Kërkesat" : "Requests", ShieldCheck],
    ["careers", sq ? "Aplikimet" : "Applications", BriefcaseBusiness],
    ["team", user?.role === "owner" ? (sq ? "Staffi" : "Staff") : (sq ? "Ekipi" : "Team"), Dumbbell],
  ];

  if (!user) return <main className="portal-shell"><p role="status">{error || (sq ? "Po hapet paneli..." : "Loading dashboard...")}</p></main>;

  const pendingCount = requests.filter((item) => item.status === "pending").length;
  const visibleNav = nav.filter(([key]) => {
    if (user.role === "cleaner") return key === "overview";
    if (key === "careers") return user.role === "manager" || user.role === "owner";
    if (key === "team") return user.role === "manager" || user.role === "owner";
    return true;
  });

  return (
    <main className="portal-shell staff-shell">
      <header className="portal-header">
        <Link className="brand" href="/" aria-label="Gorilla Gym">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <div className="portal-actions">
          <span className="staff-user-name">{user.full_name} · {roleLabel(user.role, sq)}</span>
          <div className="lang-switch" aria-label="Choose language">
            <button onClick={() => setLang("sq")} aria-pressed={sq}>SQ</button>
            <span>/</span>
            <button onClick={() => setLang("en")} aria-pressed={!sq}>EN</button>
          </div>
          <button className="portal-signout" onClick={signOut}><LogOut size={15} />{sq ? "Dil" : "Sign out"}</button>
        </div>
      </header>

      <div className="portal-content">
        <div className="portal-title">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" />GORILLA GYM · STAFF</span>
            <h1>{sq ? "Paneli i ekipit" : "Team dashboard"}<span className="teal-dot">.</span></h1>
            <p>{sq ? "Menaxho anëtarët, kërkesat dhe aplikimet sipas rolit tënd." : "Manage members, requests and applications according to your role."}</p>
          </div>
          <Link className="text-link" href="/">{sq ? "Faqja kryesore" : "Home page"}<ArrowRight size={15} /></Link>
        </div>

        <nav className="staff-tabs" aria-label={sq ? "Paneli i ekipit" : "Staff dashboard"}>
          {visibleNav.map(([key, label, Icon]) => (
            <button className={tab === key ? "active" : ""} key={key} onClick={() => setTab(key)}>
              <Icon size={16} />{label}
              {key === "requests" && pendingCount > 0 && <span>{pendingCount}</span>}
            </button>
          ))}
        </nav>

        {message && <p className="portal-message" role="status">{message}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        {tab === "overview" && (
          <>
            {user.role !== "cleaner" && (
              <div className="staff-stats">
                <article><Users size={18} /><strong>{members.length}</strong><span>{sq ? "Anëtarë" : "Members"}</span></article>
                <article><ShieldCheck size={18} /><strong>{pendingCount}</strong><span>{sq ? "Kërkesa në pritje" : "Pending requests"}</span></article>
                {(user.role === "owner" || user.role === "manager") && (
                  <article><BriefcaseBusiness size={18} /><strong>{applications.length}</strong><span>{sq ? "Aplikime pune" : "Job applications"}</span></article>
                )}
              </div>
            )}
            <section className="portal-panel staff-note">
              <h2>{user.role === "cleaner"
                ? (sq ? "Roli i mirëmbajtjes" : "Maintenance role")
                : user.role === "owner"
                  ? (sq ? "Miratimi përfundimtar" : "Final approval")
                  : (sq ? "Rrjedha e kërkesave" : "Request workflow")}</h2>
              <p>
                {user.role === "cleaner"
                  ? (sq
                    ? "Kjo llogari është për mirëmbajtje dhe nuk ka qasje te të dhënat e anëtarëve ose veprimet e ekipit."
                    : "This account is for maintenance and has no access to member data or staff actions.")
                  : user.role === "owner"
                    ? sq
                      ? "Vetëm llogaria e pronarit mund të miratojë ose refuzojë kërkesat e anëtarësisë. Miratimi regjistron planin dhe datat në profilin e anëtarit."
                      : "Only the owner account can approve or reject membership requests. Approval records the plan and dates on the member profile."
                    : sq
                      ? "Trajnerët dhe menaxherët dërgojnë kërkesa te pronari. Trajnerët shohin vetëm anëtarët e caktuar; menaxherët shohin të gjithë anëtarët."
                      : "Trainers and managers send requests to the owner. Trainers see assigned members only; managers see all members."}
              </p>
            </section>
          </>
        )}

        {tab === "members" && (
          <div className="staff-layout">
            <section className="portal-panel">
              <div className="portal-panel-title"><Users size={18} /><h2>{sq ? "Lista e anëtarëve" : "Member list"}</h2></div>
              <input
                className="staff-search"
                placeholder={sq ? "Kërko emër, email ose ID..." : "Search name, email or ID..."}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <div className="staff-table-wrap">
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>{sq ? "Anëtari" : "Member"}</th>
                      <th>Fitness ID</th>
                      <th>{sq ? "Plani" : "Plan"}</th>
                      <th>{sq ? "Ditë" : "Days"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr key={member.id}>
                        <td><strong>{member.full_name || "—"}</strong><small>{member.email}</small></td>
                        <td>{member.fitness_id}</td>
                        <td>{member.plan_name || "—"}</td>
                        <td>{member.days_left ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="portal-panel">
              <div className="portal-panel-title"><ShieldCheck size={18} /><h2>{sq ? "Dërgo kërkesë anëtarësie" : "Submit membership request"}</h2></div>
              <form className="portal-form" onSubmit={submitMembershipRequest}>
                <label>
                  {sq ? "Lloji i kërkesës" : "Request type"}
                  <select value={requestType} onChange={(event) => setRequestType(event.target.value)}>
                    <option value="new">{sq ? "Anëtar i ri" : "New member"}</option>
                    <option value="renewal">{sq ? "Rinovim" : "Renewal"}</option>
                    <option value="upgrade">{sq ? "Ndryshim plani" : "Plan change"}</option>
                  </select>
                </label>
                {requestType === "new" ? (
                  <>
                    <label>
                      {sq ? "Emri dhe mbiemri" : "Name and surname"}
                      <input required minLength={2} maxLength={100} value={prospectName} onChange={(event) => setProspectName(event.target.value)} />
                    </label>
                    <div className="portal-form-row">
                      <label>
                        Email
                        <input type="email" required maxLength={254} value={prospectEmail} onChange={(event) => setProspectEmail(event.target.value)} />
                      </label>
                      <label>
                        {sq ? "Numri personal / ID" : "Personal ID"}
                        <input required minLength={4} maxLength={30} value={prospectPersonalId} onChange={(event) => setProspectPersonalId(event.target.value)} />
                      </label>
                    </div>
                  </>
                ) : (
                  <label>
                    {sq ? "Zgjidh anëtarin" : "Select a member"}
                    <select required value={memberId} onChange={(event) => setMemberId(event.target.value)}>
                      <option value="">{sq ? "Zgjidh..." : "Select..."}</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.id}>{member.full_name || member.email} · {member.fitness_id}</option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="portal-form-row">
                  <label>
                    {sq ? "Gjinia" : "Gender"}
                    <select value={gender} onChange={(event) => setGender(event.target.value as typeof gender)}>
                      <option value="women">{sq ? "Femra" : "Women"}</option>
                      <option value="men">{sq ? "Meshkuj" : "Men"}</option>
                    </select>
                  </label>
                  <label>
                    {sq ? "Pakoja" : "Package"}
                    <select value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
                      {plans.map((plan) => (
                        <option key={plan.days} value={plan.days}>{plan.days} {sq ? "ditë" : "days"} — {plan.price}€</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>{sq ? "Shënim (opsional)" : "Note (optional)"}<textarea rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></label>
                <button className="button" disabled={busy || (requestType !== "new" && members.length === 0)}>
                  {busy ? "..." : (sq ? "Antarso" : "Submit")}
                  <ArrowRight size={15} />
                </button>
              </form>
            </section>
          </div>
        )}

        {tab === "requests" && (
          <section className="portal-panel">
            <div className="portal-panel-title"><ShieldCheck size={18} /><h2>{sq ? "Kërkesat për anëtarësi" : "Membership requests"}</h2></div>
            <div className="staff-list">
              {requests.map((item) => (
                <article className="staff-request" key={item.id}>
                  <div>
                    <div className="staff-request-top">
                      <span className={`request-pill ${item.status}`}>
                        {item.status === "pending" ? (sq ? "Në pritje" : "Pending") : item.status === "approved" ? (sq ? "Miratuar" : "Approved") : (sq ? "Refuzuar" : "Rejected")}
                      </span>
                      <small>#{item.id} · {dates(item.created_at)}</small>
                    </div>
                    <h3>{item.prospect_name || item.member_name || item.member_email}</h3>
                    <p>
                      {item.fitness_id ? `${item.fitness_id} · ` : ""}{item.plan_name} · {item.price_eur}€
                      {item.prospect_personal_id && user.role === "owner" && (
                        <> · {sq ? "ID personale" : "Personal ID"}: {item.prospect_personal_id}</>
                      )}
                    </p>
                    {(item.prospect_email || item.member_email) && <p><small>{item.prospect_email || item.member_email}</small></p>}
                    {item.requested_by_name && <small>{sq ? "Dërguar nga" : "Requested by"}: {item.requested_by_name}</small>}
                  </div>
                  {user.role === "owner" && item.status === "pending" && (
                    <div className="staff-request-actions">
                      <button aria-label={sq ? "Mirato kërkesën" : "Approve request"} onClick={() => void act(`/api/staff/requests/${item.id}`, "PATCH", { action: "approve" })} disabled={busy}>
                        <Check size={16} />{sq ? "Mirato" : "Approve"}
                      </button>
                      <button aria-label={sq ? "Refuzo kërkesën" : "Reject request"} onClick={() => void act(`/api/staff/requests/${item.id}`, "PATCH", { action: "reject" })} disabled={busy}>
                        <X size={16} />{sq ? "Refuzo" : "Reject"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
              {!requests.length && <p className="portal-empty">{sq ? "Nuk ka kërkesa." : "No requests yet."}</p>}
            </div>
          </section>
        )}

        {tab === "careers" && (user.role === "manager" || user.role === "owner") && (
          <section className="portal-panel">
            <div className="portal-panel-title"><BriefcaseBusiness size={18} /><h2>{sq ? "Aplikimet për punë" : "Job applications"}</h2></div>
            <div className="staff-list">
              {applications.map((application) => (
                <article className="staff-request" key={application.id}>
                  <div>
                    <div className="staff-request-top">
                      <span className={`request-pill ${application.status}`}>{application.status}</span>
                      <small>{dates(application.created_at)}</small>
                    </div>
                    <h3>
                      {application.full_name} · {application.role === "cleaner" ? (sq ? "Mirëmbajtje" : "Cleaner") : application.role === "trainer" ? (sq ? "Trajner" : "Trainer") : (sq ? "Recepsion" : "Receptionist")}
                    </h3>
                    <p>{application.email} · {application.phone} · {application.city}</p>
                    <p className="application-experience">{application.experience}</p>
                    <a className="text-link" href={`/api/staff/jobs/${application.id}/cv`} target="_blank" rel="noreferrer">
                      {sq ? "Hap CV-në" : "Open CV"}<ArrowRight size={15} />
                    </a>
                  </div>
                  <label className="application-status-select">
                    {sq ? "Statusi" : "Status"}
                    <select value={application.status} onChange={(event) => void act("/api/staff/jobs", "PATCH", { id: application.id, status: event.target.value })}>
                      <option value="new">new</option>
                      <option value="reviewing">reviewing</option>
                      <option value="accepted">accepted</option>
                      <option value="rejected">rejected</option>
                    </select>
                  </label>
                </article>
              ))}
              {!applications.length && <p className="portal-empty">{sq ? "Nuk ka aplikime të reja." : "No new applications."}</p>}
            </div>
          </section>
        )}

        {tab === "team" && (user.role === "manager" || user.role === "owner") && (
          <div className="staff-layout">
            {user.role === "owner" && (
              <section className="portal-panel staff-category-panel" style={{ gridColumn: "1 / -1" }}>
                <div className="portal-panel-title"><Users size={18} /><h2>{sq ? "Stafi sipas kategorive" : "Staff by category"}</h2></div>
                <p className="staff-section-hint">{sq ? "Llogaritë e stafit shfaqen këtu sipas rolit." : "Staff accounts are grouped here by role."}</p>
                <div className="staff-category-grid">
                  {(["manager", "trainer", "cleaner"] as const).map((role) => {
                    const categoryUsers = allUsers.filter((account) => account.role === role);
                    return (
                      <section className="staff-category" key={role} aria-label={roleLabel(role, sq)}>
                        <h3>{roleLabel(role, sq)} <span>{categoryUsers.length}</span></h3>
                        {categoryUsers.length ? categoryUsers.map((account) => (
                          <div className="staff-role-row" key={account.id}>
                            <div><strong>{account.full_name || account.email}</strong><small>{account.email}</small></div>
                          </div>
                        )) : <p className="portal-empty">{sq ? "Nuk ka staf në këtë kategori." : "No staff in this category."}</p>}
                      </section>
                    );
                  })}
                </div>
              </section>
            )}
            <section className="portal-panel">
              <div className="portal-panel-title"><Dumbbell size={18} /><h2>{sq ? "Cakto trajner te anëtari" : "Assign a trainer"}</h2></div>
              <form className="portal-form" onSubmit={submitAssignment}>
                <label>
                  {sq ? "Trajneri" : "Trainer"}
                  <select required value={trainerId} onChange={(event) => setTrainerId(event.target.value)}>
                    <option value="">{sq ? "Zgjidh..." : "Select..."}</option>
                    {trainers.map((trainer) => (
                      <option key={trainer.id} value={trainer.id}>{trainer.full_name} · {trainer.email}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {sq ? "Anëtari" : "Member"}
                  <select required value={assignedMember} onChange={(event) => setAssignedMember(event.target.value)}>
                    <option value="">{sq ? "Zgjidh..." : "Select..."}</option>
                    {members.map((member) => (
                      <option key={member.id} value={member.id}>{member.full_name || member.email} · {member.fitness_id}</option>
                    ))}
                  </select>
                </label>
                <button className="button" disabled={busy || !trainers.length}>
                  {sq ? "Ruaj caktimin" : "Save assignment"}<ArrowRight size={15} />
                </button>
              </form>
              <div className="assignment-list">
                <h3>{sq ? "Caktimet aktuale" : "Current assignments"}</h3>
                {assignments.length ? assignments.map((assignment) => (
                  <div className="assignment-row" key={`${assignment.trainer_id}-${assignment.member_id}`}>
                    <span>{assignment.trainer_name} → {assignment.member_name} <small>{assignment.fitness_id}</small></span>
                    <button
                      aria-label={sq ? "Hiq caktimin" : "Remove assignment"}
                      onClick={() => void act(`/api/staff/assignments?trainerId=${assignment.trainer_id}&memberId=${assignment.member_id}`, "DELETE")}
                      disabled={busy}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )) : <p className="portal-empty">{sq ? "Nuk ka caktime." : "No assignments yet."}</p>}
              </div>
            </section>

            {user.role === "owner" && (
              <section className="portal-panel">
                <div className="portal-panel-title"><Users size={18} /><h2>{sq ? "Shto staf" : "Add staff"}</h2></div>
                <p className="staff-section-hint">
                  {sq
                    ? "Zgjidh një llogari ekzistuese të anëtarit dhe caktoja rolin e stafit. Llogaria duhet të regjistrohet para caktimit."
                    : "Choose an existing member account and assign a staff role. The account must register before it can be assigned."}
                </p>
                <form className="portal-form" onSubmit={submitStaff}>
                  <label>
                    {sq ? "Llogaria" : "Account"}
                    <select required value={staffAccountId} onChange={(event) => setStaffAccountId(event.target.value)}>
                      <option value="">{sq ? "Zgjidh anëtarin..." : "Select a member..."}</option>
                      {allUsers.filter((account) => account.role === "member").map((account) => (
                        <option key={account.id} value={account.id}>{account.full_name || account.email} · {account.email}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {sq ? "Kategoria e stafit" : "Staff category"}
                    <select value={staffRole} onChange={(event) => setStaffRole(event.target.value as typeof staffRole)}>
                      <option value="manager">{roleLabel("manager", sq)}</option>
                      <option value="trainer">{roleLabel("trainer", sq)}</option>
                      <option value="cleaner">{roleLabel("cleaner", sq)}</option>
                    </select>
                  </label>
                  <button className="button" disabled={busy || !staffAccountId}>
                    {sq ? "Shto në staf" : "Add to staff"}<ArrowRight size={15} />
                  </button>
                </form>
                <h3 className="staff-accounts-heading">{sq ? "Ndrysho rolin e llogarisë" : "Change account role"}</h3>
                <div className="staff-list">
                  {allUsers.map((account) => (
                    <div className="staff-role-row" key={account.id}>
                      <div><strong>{account.full_name || account.email}</strong><small>{account.email}</small></div>
                      <select
                        aria-label={`${sq ? "Roli për" : "Role for"} ${account.email}`}
                        value={account.role}
                        disabled={account.role === "owner" || account.email.toLowerCase() === user.email.toLowerCase()}
                        onChange={(event) => void act("/api/staff/roles", "PATCH", { userId: account.id, role: event.target.value })}
                      >
                        <option value="member">{sq ? "Anëtar" : "Member"}</option>
                        <option value="trainer">{sq ? "Trajner" : "Trainer"}</option>
                        <option value="manager">{sq ? "Menaxher" : "Manager"}</option>
                        <option value="cleaner">{sq ? "Mirëmbajtës" : "Cleaner"}</option>
                      </select>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}


