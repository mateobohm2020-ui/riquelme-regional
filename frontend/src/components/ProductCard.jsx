import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { formatARS } from "../lib/api";
import { useCart } from "../context/CartContext";

export const ProductCard = ({ product, index = 0 }) => {
  const { addProduct } = useCart();
  const unavailable = product.available === false;

  const handleAdd = () => {
    if (unavailable) return;
    addProduct(product);
    toast.success(`${product.name} agregado a tu pedido`);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      data-testid={`product-card-${product.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-gold/25 bg-gradient-to-b from-forest-card1 to-forest-card2 transition-all duration-300 hover:border-gold-light/70 hover:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-transparent to-transparent" />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full border border-gold/50 bg-forest/80 px-3 py-1 font-mono text-[9px] tracking-[0.2em] text-gold backdrop-blur-sm">
            {product.badge.toUpperCase()}
          </span>
        )}
        {unavailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-forest/70 backdrop-blur-[2px]">
            <span className="rounded-full border border-chili/60 bg-forest px-4 py-1.5 font-mono text-[10px] tracking-[0.25em] text-chili">
              SIN STOCK
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        {product.weight && (
          <span className="font-mono text-[10px] tracking-[0.18em] text-emerald-200/60">{product.weight.toUpperCase()}</span>
        )}
        <h3 className="font-display text-lg leading-snug text-cream">{product.name}</h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-emerald-100/60">{product.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span data-testid={`product-price-${product.id}`} className="font-display text-xl text-gold-light">
            {formatARS(product.price)}
          </span>
          <button
            data-testid={`product-add-to-cart-btn-${product.id}`}
            onClick={handleAdd}
            disabled={unavailable}
            className="flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.15em] text-forest transition-all hover:bg-gold-light hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={13} /> AGREGAR
          </button>
        </div>
      </div>
    </motion.article>
  );
};
