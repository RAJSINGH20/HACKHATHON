import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  Phone, Mail, MapPin, Menu, ArrowLeft,
  ShieldCheck, User, Landmark, Users, ClipboardList,
  BarChart3, Plus, Pencil, Trash2, X,
} from "lucide-react";


// ---- Content -------------------------------------------------------------

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "controller", label: "Controller" },
  { id: "contact", label: "Contact" },
];

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=700&q=80",
  "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=700&q=80",
];

const ABOUT_STRIP = [
  { src: "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=500&q=80", caption: "Soil testing camps" },
  { src: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=500&q=80", caption: "Irrigation support" },
  { src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=500&q=80", caption: "Harvest season" },
  { src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=500&q=80", caption: "Equipment rental" },
  { src: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=500&q=80", caption: "Mandi delivery slots" },
  { src: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=500&q=80", caption: "Village outreach" },
];

const CONTROLLERS = [
  {
    key: "admin",
    title: "Admin Control",
    desc: "Manage farmer records, approve slot requests, and oversee field officers.",
    icon: ShieldCheck,
  },
  {
    key: "farmer",
    title: "Farmer Control",
    desc: "Book service slots, track requests, and update your farm profile.",
    icon: Users,
  },
  {
    key: "govt",
    title: "Govt Control",
    desc: "Monitor scheme rollout, review reports, and approve camp locations.",
    icon: Landmark,
  },
];

const ADMIN_AADHAAR_PHONE = "7384302670";
const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const API_URL = `${BACKEND_URL}/api/aadhaar/check`;

// ---- Controller pages ------------------------------------------------------

const ControllerHeader = ({ title, subtitle, icon: Icon, onBack }) => (
  <div className="bg-green-900 px-6 py-10">
    <div className="max-w-6xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-green-200 text-sm mb-6 hover:text-white"
      >
        <ArrowLeft size={16} /> Back to dashboard
      </button>
      <div className="flex items-center gap-4">
        <div className="bg-green-800 p-3 rounded-xl">
          <Icon size={28} className="text-amber-400" />
        </div>
        <div>
          <h1 className="font-serif text-3xl text-stone-50">{title}</h1>
          <p className="text-green-200 text-sm mt-1">{subtitle}</p>
        </div>
      </div>
    </div>
  </div>
);

const StatCard = ({ label, value, icon: Icon }) => (
  <div className="bg-white rounded-xl p-5 border border-stone-200">
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm text-stone-500">{label}</span>
      <Icon size={18} className="text-green-700" />
    </div>
    <p className="text-2xl font-bold text-green-900 font-serif">{value}</p>
  </div>
);

const AdminControlPage = ({ onBack, adminToken }) => {
  const [aadhaarRecord, setAadhaarRecord] = useState(null);
  const [aadhaarLoading, setAadhaarLoading] = useState(true);
  const [aadhaarError, setAadhaarError] = useState("");

  useEffect(() => {
    const loadAadhaarRecord = async () => {
      try {
        const { data } = await axios.get(API_URL, {
          params: { phone: ADMIN_AADHAAR_PHONE },
        });

        if (!data.success || !data.registered) {
          setAadhaarError(data.message || "No Aadhaar record found.");
          return;
        }

        setAadhaarRecord(data.data);
      } catch (error) {
        setAadhaarError(
          error.response?.data?.message || "Could not load Aadhaar details."
        );
      } finally {
        setAadhaarLoading(false);
      }
    };

    loadAadhaarRecord();
  }, []);

  return (
    <div className="min-h-screen bg-stone-50">
      <ControllerHeader
        title="Admin Control"
        subtitle="Manage farmers, slots, and field officers"
        icon={ShieldCheck}
        onBack={onBack}
      />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard label="Registered farmers" value="1,284" icon={Users} />
          <StatCard label="Pending slot requests" value="37" icon={ClipboardList} />
          <StatCard label="Active field officers" value="12" icon={ShieldCheck} />
          <StatCard label="Camps this month" value="9" icon={BarChart3} />
        </div>

        <div className="aadhaar-card relative overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-lg mb-6">
          <div className="flex h-1.5">
            <span className="flex-1 bg-orange-500" />
            <span className="flex-1 bg-white" />
            <span className="flex-1 bg-green-700" />
          </div>
          <div className="border-b border-stone-200 px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-orange-500 text-green-800">
                  <ShieldCheck size={23} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-stone-500">Government of India</p>
                  <h3 className="font-serif text-xl text-green-900">Aadhaar identity card</h3>
                </div>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">Verified</span>
            </div>
          </div>

          <div className="relative px-6 py-5">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border-[18px] border-orange-100/70" />
            <p className="relative mb-4 text-sm text-stone-500">Admin record • Phone lookup: {ADMIN_AADHAAR_PHONE}</p>

          {aadhaarLoading && <p className="text-sm text-stone-500">Loading Aadhaar details...</p>}
          {aadhaarError && !aadhaarLoading && (
            <p className="text-sm text-red-600">{aadhaarError}</p>
          )}
          {aadhaarRecord && !aadhaarLoading && (
            <div className="relative grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              <div><span className="text-stone-500">Name</span><p className="font-semibold text-stone-800">{aadhaarRecord.name}</p></div>
              <div><span className="text-stone-500">Aadhaar number</span><p className="font-semibold tracking-wider text-stone-800">{aadhaarRecord.aadhaar_number}</p></div>
              <div><span className="text-stone-500">Date of birth</span><p className="font-semibold text-stone-800">{aadhaarRecord.date_of_birth}</p></div>
              <div><span className="text-stone-500">Gender</span><p className="font-semibold text-stone-800">{aadhaarRecord.gender}</p></div>
              <div><span className="text-stone-500">Mobile</span><p className="font-semibold text-stone-800">{aadhaarRecord.mobile_number}</p></div>
              <div><span className="text-stone-500">Email</span><p className="font-semibold text-stone-800">{aadhaarRecord.email}</p></div>
              <div className="sm:col-span-2 lg:col-span-3">
                <span className="text-stone-500">Address</span>
                <p className="font-semibold leading-relaxed text-stone-800">
                  {aadhaarRecord.address.house_no}, {aadhaarRecord.address.street}, {aadhaarRecord.address.city}, {aadhaarRecord.address.district}, {aadhaarRecord.address.state} - {aadhaarRecord.address.pincode}
                </p>
              </div>
            </div>
          )}
          </div>
          <div className="flex items-center justify-between border-t border-stone-200 px-6 py-3 text-xs text-stone-500">
            <span>Identity record for admin control</span>
            <span className="font-semibold tracking-[0.18em] text-green-800">AADHAAR</span>
          </div>
        </div>

          <PendingFarmerApprovals adminToken={adminToken} />

          <AccountManagement
            title="Admin accounts"
            endpoint={{ list: "get_admins", record: "admin", create: "admin_register" }}
            listKey="admins"
            fields={ADMIN_FIELDS}
          />

        {/* <div className="bg-white rounded-xl border border-stone-200 p-6">
          <h3 className="font-serif text-lg text-green-900 mb-4">Recent slot requests</h3>
          <div className="divide-y divide-stone-100">
            {[
              { name: "Ramesh Kumar", service: "Soil testing", status: "Pending" },
              { name: "Sunita Devi", service: "Equipment rental", status: "Approved" },
              { name: "Anil Yadav", service: "Mandi delivery slot", status: "Pending" },
            ].map((row, i) => (
              <div key={i} className="flex items-center justify-between py-3 text-sm">
                <span className="text-stone-700">{row.name}</span>
                <span className="text-stone-500">{row.service}</span>
                <span className={row.status === "Pending" ? "text-amber-600 font-semibold" : "text-green-700 font-semibold"}>
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </div>
  );
};

const DataMessage = ({ children, retry }) => (
  <div className="rounded-xl border border-stone-200 bg-stone-50 p-6 text-sm text-stone-600">
    <p>{children}</p>
    {retry && <button onClick={retry} className="mt-3 font-semibold text-green-700 hover:underline">Try again</button>}
  </div>
);

const PendingFarmerApprovals = ({ adminToken }) => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadPendingFarmers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await axios.get(
        `${BACKEND_URL}/api/auth/farmers/pending-approval`,
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setFarmers(data.farmers || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load pending farmer registrations.");
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    loadPendingFarmers();
  }, [loadPendingFarmers]);

  const decideFarmer = async (farmer, approvalStatus) => {
    setUpdatingId(farmer._id);
    setError("");
    try {
      await axios.patch(
        `${BACKEND_URL}/api/auth/farmer/${farmer._id}/approval`,
        { approvalStatus },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setFarmers((current) => current.filter((entry) => entry._id !== farmer._id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update farmer approval.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <section className="mt-8 rounded-xl border border-amber-200 bg-white p-6">
      <h3 className="mb-4 font-serif text-lg text-green-900">Pending farmer approvals</h3>
      {loading && <DataMessage>Loading pending registrations...</DataMessage>}
      {!loading && error && <DataMessage retry={loadPendingFarmers}>{error}</DataMessage>}
      {!loading && !error && farmers.length === 0 && <DataMessage>No farmer registrations are waiting for approval.</DataMessage>}
      {!loading && farmers.length > 0 && (
        <div className="divide-y divide-stone-100">
          {farmers.map((farmer) => (
            <div key={farmer._id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="text-sm">
                <p className="font-semibold text-stone-800">{farmer.name}</p>
                <p className="text-stone-500">
                  {farmer.mobile} · {farmer.village}, {farmer.district}, {farmer.state}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={updatingId === farmer._id}
                  onClick={() => decideFarmer(farmer, "approved")}
                  className="rounded-md bg-green-700 px-3 py-2 text-xs font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {updatingId === farmer._id ? "Saving..." : "Approve"}
                </button>
                <button
                  type="button"
                  disabled={updatingId === farmer._id}
                  onClick={() => decideFarmer(farmer, "rejected")}
                  className="rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

const ADMIN_FIELDS = [
  { name: "name", label: "Full name" },
  { name: "email", label: "Email", type: "email" },
  { name: "mobile", label: "Mobile" },
  { name: "department", label: "Department" },
  { name: "adminId", label: "Admin ID" },
];

const GOVT_FIELDS = [
  { name: "name", label: "Full name" },
  { name: "email", label: "Email", type: "email" },
  { name: "mobile", label: "Mobile" },
  { name: "department", label: "Department" },
  { name: "governmentId", label: "Government ID" },
  { name: "office", label: "Office" },
];

const AccountManagement = ({ title, endpoint, listKey, fields }) => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({});
  const [editingAccount, setEditingAccount] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await axios.get(`${BACKEND_URL}/api/auth/${endpoint.list}`);
      setAccounts(data[listKey] || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Could not load ${title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [endpoint.list, listKey, title]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const beginAdd = () => {
    setEditingAccount(null);
    setForm(Object.fromEntries([
      ...fields.map(({ name }) => [name, ""]),
      ["password", ""],
    ]));
    setFormError("");
    setFormOpen(true);
  };

  const beginEdit = (account) => {
    setEditingAccount(account);
    setForm(Object.fromEntries(fields.map(({ name }) => [name, account[name] || ""])));
    setFormError("");
    setFormOpen(true);
  };

  const saveAccount = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingAccount) {
        await axios.put(`${BACKEND_URL}/api/auth/${endpoint.record}/${editingAccount._id}`, form);
      } else {
        await axios.post(`${BACKEND_URL}/api/auth/${endpoint.create}`, form);
      }
      setFormOpen(false);
      await loadAccounts();
    } catch (requestError) {
      setFormError(requestError.response?.data?.message || `Could not save ${title.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async (account) => {
    if (!window.confirm(`Delete ${account.name}'s ${title.toLowerCase()} record? This cannot be undone.`)) {
      return;
    }
    try {
      await axios.delete(`${BACKEND_URL}/api/auth/${endpoint.record}/${account._id}`);
      setAccounts((current) => current.filter((entry) => entry._id !== account._id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Could not delete ${title.toLowerCase()}.`);
    }
  };

  return (
    <section className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-lg text-green-900">{title}</h3>
        <button
          type="button"
          onClick={beginAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
        >
          <Plus size={16} /> Add {title.slice(0, -1).toLowerCase()}
        </button>
      </div>
      {formOpen && (
        <form onSubmit={saveAccount} className="mb-6 rounded-xl border border-green-100 bg-green-50/50 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-semibold text-green-900">
              {editingAccount ? `Edit ${title.slice(0, -1).toLowerCase()}` : `Add ${title.slice(0, -1).toLowerCase()}`}
            </h4>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded p-1 text-stone-500 hover:bg-white">
              <X size={18} />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map(({ name, label, type }) => (
              <label key={name} className="text-sm font-medium text-stone-700">
                {label}
                <input
                  required
                  type={type || "text"}
                  value={form[name] || ""}
                  onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </label>
            ))}
            {!editingAccount && (
              <label className="text-sm font-medium text-stone-700">
                Initial password
                <input
                  required
                  minLength={6}
                  type="password"
                  value={form.password || ""}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </label>
            )}
          </div>
          {formError && <p role="alert" className="mt-3 text-sm text-red-600">{formError}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-stone-700 hover:bg-white">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60">
              {saving ? "Saving..." : editingAccount ? "Save changes" : "Add"}
            </button>
          </div>
        </form>
      )}
      {loading && <DataMessage>Loading records...</DataMessage>}
      {!loading && error && <DataMessage retry={loadAccounts}>{error}</DataMessage>}
      {!loading && !error && accounts.length === 0 && <DataMessage>No records found.</DataMessage>}
      {!loading && !error && accounts.length > 0 && (
        <div className="divide-y divide-stone-100">
          {accounts.map((account) => (
            <div key={account._id} className="grid gap-2 py-4 text-sm md:grid-cols-[repeat(3,minmax(0,1fr))_auto] md:items-center">
              <span className="font-semibold text-stone-800">{account.name}</span>
              <span className="text-stone-500">{account.email}</span>
              <span className="text-stone-500">{account.department}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => beginEdit(account)} aria-label={`Edit ${account.name}`} className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-green-600 hover:text-green-800">
                  <Pencil size={14} /> Edit
                </button>
                <button type="button" onClick={() => deleteAccount(account)} aria-label={`Delete ${account.name}`} className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

const FarmerControlPage = ({ onBack }) => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingFarmer, setEditingFarmer] = useState(null);
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    aadhaar: "",
    village: "",
    district: "",
    state: "",
  });

  const loadFarmers = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await axios.get(`${BACKEND_URL}/api/auth/get_farmer/all`);
      setFarmers(data.farmers || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load farmer records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarmers();
  }, []);

  const openEditForm = (farmer) => {
    setEditingFarmer(farmer);
    setForm({
      name: farmer.name || "",
      mobile: farmer.mobile || "",
      aadhaar: farmer.aadhaar || "",
      village: farmer.village || "",
      district: farmer.district || "",
      state: farmer.state || "",
    });
    setFormError("");
  };

  const handleSaveFarmer = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      await axios.put(
        `${BACKEND_URL}/api/auth/farmer/${editingFarmer._id}`,
        form
      );
      setEditingFarmer(null);
      await loadFarmers();
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message || "Could not save farmer record."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFarmer = async (farmer) => {
    if (!window.confirm(`Delete the farmer record for ${farmer.name}? This cannot be undone.`)) {
      return;
    }

    try {
      await axios.delete(`${BACKEND_URL}/api/auth/farmer/${farmer._id}`);
      setFarmers((currentFarmers) =>
        currentFarmers.filter((currentFarmer) => currentFarmer._id !== farmer._id)
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete farmer record.");
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <ControllerHeader title="Farmer Control" subtitle="Live farmer registrations and profiles" icon={Users} onBack={onBack} />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          <StatCard label="Registered farmers" value={farmers.length} icon={Users} />
          <StatCard label="Districts covered" value={new Set(farmers.map((farmer) => farmer.district)).size} icon={MapPin} />
          <StatCard label="States covered" value={new Set(farmers.map((farmer) => farmer.state)).size} icon={Landmark} />
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-6">
          <h3 className="font-serif text-lg text-green-900 mb-4">Registered farmers</h3>
          {editingFarmer && (
            <form onSubmit={handleSaveFarmer} className="mb-6 rounded-xl border border-green-100 bg-green-50/50 p-4">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-semibold text-green-900">Edit farmer</h4>
                <button
                  type="button"
                  onClick={() => setEditingFarmer(null)}
                  aria-label="Close farmer form"
                  className="rounded p-1 text-stone-500 hover:bg-white"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ["name", "Full name"],
                  ["mobile", "Mobile number"],
                  ["aadhaar", "Aadhaar number"],
                  ["village", "Village"],
                  ["district", "District"],
                  ["state", "State"],
                ].map(([field, label]) => (
                  <label key={field} className="text-sm font-medium text-stone-700">
                    {label}
                    <input
                      required
                      name={field}
                      value={form[field]}
                      onChange={(event) =>
                        setForm((currentForm) => ({
                          ...currentForm,
                          [field]: event.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </label>
                ))}
              </div>
              {formError && <p role="alert" className="mt-3 text-sm text-red-600">{formError}</p>}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingFarmer(null)}
                  className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-stone-700 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          )}
          {loading && <DataMessage>Loading farmer records...</DataMessage>}
          {!loading && error && <DataMessage retry={loadFarmers}>{error}</DataMessage>}
          {!loading && !error && farmers.length === 0 && <DataMessage>No farmer records found.</DataMessage>}
          {!loading && !error && farmers.length > 0 && (
            <div className="divide-y divide-stone-100">
              {farmers.map((farmer) => (
                <div key={farmer._id} className="grid gap-2 py-4 text-sm md:grid-cols-[1fr_1fr_1.5fr_1fr_auto] md:items-center">
                  <span className="font-semibold text-stone-800">{farmer.name}</span>
                  <span className="text-stone-500">{farmer.mobile}</span>
                  <span className="text-stone-500">{farmer.village}, {farmer.district}</span>
                  <span className="text-stone-500">{farmer.state}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(farmer)}
                      aria-label={`Edit ${farmer.name}`}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-green-600 hover:text-green-800"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFarmer(farmer)}
                      aria-label={`Delete ${farmer.name}`}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const GovtControlPage = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-stone-50">
      <ControllerHeader title="Govt Control" subtitle="Live government registrations and offices" icon={Landmark} onBack={onBack} />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <AccountManagement
          title="Government accounts"
          endpoint={{ list: "get_govt", record: "govt", create: "govt_register" }}
          listKey="governmentUsers"
          fields={GOVT_FIELDS}
        />
      </div>
    </div>
  );
};

// ---- Main dashboard --------------------------------------------------------

const AdminDashboard = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState("dashboard"); // dashboard | admin | farmer | govt

  const navigate = useNavigate();
  const { users } = useAuth();

  const scrollTo = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleprofile = () =>{
    navigate("/AdminProfile")
  }

  if (page === "admin") return <AdminControlPage onBack={() => setPage("dashboard")} adminToken={users.admin?.token} />;
  if (page === "farmer") return <FarmerControlPage onBack={() => setPage("dashboard")} />;
  if (page === "govt") return <GovtControlPage onBack={() => setPage("dashboard")} />;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 font-sans">
      <style>{css}</style>

      {/* NAV */}
     {/* NAV */}
<header className="sticky top-0 z-50 bg-stone-50/95 backdrop-blur border-b border-green-800/10">
  <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3.5">

    {/* LOGO */}
    <button
      className="flex items-center gap-2 font-serif text-xl font-bold text-green-900"
      onClick={() => scrollTo("home")}
    >
      <span className="text-2xl">🌾</span>
      <span>Kisaan Setu</span>
    </button>

    {/* DESKTOP NAV */}
    <div className="hidden sm:flex items-center gap-4">

      <nav className="flex gap-1">
        {NAV_LINKS.map((link) => (
          <button
            key={link.id}
            className="px-2 py-2 text-sm text-stone-700 hover:text-green-800"
            onClick={() => scrollTo(link.id)}
          >
            {link.label}
          </button>
        ))}
      </nav>

      {/* PROFILE BUTTON */}
      <button
        onClick={handleprofile}
        className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
      >
        <User size={17} />
        <span>Profile</span>
      </button>

    </div>

    {/* MOBILE MENU */}
    <button
      className="sm:hidden text-green-900"
      onClick={() => setMenuOpen((v) => !v)}
      aria-label="Toggle menu"
    >
      <Menu size={22} />
    </button>
  </div>

  {/* MOBILE NAV */}
  {menuOpen && (
    <div className="sm:hidden flex flex-col border-t border-green-800/10">

      {NAV_LINKS.map((link) => (
        <button
          key={link.id}
          className="text-left px-6 py-3 text-base text-stone-700 border-b border-green-800/10"
          onClick={() => scrollTo(link.id)}
        >
          {link.label}
        </button>
      ))}

      {/* MOBILE PROFILE */}
      <button
        onClick={handleprofile}
        className="flex items-center gap-2 text-left px-6 py-3 text-base text-green-800 font-semibold"
      >
        <User size={19} />
        Profile
      </button>

    </div>
  )}
</header>

      {/* HOME */}
      <section id="home" className="max-w-6xl mx-auto px-6 py-16 md:py-20 flex flex-wrap items-center gap-12">
        <div className="flex-1 min-w-[300px]">
          <p className="text-green-700 text-sm font-semibold mb-3">For farmers, by farmers' side</p>
          <h1 className="font-serif text-4xl md:text-5xl leading-tight text-green-900 mb-5">
            Every field deserves a helping hand.
          </h1>
          <p className="text-lg leading-relaxed text-stone-600 max-w-md mb-7">
            Kisaan Setu connects you to soil testing, equipment rental, and mandi delivery
            slots — booked in minutes, from your own village.
          </p>
          <div className="flex gap-3.5 flex-wrap">
            <button
              className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-md text-sm font-semibold"
              onClick={() => scrollTo("controller")}
            >
              Go to Controller
            </button>
            <button
              className="border-2 border-green-900 text-green-900 px-6 py-3 rounded-md text-sm font-semibold"
              onClick={() => scrollTo("about")}
            >
              Learn more
            </button>
          </div>
        </div>

        <div className="flex-1 min-w-[280px] relative h-80 sm:h-96">
          <img
            src={HERO_IMAGES[0]}
            alt="A farmer tending crops in the field"
            className="absolute top-0 right-0 w-[78%] h-[82%] object-cover rounded-xl shadow-2xl"
          />
          <img
            src={HERO_IMAGES[1]}
            alt="Golden wheat field ready for harvest"
            className="absolute bottom-0 left-0 w-[58%] h-[58%] object-cover rounded-xl border-4 border-stone-50 shadow-xl"
          />
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-16 md:py-20">
        <div className="max-w-2xl mx-auto px-6 text-center mb-10">
          <h2 className="font-serif text-3xl md:text-4xl text-green-900 mb-3.5">
            What we do, season after season
          </h2>
          <p className="text-base leading-relaxed text-stone-600">
            We work with local agriculture offices to bring testing, machinery, and market
            access closer to the farm gate — no long queues, no lost workdays.
          </p>
        </div>

        <div className="marquee-wrap overflow-hidden w-full">
          <div className="marquee-track flex gap-5 w-max px-6">
            {[...ABOUT_STRIP, ...ABOUT_STRIP].map((item, i) => (
              <figure className="m-0 flex-none w-60" key={i}>
                <img
                  src={item.src}
                  alt={item.caption}
                  className="w-60 h-44 object-cover rounded-xl block"
                />
                <figcaption className="text-sm text-stone-600 mt-2">{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CONTROLLER */}
      <section id="controller" className="bg-green-900 px-6 py-16 md:py-20">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h2 className="font-serif text-3xl md:text-4xl text-stone-50 mb-3.5">Controller</h2>
          <p className="text-base leading-relaxed text-green-200">
            Choose your role to open the right control panel.
          </p>
        </div>

        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6">
          {CONTROLLERS.map(({ key, title, desc, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className="text-left bg-stone-50 rounded-xl px-7 py-8 hover:-translate-y-1 hover:shadow-xl transition-transform"
            >
              <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Icon size={22} className="text-green-800" />
              </div>
              <h3 className="font-serif text-xl text-green-900 mb-2">{title}</h3>
              <p className="text-sm leading-relaxed text-stone-600">{desc}</p>
              <span className="inline-block mt-4 text-sm font-semibold text-green-700">
                Open →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* CONTACT / FOOTER */}
      <footer id="contact" className="bg-stone-800 text-stone-100 px-6 pt-14 pb-6">
        <div className="max-w-6xl mx-auto flex gap-12 flex-wrap pb-8 border-b border-stone-100/15">
          <div>
            <div className="flex items-center gap-2 font-serif text-lg font-bold mb-2.5">
              <span className="text-2xl">🌾</span>
              <span>Kisaan Setu</span>
            </div>
            <p className="text-sm text-stone-400 max-w-xs leading-relaxed">
              A farmer services desk run with your local krishi office.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 min-w-[200px]">
            <h4 className="text-xs text-stone-400 font-semibold mb-1">Reach us</h4>
            <a href="tel:18001801551" className="flex items-center gap-2 text-stone-100 no-underline text-sm">
              <Phone size={16} /> 1800-180-1551 (toll-free)
            </a>
            <a href="mailto:help@kisaansetu.in" className="flex items-center gap-2 text-stone-100 no-underline text-sm">
              <Mail size={16} /> help@kisaansetu.in
            </a>
            <span className="flex items-center gap-2 text-stone-100 text-sm">
              <MapPin size={16} /> Krishi Bhawan, Block Office Road
            </span>
          </div>

          <div className="flex flex-col gap-2.5 min-w-[200px]">
            <h4 className="text-xs text-stone-400 font-semibold mb-1">Quick links</h4>
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                className="text-left bg-transparent text-stone-100 text-sm p-0"
                onClick={() => scrollTo(link.id)}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
        <div className="max-w-6xl mx-auto text-xs text-stone-400 mt-5">
          © 2026 Kisaan Setu. Built for the farming community.
        </div>
      </footer>
    </div>
  );
};

const css = `
  .marquee-wrap {
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
    mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  }
  .marquee-track {
    animation: scroll-marquee 34s linear infinite;
  }
  @keyframes scroll-marquee {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  @media (prefers-reduced-motion: reduce) {
    .marquee-track { animation: none; }
  }
`;

export default AdminDashboard;