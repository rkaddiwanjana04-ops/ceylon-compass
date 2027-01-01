import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Lock,
  Plus,
  Pencil,
  Trash2,
  Download,
  RotateCcw,
  Search,
  Check,
  MapPin,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { MONTHS, VIBES } from "../utils/recommender";
import { DEFAULT_SETTINGS } from "../utils/store";

const EMPTY_PLACE = {
  name: "",
  region: "Hill Country",
  coordinates: [6.9497, 80.7891],
  best_months: [1, 2, 3, 4, 12],
  vibe_tags: ["Hill Country"],
  estimated_hours: 3,
  entry_fee_usd: 0,
  description: "",
  image: "",
  hidden_gem_pair: { name: "", coordinates: [6.95, 80.79], entry_fee_usd: 0 },
};

const REGIONS = [
  "Colombo & West Coast",
  "West Coast",
  "North",
  "North West",
  "East Coast",
  "Cultural Triangle",
  "Wildlife",
  "Hill Country",
  "South Coast",
];

export default function AdminModal({
  open,
  onClose,
  places,
  onUpdatePlaces,
  onResetPlaces,
  settings,
  onUpdateSettings,
  onResetSettings,
  wishlistCount,
  savedTripsCount,
  showToast,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [tab, setTab] = useState("places");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // place object or "new"
  const [form, setForm] = useState(EMPTY_PLACE);
  const [siteForm, setSiteForm] = useState(settings);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return places.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q)
    );
  }, [places, query]);

  const handleUnlock = (e) => {
    e.preventDefault();
    const expected = settings.adminPin || DEFAULT_SETTINGS.adminPin;
    if (pinInput.trim() === expected) {
      setUnlocked(true);
      setPinError("");
      setSiteForm(settings);
    } else {
      setPinError("Incorrect PIN. Default demo PIN is ceylon2027");
    }
  };

  const startNew = () => {
    setForm({ ...EMPTY_PLACE, id: Math.max(0, ...places.map((p) => p.id)) + 1 });
    setEditing("new");
  };

  const startEdit = (p) => {
    setForm({
      ...p,
      coordinates: [...(p.coordinates || [7.5, 80.7])],
      best_months: [...(p.best_months || [1, 2, 3])],
      vibe_tags: [...(p.vibe_tags || ["Culture"])],
      hidden_gem_pair: { ...(p.hidden_gem_pair || { name: "", coordinates: p.coordinates, entry_fee_usd: 0 }) },
    });
    setEditing(p.id);
  };

  const savePlaceForm = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const cleaned = {
      ...form,
      name: form.name.trim(),
      entry_fee_usd: Number(form.entry_fee_usd) || 0,
      estimated_hours: Number(form.estimated_hours) || 2,
      coordinates: [Number(form.coordinates[0]) || 7.5, Number(form.coordinates[1]) || 80.7],
      hidden_gem_pair: {
        name: form.hidden_gem_pair?.name?.trim() || `${form.name.trim()} Viewpoint`,
        coordinates: form.coordinates.map(Number),
        entry_fee_usd: Number(form.hidden_gem_pair?.entry_fee_usd) || 0,
      },
    };
    const next =
      editing === "new"
        ? [cleaned, ...places]
        : places.map((p) => (p.id === editing ? cleaned : p));
    onUpdatePlaces(next);
    setEditing(null);
    showToast(editing === "new" ? `Added ${cleaned.name}!` : `Updated ${cleaned.name}!`);
  };

  const deletePlace = (p) => {
    if (!window.confirm(`Delete "${p.name}" from Ceylon Compass?`)) return;
    onUpdatePlaces(places.filter((x) => x.id !== p.id));
    showToast(`Deleted ${p.name}`);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(places, null, 1)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "places.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported places.json!");
  };

  const saveSite = (e) => {
    e.preventDefault();
    onUpdateSettings({
      ...siteForm,
      usdToLkr: Number(siteForm.usdToLkr) || 300,
    });
    showToast("Website settings updated live! ✨");
  };

  const toggleMonth = (m) => {
    setForm((f) => ({
      ...f,
      best_months: f.best_months.includes(m)
        ? f.best_months.filter((x) => x !== m)
        : [...f.best_months, m].sort((a, b) => a - b),
    }));
  };

  const toggleVibe = (v) => {
    setForm((f) => {
      const has = f.vibe_tags.includes(v);
      const next = has ? f.vibe_tags.filter((x) => x !== v) : [...f.vibe_tags, v];
      return { ...f, vibe_tags: next.length ? next : [v] };
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-emer-deep via-emer to-lagoon px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <LayoutDashboard size={18} />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold leading-tight">
                    Ceylon Compass Admin
                  </h2>
                  <p className="text-[11px] text-emerald-100/80">
                    Live editor for destinations, photos, pricing & site content
                  </p>
                </div>
              </div>
              <button
                aria-label="Close admin"
                onClick={onClose}
                className="rounded-full p-1.5 transition hover:bg-white/20"
              >
                <X size={20} />
              </button>
            </div>

            {!unlocked ? (
              <form onSubmit={handleUnlock} className="mx-auto w-full max-w-sm space-y-4 p-8 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 text-gold-deep dark:text-gold">
                  <Lock size={26} />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold">Admin Access</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Enter your admin PIN to manage places & live site content.
                    <br />
                    Demo PIN: <code className="rounded bg-slate-200 px-1.5 py-0.5 font-bold dark:bg-white/10">ceylon2027</code>
                  </p>
                </div>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter Admin PIN"
                  className="field text-center tracking-widest"
                  autoFocus
                />
                {pinError && <p className="text-xs font-semibold text-coral">{pinError}</p>}
                <button className="btn w-full">Unlock Admin Panel</button>
              </form>
            ) : (
              <div className="flex flex-1 flex-col overflow-hidden">
                {/* Tabs & Stats */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/60 px-6 py-3 dark:border-white/10 dark:bg-white/[0.02]">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setTab("places");
                        setEditing(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        tab === "places"
                          ? "bg-emer text-white dark:bg-gold"
                          : "text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10"
                      }`}
                    >
                      <MapPin size={14} /> Places ({places.length})
                    </button>
                    <button
                      onClick={() => setTab("settings")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        tab === "settings"
                          ? "bg-emer text-white dark:bg-gold"
                          : "text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10"
                      }`}
                    >
                      <Settings size={14} /> Site Content
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-full bg-lagoon/10 px-2.5 py-1 text-lagoon dark:text-lagoon-bright">
                      Wishlist: {wishlistCount}
                    </span>
                    <span className="rounded-full bg-gold/15 px-2.5 py-1 text-gold-deep dark:text-gold">
                      Saved Trips: {savedTripsCount}
                    </span>
                    <button onClick={exportJson} className="btn-ghost !px-3 !py-1.5 !text-xs">
                      <Download size={13} /> Export JSON
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6">
                  {tab === "places" && !editing && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative flex-1 min-w-[200px]">
                          <Search
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search places to edit..."
                            className="field !py-2 !pl-9 !text-xs"
                          />
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm("Reset all places back to original default 65 places?")) {
                              onResetPlaces();
                              showToast("Places reset to default");
                            }
                          }}
                          className="btn-ghost !text-xs"
                        >
                          <RotateCcw size={13} /> Reset defaults
                        </button>
                        <button onClick={startNew} className="btn !py-2 !text-xs">
                          <Plus size={14} /> Add place
                        </button>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {filtered.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.04]"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              onError={(e) => (e.currentTarget.style.opacity = "0.2")}
                              className="h-14 w-16 shrink-0 rounded-xl bg-emer/20 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold">{p.name}</p>
                              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {p.region} · {p.entry_fee_usd ? `$${p.entry_fee_usd}` : "Free"}
                              </p>
                            </div>
                            <button
                              aria-label={`Edit ${p.name}`}
                              onClick={() => startEdit(p)}
                              className="rounded-lg p-2 text-lagoon hover:bg-lagoon/10 dark:text-gold"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              aria-label={`Delete ${p.name}`}
                              onClick={() => deletePlace(p)}
                              className="rounded-lg p-2 text-coral hover:bg-coral/10"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {tab === "places" && editing && (
                    <form onSubmit={savePlaceForm} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl font-bold">
                          {editing === "new" ? "Add New Destination" : `Edit: ${form.name}`}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="btn-ghost !text-xs"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Place Name *
                          <input
                            required
                            className="field mt-1"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Region
                          <select
                            className="field mt-1"
                            value={form.region}
                            onChange={(e) => setForm({ ...form, region: e.target.value })}
                          >
                            {REGIONS.map((r) => (
                              <option key={r}>{r}</option>
                            ))}
                          </select>
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Entry Fee (USD)
                          <input
                            type="number"
                            min="0"
                            className="field mt-1"
                            value={form.entry_fee_usd}
                            onChange={(e) => setForm({ ...form, entry_fee_usd: e.target.value })}
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Estimated Hours
                          <input
                            type="number"
                            min="1"
                            max="24"
                            className="field mt-1"
                            value={form.estimated_hours}
                            onChange={(e) => setForm({ ...form, estimated_hours: e.target.value })}
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Latitude
                          <input
                            type="number"
                            step="any"
                            className="field mt-1"
                            value={form.coordinates[0]}
                            onChange={(e) =>
                              setForm({ ...form, coordinates: [e.target.value, form.coordinates[1]] })
                            }
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Longitude
                          <input
                            type="number"
                            step="any"
                            className="field mt-1"
                            value={form.coordinates[1]}
                            onChange={(e) =>
                              setForm({ ...form, coordinates: [form.coordinates[0], e.target.value] })
                            }
                          />
                        </label>
                      </div>

                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Photo URL (https://...)
                        <input
                          className="field mt-1"
                          value={form.image}
                          onChange={(e) => setForm({ ...form, image: e.target.value })}
                          placeholder="https://upload.wikimedia.org/..."
                        />
                      </label>

                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Description
                        <textarea
                          rows={2}
                          className="field mt-1"
                          value={form.description}
                          onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Hidden Gem Alternative Name
                          <input
                            className="field mt-1"
                            value={form.hidden_gem_pair?.name || ""}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                hidden_gem_pair: { ...form.hidden_gem_pair, name: e.target.value },
                              })
                            }
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Hidden Gem Entry Fee (USD)
                          <input
                            type="number"
                            min="0"
                            className="field mt-1"
                            value={form.hidden_gem_pair?.entry_fee_usd || 0}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                hidden_gem_pair: {
                                  ...form.hidden_gem_pair,
                                  entry_fee_usd: e.target.value,
                                },
                              })
                            }
                          />
                        </label>
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                          Vibe Tags
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {VIBES.map((v) => {
                            const active = form.vibe_tags.includes(v);
                            return (
                              <button
                                key={v}
                                type="button"
                                onClick={() => toggleVibe(v)}
                                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                                  active
                                    ? "bg-lagoon text-white"
                                    : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                }`}
                              >
                                {v}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                          Best Months
                        </p>
                        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
                          {MONTHS.map((m, i) => {
                            const active = form.best_months.includes(i + 1);
                            return (
                              <button
                                key={m}
                                type="button"
                                onClick={() => toggleMonth(i + 1)}
                                className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                                  active
                                    ? "bg-gold text-white"
                                    : "bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                                }`}
                              >
                                {m}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
                        <button type="button" onClick={() => setEditing(null)} className="btn-ghost">
                          Cancel
                        </button>
                        <button type="submit" className="btn">
                          <Check size={15} /> Save destination
                        </button>
                      </div>
                    </form>
                  )}

                  {tab === "settings" && (
                    <form onSubmit={saveSite} className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Hero Title Prefix
                          <input
                            className="field mt-1"
                            value={siteForm.heroTitlePrefix}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, heroTitlePrefix: e.target.value })
                            }
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Highlight Word (Gold/Teal)
                          <input
                            className="field mt-1"
                            value={siteForm.heroTitleHighlight}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, heroTitleHighlight: e.target.value })
                            }
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Hero Title Suffix
                          <input
                            className="field mt-1"
                            value={siteForm.heroTitleSuffix}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, heroTitleSuffix: e.target.value })
                            }
                          />
                        </label>
                      </div>

                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Hero Subtitle
                        <textarea
                          rows={2}
                          className="field mt-1"
                          value={siteForm.heroSubtitle}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, heroSubtitle: e.target.value })
                          }
                        />
                      </label>

                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Footer Tagline
                        <textarea
                          rows={2}
                          className="field mt-1"
                          value={siteForm.footerTagline}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, footerTagline: e.target.value })
                          }
                        />
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          USD to LKR Rate
                          <input
                            type="number"
                            className="field mt-1"
                            value={siteForm.usdToLkr}
                            onChange={(e) => setSiteForm({ ...siteForm, usdToLkr: e.target.value })}
                          />
                        </label>
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          Admin PIN
                          <input
                            className="field mt-1"
                            value={siteForm.adminPin}
                            onChange={(e) => setSiteForm({ ...siteForm, adminPin: e.target.value })}
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            onResetSettings();
                            setSiteForm(DEFAULT_SETTINGS);
                            showToast("Site content reset to default");
                          }}
                          className="btn-ghost !text-xs"
                        >
                          <RotateCcw size={13} /> Reset text defaults
                        </button>
                        <button type="submit" className="btn">
                          <Check size={15} /> Apply live changes
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
