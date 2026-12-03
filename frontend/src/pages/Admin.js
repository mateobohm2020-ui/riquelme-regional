import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Package,
  ClipboardList,
  Settings as SettingsIcon,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { api, formatARS, getApiError, waNumberIntl } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Monogram } from "../components/Monogram";

const STATUSES = [
  { value: "pendiente", label: "Pendiente" },
  { value: "en-preparacion", label: "En preparación" },
  { value: "despachado", label: "Despachado" },
  { value: "cancelado", label: "Cancelado" },
];

const EMPTY_FORM = {
  name: "",
  category_key: "aceitunas",
  price: "",
  weight: "",
  badge: "",
  image_url: "",
  description: "",
  available: true,
};

const inputCls =
  "w-full rounded-lg border border-gold/25 bg-forest-deep px-4 py-3 text-sm text-cream placeholder:text-emerald-100/30 focus:border-gold/60";

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("admin@donriquelme.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin(email, password);
      toast.success("¡Bienvenido, Don Riquelme!");
    } catch (err) {
      toast.error(getApiError(err));
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6 pb-20 pt-36">
      <motion.form
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        onSubmit={submit}
        data-testid="admin-login-modal"
        className="w-full max-w-sm rounded-2xl border border-gold/30 bg-forest-deep p-8 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
      >
        <Monogram size={64} className="mx-auto mb-5" />
        <h1 className="text-center font-display text-2xl text-cream">Panel de Administración</h1>
        <p className="mt-2 text-center font-mono text-[9px] tracking-[0.3em] text-gold">DON RIQUELME</p>
        <div className="mt-8 flex flex-col gap-3">
          <input
            data-testid="admin-email-input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className={inputCls}
          />
          <input
            data-testid="admin-password-input"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            className={inputCls}
          />
          <button
            data-testid="admin-login-submit-btn"
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-gold py-3.5 font-mono text-[11px] font-bold tracking-[0.2em] text-forest transition-all hover:bg-gold-light disabled:opacity-50"
          >
            {loading ? "INGRESANDO..." : "INGRESAR"}
          </button>
        </div>
      </motion.form>
    </div>
  );
}

function ProductForm({ product, categories, onClose, onSaved }) {
  const [form, setForm] = useState(
    product
      ? { ...EMPTY_FORM, ...product, price: String(product.price) }
      : { ...EMPTY_FORM }
  );
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(product?.id);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target ? e.target.value : e }));

  const submit = async (e) => {
    e.preventDefault();
    const price = parseFloat(form.price);
    if (!form.name.trim()) return toast.error("El nombre es obligatorio");
    if (isNaN(price) || price <= 0) return toast.error("Ingresá un precio válido");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category_key: form.category_key,
        price,
        weight: form.weight || "",
        badge: form.badge || "",
        image_url: form.image_url || "",
        description: form.description || "",
        available: form.available,
      };
      if (isEdit) await api.put(`/products/${product.id}`, payload);
      else await api.post("/products", payload);
      toast.success(isEdit ? "Producto actualizado" : "Producto agregado");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(getApiError(err));
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <form
        data-testid="admin-product-form"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gold/35 bg-forest-panel p-7"
      >
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-display text-xl text-cream">{isEdit ? "Editar producto" : "Nuevo producto"}</h3>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-gold" aria-label="Cerrar">
            <X size={14} />
          </button>
        </div>
        <div className="flex flex-col gap-3">
          <input data-testid="admin-product-name-input" className={inputCls} placeholder="Nombre del producto" value={form.name} onChange={set("name")} />
          <select data-testid="admin-product-category-select" className={inputCls} value={form.category_key} onChange={set("category_key")}>
            {categories.map((c) => (
              <option key={c.key} value={c.key} className="bg-forest-deep">{c.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input data-testid="admin-product-price-input" className={inputCls} placeholder="Precio ARS" type="number" min="1" step="1" value={form.price} onChange={set("price")} />
            <input data-testid="admin-product-weight-input" className={inputCls} placeholder="Peso / formato" value={form.weight} onChange={set("weight")} />
          </div>
          <input data-testid="admin-product-badge-input" className={inputCls} placeholder="Etiqueta (ej: Bestseller)" value={form.badge} onChange={set("badge")} />
          <input data-testid="admin-product-image-input" className={inputCls} placeholder="URL de la foto del producto" value={form.image_url} onChange={set("image")} />
          {form.image_url && <img src={form.image_url} alt="Vista previa" className="h-32 w-full rounded-lg object-cover" />}
          <textarea data-testid="admin-product-description-input" className={`${inputCls} resize-none`} rows={3} placeholder="Descripción" value={form.description} onChange={set("description")} />
          <label className="flex items-center gap-3 text-sm text-emerald-100/70">
            <input data-testid="admin-product-available-switch" type="checkbox" checked={form.available} onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))} className="h-4 w-4 accent-[#C6A24D]" />
            Disponible a la venta
          </label>
          <button data-testid="admin-product-save-btn" type="submit" disabled={saving} className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-mono text-[11px] font-bold tracking-[0.2em] text-forest hover:bg-gold-light disabled:opacity-50">
            <Save size={14} /> {saving ? "GUARDANDO..." : "GUARDAR PRODUCTO"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ProductsTab({ categories }) {
  const [products, setProducts] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [priceDrafts, setPriceDrafts] = useState({});

  const load = () => api.get("/products").then(({ data }) => setProducts(data)).catch(() => setProducts([]));
  useEffect(() => {
    load();
  }, []);

  const savePrice = async (p) => {
    const draft = priceDrafts[p.id];
    const price = parseFloat(draft);
    if (draft === undefined || isNaN(price) || price <= 0) {
      toast.error("Ingresá un precio válido");
      return;
    }
    try {
      await api.put(`/products/${p.id}`, { ...p, price });
      toast.success("Precio actualizado");
      setPriceDrafts((d) => {
        const copy = { ...d };
        delete copy[p.id];
        return copy;
      });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const toggleAvailable = async (p) => {
    try {
      await api.put(`/products/${p.id}`, { ...p, available: !p.available });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.name}" del catálogo?`)) return;
    try {
      await api.delete(`/products/${p.id}`);
      toast.success("Producto eliminado");
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl text-cream">Catálogo</h2>
        <button
          data-testid="admin-add-product-btn"
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-mono text-[10px] font-bold tracking-[0.15em] text-forest hover:bg-gold-light"
        >
          <Plus size={14} /> NUEVO PRODUCTO
        </button>
      </div>

      {products === null ? (
        <div className="py-16 text-center font-mono text-xs text-emerald-100/50">Cargando productos...</div>
      ) : (
        <div className="flex flex-col gap-3" data-testid="admin-product-table">
          {products.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-gold/15 bg-forest-deep p-4" data-testid={`admin-product-row-${p.id}`}>
              <img src={p.image_url} alt={p.name} className="h-14 w-14 rounded-lg object-cover" />
              <div className="min-w-[160px] flex-1">
                <p className="text-sm text-cream">{p.name}</p>
                <p className="font-mono text-[9px] tracking-[0.2em] text-gold/80">{p.category_key.toUpperCase()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-emerald-100/50">$</span>
                <input
                  data-testid={`admin-price-input-${p.id}`}
                  type="number"
                  min="1"
                  value={priceDrafts[p.id] ?? String(p.price)}
                  onChange={(e) => setPriceDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                  className="w-24 rounded-lg border border-gold/25 bg-forest px-3 py-2 text-sm text-cream focus:border-gold/60"
                />
                <button
                  data-testid={`admin-update-price-btn-${p.id}`}
                  onClick={() => savePrice(p)}
                  disabled={priceDrafts[p.id] === undefined}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-gold hover:bg-gold hover:text-forest disabled:opacity-30"
                  aria-label={`Guardar precio de ${p.name}`}
                >
                  <Save size={13} />
                </button>
              </div>
              <label className="flex items-center gap-2 font-mono text-[9px] tracking-[0.15em] text-emerald-100/60">
                <input
                  data-testid={`admin-available-toggle-${p.id}`}
                  type="checkbox"
                  checked={p.available}
                  onChange={() => toggleAvailable(p)}
                  className="h-4 w-4 accent-[#C6A24D]"
                />
                EN VENTA
              </label>
              <div className="flex items-center gap-2">
                <button
                  data-testid={`admin-edit-product-btn-${p.id}`}
                  onClick={() => setEditing(p)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-gold hover:bg-gold hover:text-forest"
                  aria-label={`Editar ${p.name}`}
                >
                  <Pencil size={13} />
                </button>
                <button
                  data-testid={`admin-delete-product-btn-${p.id}`}
                  onClick={() => remove(p)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-chili/50 text-chili hover:bg-chili hover:text-cream"
                  aria-label={`Eliminar ${p.name}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showForm || editing) && (
        <ProductForm
          product={editing}
          categories={categories}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={load}
        />
      )}
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState(null);

  const load = () => api.get("/orders").then(({ data }) => setOrders(data)).catch(() => setOrders([]));
  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (o, status) => {
    try {
      await api.put(`/orders/${o.id}`, { status });
      toast.success("Estado del pedido actualizado");
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (orders === null) return <div className="py-16 text-center font-mono text-xs text-emerald-100/50">Cargando pedidos...</div>;

  return (
    <div>
      <h2 className="mb-6 font-display text-2xl text-cream" data-testid="admin-orders-heading">Pedidos recibidos</h2>
      {orders.length === 0 ? (
        <div className="rounded-xl border border-gold/15 bg-forest-deep py-16 text-center" data-testid="admin-orders-empty">
          <p className="font-display text-lg text-cream/80">Todavía no hay pedidos</p>
          <p className="mt-2 text-xs text-emerald-100/50">
            Cada pedido confirmado por WhatsApp queda registrado acá con su estado.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4" data-testid="admin-orders-list">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-gold/15 bg-forest-deep p-5" data-testid={`admin-order-row-${o.id}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-cream">
                    {o.customer_name || "Sin nombre"} <span className="text-emerald-100/40">· {o.customer_address || "Sin dirección"}</span>
                  </p>
                  <p className="font-mono text-[9px] tracking-[0.2em] text-emerald-100/40">
                    {new Date(o.created_at).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg text-gold-light">{formatARS(o.total)}</span>
                  <select
                    data-testid={`admin-order-status-select-${o.id}`}
                    value={o.status}
                    onChange={(e) => changeStatus(o, e.target.value)}
                    className="rounded-lg border border-gold/30 bg-forest px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-gold"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value} className="bg-forest-deep">{s.label.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>
              <ul className="flex flex-col gap-1 border-t border-gold/10 pt-3">
                {o.items.map((it, idx) => (
                  <li key={idx} className="flex justify-between font-mono text-[11px] text-emerald-100/70">
                    <span>{it.quantity} x {it.name}</span>
                    <span>{formatARS(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
              {o.notes && <p className="mt-3 border-t border-gold/10 pt-3 text-xs italic text-emerald-100/50">Notas: {o.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsTab() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/settings").then(({ data }) => setForm({ whatsapp_number: data.whatsapp_number, logo_url: data.logo_url, announcement: data.announcement })).catch(() => {});
  }, []);

  if (!form) return <div className="py-16 text-center font-mono text-xs text-emerald-100/50">Cargando ajustes...</div>;

  const save = async () => {
    setSaving(true);
    try {
      await api.put("/settings", form);
      toast.success("Ajustes guardados");
    } catch (err) {
      toast.error(getApiError(err));
    }
    setSaving(false);
  };

  return (
    <div className="max-w-xl">
      <h2 className="mb-6 font-display text-2xl text-cream">Configuración</h2>
      <div className="flex flex-col gap-4 rounded-xl border border-gold/15 bg-forest-deep p-6" data-testid="admin-settings-form">
        <label className="flex flex-col gap-2">
          <span className="font-mono text-[10px] tracking-[0.2em] text-gold">NÚMERO DE WHATSAPP</span>
          <input data-testid="admin-settings-whatsapp-input" className={inputCls} value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} />
          <span className="font-mono text-[9px] text-emerald-100/40">LOS PEDIDOS SE ENVIARÁN AL +{waNumberIntl(form.whatsapp_number)}</span>
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-mono text-[10px] tracking-[0.2em] text-gold">URL DEL LOGO (OPCIONAL)</span>
          <input data-testid="admin-settings-logo-input" className={inputCls} placeholder="Pegá acá la URL de tu logo cuando lo tengas" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} />
          <span className="font-mono text-[9px] text-emerald-100/40">SI QUEDA VACÍO SE USA EL SELLO "DR" PROVISORIO</span>
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-mono text-[10px] tracking-[0.2em] text-gold">CINTILLO SUPERIOR</span>
          <input data-testid="admin-settings-announcement-input" className={inputCls} value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} />
        </label>
        <button data-testid="admin-settings-save-btn" onClick={save} disabled={saving} className="mt-1 flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-mono text-[11px] font-bold tracking-[0.2em] text-forest hover:bg-gold-light disabled:opacity-50">
          <Save size={14} /> {saving ? "GUARDANDO..." : "GUARDAR AJUSTES"}
        </button>
      </div>
    </div>
  );
}

function AdminPanel({ onLogout }) {
  const [tab, setTab] = useState("productos");
  const [categories, setCategories] = useState([]);
  const user = useAuth().user;

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const TABS = [
    { key: "productos", label: "PRODUCTOS", icon: Package },
    { key: "pedidos", label: "PEDIDOS", icon: ClipboardList },
    { key: "ajustes", label: "AJUSTES", icon: SettingsIcon },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-36">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-gold/20 pb-6">
        <div className="flex items-center gap-4">
          <Monogram size={48} />
          <div>
            <h1 className="font-display text-2xl text-cream">Panel de Administración</h1>
            <p className="font-mono text-[9px] tracking-[0.3em] text-gold">{user?.email?.toUpperCase()}</p>
          </div>
        </div>
        <button
          data-testid="admin-logout-btn"
          onClick={onLogout}
          className="flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 font-mono text-[10px] tracking-[0.2em] text-gold hover:bg-gold hover:text-forest"
        >
          <LogOut size={13} /> SALIR
        </button>
      </div>

      <div className="mb-8 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            data-testid={`admin-tab-${t.key}`}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-full border px-5 py-2.5 font-mono text-[10px] tracking-[0.15em] transition-all ${
              tab === t.key ? "border-gold bg-gold font-bold text-forest" : "border-gold/30 text-emerald-100/70 hover:border-gold/60 hover:text-gold"
            }`}
          >
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "productos" && <ProductsTab categories={categories} />}
      {tab === "pedidos" && <OrdersTab />}
      {tab === "ajustes" && <SettingsTab />}
    </div>
  );
}

export default function Admin() {
  const { user, login, logout } = useAuth();

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold/30 border-t-gold" data-testid="admin-loading-spinner" />
      </div>
    );
  }
  if (!user) return <AdminLogin onLogin={login} />;
  return <AdminPanel onLogout={logout} />;
}
