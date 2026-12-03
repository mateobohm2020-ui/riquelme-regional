import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SearchX } from "lucide-react";
import { api } from "../lib/api";
import { ProductCard } from "../components/ProductCard";

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const activeCat = params.get("cat") || "all";
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
    api.get("/products").then(({ data }) => setProducts(data)).catch(() => setProducts([]));
  }, []);

  const setCategory = (key) => {
    if (key === "all") setParams({}, { replace: true });
    else setParams({ cat: key }, { replace: true });
  };

  const tabs = useMemo(
    () => [
      { key: "all", name: "TODOS LOS PRODUCTOS" },
      ...categories.map((c) => ({ key: c.key, name: c.name })),
    ],
    [categories]
  );

  const filtered = useMemo(() => {
    if (!products) return null;
    let list = activeCat === "all" ? products : products.filter((p) => p.category_key === activeCat);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q));
    return list;
  }, [products, activeCat, search]);

  const countFor = (key) =>
    !products ? 0 : key === "all" ? products.length : products.filter((p) => p.category_key === key).length;

  return (
    <div className="mx-auto max-w-7xl px-6 pt-36 pb-24 lg:pt-44">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mb-12"
      >
        <p className="mb-4 font-mono text-[10px] tracking-[0.3em] text-gold">CATÁLOGO</p>
        <h1 data-testid="catalogo-title" className="font-display text-4xl sm:text-5xl lg:text-6xl text-cream">
          Nuestros <span className="italic text-gold-light">productos</span>
        </h1>
        <p className="mt-4 max-w-lg text-sm sm:text-base text-emerald-100/70">
          Aceitunas, dulces artesanales, picles y conservas. Elegí, sumá a tu pedido y confirmalo por WhatsApp.
        </p>
      </motion.div>

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" data-testid="category-tabs">
          {tabs.map((t) => (
            <button
              key={t.key}
              data-testid={`category-tab-${t.key === "all" ? "all" : t.key}`}
              onClick={() => setCategory(t.key)}
              className={`rounded-full border px-5 py-2.5 font-mono text-[10px] tracking-[0.15em] transition-all ${
                activeCat === t.key
                  ? "border-gold bg-gold text-forest font-bold"
                  : "border-gold/30 text-emerald-100/70 hover:border-gold/60 hover:text-gold"
              }`}
            >
              {t.name} <span className="opacity-60">({countFor(t.key)})</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold/70" />
          <input
            data-testid="catalog-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            className="w-full rounded-full border border-gold/25 bg-forest-deep py-3 pl-11 pr-4 text-sm text-cream placeholder:text-emerald-100/35 focus:border-gold/60"
          />
        </div>
      </div>

      {filtered === null ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-xl border border-gold/15 bg-forest-deep/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center" data-testid="catalogo-empty-state">
          <SearchX size={40} className="text-gold/50" />
          <p className="font-display text-xl text-cream/85">No encontramos ese producto</p>
          <p className="max-w-xs text-xs text-emerald-100/50">
            Probá con otra búsqueda o mirá todo el catálogo con la pestaña "TODOS LOS PRODUCTOS".
          </p>
        </div>
      ) : (
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="product-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
