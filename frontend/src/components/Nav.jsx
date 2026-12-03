import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Monogram } from "./Monogram";
import { useCart } from "../context/CartContext";
import { useSettings } from "../lib/api";

const LINKS = [
  { to: "/catalogo", label: "CATÁLOGO", testid: "nav-link-catalog" },
  { to: "/catalogo?cat=aceitunas", label: "ACEITUNAS", testid: "nav-link-aceitunas" },
  { to: "/catalogo?cat=dulces-artesanales", label: "DULCES", testid: "nav-link-dulces" },
  { to: "/catalogo?cat=picles-conservas", label: "CONSERVAS", testid: "nav-link-conservas" },
];

export const Nav = () => {
  const [open, setOpen] = useState(false);
  const { count, setIsOpen } = useCart();
  const settings = useSettings();
  const location = useLocation();

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-gold text-forest overflow-hidden" data-testid="announcement-ribbon">
        <p className="whitespace-nowrap py-1.5 text-center font-mono text-[10px] sm:text-[11px] tracking-[0.18em] px-4 truncate">
          {settings?.announcement || "PRODUCTOS REGIONALES DON RIQUELME"}
        </p>
      </div>
      <nav className="glass-header border-b border-gold/20 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
          <Link to="/" data-testid="header-brand-logo" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="Logo Don Riquelme" className="h-11 w-11 rounded-full object-cover ring-1 ring-gold/50" />
            ) : (
              <Monogram size={44} />
            )}
            <span className="leading-tight">
              <span className="block font-cinzel text-sm sm:text-base font-700 tracking-[0.14em] text-cream">DON RIQUELME</span>
              <span className="block font-mono text-[9px] tracking-[0.3em] text-gold">PRODUCTOS REGIONALES</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                data-testid={l.testid}
                className="font-mono text-[11px] tracking-[0.22em] text-cream/70 transition-colors hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              data-testid="nav-cart-trigger"
              onClick={() => setIsOpen(true)}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold transition-all hover:bg-gold hover:text-forest"
              aria-label="Abrir mi pedido"
            >
              <ShoppingBag size={18} />
              {count > 0 && (
                <span data-testid="nav-cart-count" className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 font-mono text-[10px] font-bold text-forest">
                  {count}
                </span>
              )}
            </button>
            <button
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menú"
              data-testid="nav-mobile-toggle"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-gold/15 lg:hidden"
            >
              <div className="flex flex-col gap-1 px-6 py-4">
                {LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    data-testid={`${l.testid}-mobile`}
                    onClick={() => setOpen(false)}
                    className="py-2.5 font-mono text-xs tracking-[0.22em] text-cream/80 hover:text-gold"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
