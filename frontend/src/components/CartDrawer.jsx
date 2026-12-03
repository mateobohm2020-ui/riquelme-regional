import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, MessageCircle, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { api, formatARS, getApiError, useSettings, waNumberIntl } from "../lib/api";
import { useCart } from "../context/CartContext";

export const CartDrawer = () => {
  const { items, isOpen, setIsOpen, inc, dec, remove, clear, total } = useCart();
  const settings = useSettings();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);

  const intlNumber = waNumberIntl(settings?.whatsapp_number);

  const buildMessage = () => {
    const lines = items.map((i) => `• ${i.qty} x ${i.name} (${formatARS(i.price * i.qty)})`).join("\n");
    return `Hola Don Riquelme! Quisiera encargar los siguientes productos regionales:\n\n${lines}\n\n*Total Estimado: ${formatARS(total)}*\n\nNombre de contacto: ${name || "-"}\nDirección / Ciudad: ${address || "-"}\nNotas: ${notes || "-"}`;
  };

  const submit = async () => {
    if (!items.length) {
      toast.error("Tu pedido está vacío");
      return;
    }
    setSending(true);
    try {
      await api.post("/orders", {
        items: items.map((i) => ({ product_id: i.id, name: i.name, price: i.price, quantity: i.qty })),
        customer_name: name,
        customer_address: address,
        notes,
      });
      window.open(`https://wa.me/${intlNumber}?text=${encodeURIComponent(buildMessage())}`, "_blank");
      toast.success("¡Pedido enviado! Abrimos WhatsApp para que lo confirmes.");
      clear();
      setIsOpen(false);
    } catch (e) {
      toast.error(getApiError(e));
    }
    setSending(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            data-testid="cart-drawer"
            className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col border-l border-gold/25 bg-forest-panel"
          >
            <div className="flex items-center justify-between border-b border-gold/20 px-6 py-5">
              <div>
                <h2 className="font-display text-2xl text-cream">Mi Pedido</h2>
                <p className="font-mono text-[10px] tracking-[0.25em] text-gold">DON RIQUELME · WHATSAPP</p>
              </div>
              <button
                data-testid="cart-close-btn"
                onClick={() => setIsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-forest transition-all"
                aria-label="Cerrar"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <ShoppingBag size={44} className="text-gold/40" />
                  <p className="font-display text-lg text-cream/80">Tu pedido está vacío</p>
                  <p className="max-w-[240px] text-xs text-emerald-100/50">
                    Explorá el catálogo y sumá aceitunas, dulces y conservas artesanales.
                  </p>
                  <Link
                    to="/catalogo"
                    data-testid="cart-empty-catalog-link"
                    onClick={() => setIsOpen(false)}
                    className="rounded-full border border-gold px-6 py-2.5 font-mono text-[10px] tracking-[0.2em] text-gold hover:bg-gold hover:text-forest transition-all"
                  >
                    VER PRODUCTOS
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  {items.map((i) => (
                    <li key={i.id} className="flex gap-3 rounded-lg border border-gold/15 bg-forest-deep p-3">
                      <img src={i.image_url} alt={i.name} className="h-16 w-16 rounded-md object-cover" />
                      <div className="flex flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs leading-snug text-cream">{i.name}</span>
                          <button
                            data-testid={`cart-item-remove-${i.id}`}
                            onClick={() => remove(i.id)}
                            className="text-emerald-100/40 hover:text-chili transition-colors"
                            aria-label={`Quitar ${i.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full border border-gold/30 px-1">
                            <button data-testid={`cart-item-decrement-${i.id}`} onClick={() => dec(i.id)} className="px-1.5 py-1 text-gold" aria-label="Menos">
                              <Minus size={12} />
                            </button>
                            <span data-testid={`cart-item-qty-${i.id}`} className="min-w-4 text-center font-mono text-xs text-cream">{i.qty}</span>
                            <button data-testid={`cart-item-increment-${i.id}`} onClick={() => inc(i.id)} className="px-1.5 py-1 text-gold" aria-label="Más">
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="font-display text-sm text-gold-light">{formatARS(i.price * i.qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-gold/20 px-6 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.25em] text-emerald-100/60">TOTAL ESTIMADO</span>
                  <span data-testid="cart-total-price" className="font-display text-2xl text-gold-light">{formatARS(total)}</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  <input
                    data-testid="cart-customer-name-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="rounded-lg border border-gold/25 bg-forest-deep px-4 py-3 text-sm text-cream placeholder:text-emerald-100/30 focus:border-gold/60"
                  />
                  <input
                    data-testid="cart-customer-city-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Dirección / Ciudad"
                    className="rounded-lg border border-gold/25 bg-forest-deep px-4 py-3 text-sm text-cream placeholder:text-emerald-100/30 focus:border-gold/60"
                  />
                  <textarea
                    data-testid="cart-customer-notes-input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notas (opcional)"
                    rows={2}
                    className="resize-none rounded-lg border border-gold/25 bg-forest-deep px-4 py-3 text-sm text-cream placeholder:text-emerald-100/30 focus:border-gold/60"
                  />
                  <button
                    data-testid="cart-whatsapp-submit-btn"
                    onClick={submit}
                    disabled={sending}
                    className="flex items-center justify-center gap-2.5 rounded-full bg-wa px-6 py-4 font-mono text-xs font-bold tracking-[0.15em] text-forest transition-all hover:brightness-110 hover:scale-[1.02] disabled:opacity-50"
                  >
                    <MessageCircle size={16} />
                    {sending ? "ENVIANDO..." : "CONFIRMAR PEDIDO POR WHATSAPP"}
                  </button>
                  <p className="text-center font-mono text-[9px] tracking-[0.15em] text-emerald-100/40">
                    SE ENVÍA AL {intlNumber ? `+${intlNumber}` : "264 453-8202"}
                  </p>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
