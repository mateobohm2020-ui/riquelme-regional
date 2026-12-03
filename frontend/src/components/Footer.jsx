import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Monogram } from "./Monogram";
import { useSettings, waNumberIntl } from "../lib/api";

export const Footer = () => {
  const settings = useSettings();
  const intl = waNumberIntl(settings?.whatsapp_number);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-gold/20 bg-forest-deep">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="Logo Don Riquelme" className="h-12 w-12 rounded-full object-cover ring-1 ring-gold/50" />
            ) : (
              <Monogram size={48} />
            )}
            <div>
              <p className="font-cinzel text-base tracking-[0.14em] text-cream">DON RIQUELME</p>
              <p className="font-mono text-[9px] tracking-[0.3em] text-gold">PRODUCTOS REGIONALES</p>
            </div>
          </div>
          <p className="max-w-xs text-sm italic text-emerald-100/60" data-testid="footer-tagline">
            "Tradición, calidad y sabor en cada producto"
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-[10px] tracking-[0.3em] text-gold">CATÁLOGO</p>
          {[
            { to: "/catalogo?cat=aceitunas", label: "Aceitunas" },
            { to: "/catalogo?cat=dulces-artesanales", label: "Dulces Artesanales" },
            { to: "/catalogo?cat=picles-conservas", label: "Picles y Conservas" },
            { to: "/catalogo", label: "Todos los productos" },
          ].map((l) => (
            <Link key={l.to} to={l.to} className="text-sm text-emerald-100/70 transition-colors hover:text-gold">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-[10px] tracking-[0.3em] text-gold">CONTACTO</p>
          <a
            href={`https://wa.me/${intl}`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-whatsapp-link"
            className="flex items-center gap-2 text-sm text-emerald-100/70 transition-colors hover:text-wa"
          >
            <MessageCircle size={15} /> +54 9 264 453-8202
          </a>
          <p className="text-sm text-emerald-100/70">San Juan, República Argentina</p>
          <Link to="/admin" data-testid="admin-access-btn" className="mt-2 w-fit font-mono text-[10px] tracking-[0.25em] text-gold/50 underline-offset-4 hover:text-gold hover:underline">
            ADMINISTRACIÓN
          </Link>
        </div>
      </div>

      <div className="pointer-events-none select-none px-2 text-center" aria-hidden="true">
        <span className="font-display text-[13vw] leading-[0.85] text-outline-gold opacity-40">DON RIQUELME</span>
      </div>

      <div className="border-t border-gold/10 py-5 text-center">
        <p className="font-mono text-[9px] tracking-[0.25em] text-emerald-100/40">
          © {year} PRODUCTOS REGIONALES DON RIQUELME
        </p>
      </div>
    </footer>
  );
};
