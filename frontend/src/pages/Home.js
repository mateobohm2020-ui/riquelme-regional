import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, MessageCircle, Sprout, Flame, PackageCheck } from "lucide-react";
import { api, useSettings, waNumberIntl } from "../lib/api";
import { useCart } from "../context/CartContext";
import { Marquee } from "../components/Marquee";
import { Monogram } from "../components/Monogram";

const HERO_IMG =
  "https://images.unsplash.com/photo-1652282565092-874e3a9c67b1?crop=entropy&cs=srgb&fm=jpg&q=85";
const STORY_IMG =
  "https://images.unsplash.com/photo-1571094444461-b3e0090ce9c3?crop=entropy&cs=srgb&fm=jpg&q=85";

const CAT_IMAGES = {
  aceitunas:
    "https://images.unsplash.com/photo-1634736482829-e2d431eda121?crop=entropy&cs=srgb&fm=jpg&q=85",
  "dulces-artesanales":
    "https://images.unsplash.com/photo-1600626324898-5af3796f6536?crop=entropy&cs=srgb&fm=jpg&q=85",
  "picles-conservas":
    "https://images.unsplash.com/photo-1640348784724-93f7b14d8047?crop=entropy&cs=srgb&fm=jpg&q=85",
};

const lineReveal = {
  hidden: { y: "112%" },
  visible: (i) => ({
    y: "0%",
    transition: { duration: 1.05, ease: [0.16, 1, 0.3, 1], delay: 0.3 + i * 0.16 },
  }),
};

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: d, ease: [0.16, 1, 0.3, 1] },
  }),
};

const PILLARS = [
  {
    icon: Sprout,
    num: "01",
    title: "Cosecha y selección manual",
    text: "Cada fruto se elige a mano en su punto justo de maduración, uno por uno, como se hace desde siempre.",
  },
  {
    icon: Flame,
    num: "02",
    title: "Elaboración artesanal",
    text: "Lotes pequeños, recetas de familia y la paciencia de la cocción lenta en pailas de cobre.",
  },
  {
    icon: PackageCheck,
    num: "03",
    title: "Envasado en origen",
    text: "Frascos de vidrio sellados con la materia prima de nuestra tierra, listos para tu mesa.",
  },
];

function RotatingSeal() {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden="true">
        <defs>
          <path id="seal-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text fill="#C6A24D" fontSize="11" fontFamily="'Space Mono', monospace" letterSpacing="4">
          <textPath href="#seal-circle">TRADICIÓN · CALIDAD · SABOR ·</textPath>
        </text>
      </svg>
      <Monogram size={58} />
    </div>
  );
}

function Hero() {
  const navigate = useNavigate();
  const { setIsOpen } = useCart();
  const frameRef = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 55, damping: 14 });
  const rotateX = useSpring(useTransform(my, [0, 1], [5, -5]), { stiffness: 55, damping: 14 });
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start start", "end start"] });
  const parY = useTransform(scrollYProgress, [0, 1], [0, 110]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };

  return (
    <section
      ref={frameRef}
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
      className="relative flex min-h-screen items-center overflow-hidden pt-32 pb-16 lg:pt-36"
      data-testid="hero-section"
    >
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[540px] w-[540px] rounded-full opacity-25"
        style={{ background: "radial-gradient(circle, rgba(198,162,77,0.35) 0%, transparent 65%)" }}
        aria-hidden="true"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.1}
            className="mb-6 flex items-center gap-3 font-mono text-[10px] sm:text-xs tracking-[0.3em] text-gold"
          >
            <span className="gold-diamond" /> SABORES ARTESANALES DE SAN JUAN <span className="gold-diamond" />
          </motion.p>

          <h1 data-testid="hero-title" className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.06] tracking-tight text-cream">
            {["PRODUCTOS", "REGIONALES"].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span className="block" variants={lineReveal} initial="hidden" animate="visible" custom={i}>
                  {line}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-2">
              <motion.span
                className="block italic text-gold-light"
                variants={lineReveal}
                initial="hidden"
                animate="visible"
                custom={2}
              >
                DON RIQUELME
              </motion.span>
            </span>
          </h1>

          <motion.p
            data-testid="hero-tagline"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.85}
            className="mt-6 max-w-md text-base sm:text-lg leading-relaxed text-emerald-100/80"
          >
            "Tradición, calidad y sabor en cada producto"
          </motion.p>

          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1} className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/catalogo"
              data-testid="hero-cta-ver-productos"
              className="rounded-full bg-gold px-8 py-4 font-mono text-[11px] font-bold tracking-[0.18em] text-forest transition-all hover:bg-gold-light hover:scale-105"
            >
              VER PRODUCTOS
            </Link>
            <button
              data-testid="hero-cta-hacer-pedido"
              onClick={() => setIsOpen(true)}
              className="rounded-full border-2 border-gold px-8 py-4 font-mono text-[11px] font-bold tracking-[0.18em] text-cream transition-all hover:bg-gold/10 hover:scale-105"
            >
              HACER MI PEDIDO
            </button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1.15}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-emerald-100/50"
          >
            <span className="flex items-center gap-2"><span className="gold-diamond scale-75" /> ARTESANAL</span>
            <span className="flex items-center gap-2"><span className="gold-diamond scale-75" /> REGIONAL</span>
            <span className="flex items-center gap-2"><span className="gold-diamond scale-75" /> HECHO EN SAN JUAN</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          style={{ perspective: 1000 }}
        >
          <motion.div
            style={{ y: parY, rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative"
            data-testid="hero-image-frame"
          >
            <div className="overflow-hidden rounded-t-[999px] rounded-b-[28px] border-2 border-gold/60 shadow-[0_40px_120px_rgba(0,0,0,0.6),inset_0_0_60px_rgba(0,0,0,0.35)]">
              <img
                src={HERO_IMG}
                alt="Aceitunas regionales Don Riquelme"
                className="aspect-[3/4] w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/50 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-8 -left-6 sm:-left-10 rounded-full border border-gold/30 bg-forest-deep/90 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.6)] backdrop-blur-md">
              <RotatingSeal />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function CategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
    api.get("/products").then(({ data }) => setProducts(data)).catch(() => {});
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-6 py-24 lg:py-32">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 font-mono text-[10px] tracking-[0.3em] text-gold">NUESTRAS ESPECIALIDADES</p>
          <h2 data-testid="categories-heading" className="font-display text-2xl sm:text-3xl lg:text-4xl text-cream">
            Tres escuela de sabor,
            <span className="italic text-gold-light"> una misma tierra</span>
          </h2>
        </div>
        <Link
          to="/catalogo"
          data-testid="categories-view-all-link"
          className="group flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-gold hover:text-gold-light"
        >
          VER CATÁLOGO COMPLETO
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {categories.map((cat, i) => {
          const count = products.filter((p) => p.category_key === cat.key).length;
          return (
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to={`/catalogo?cat=${cat.key}`}
                data-testid={`home-category-card-${cat.key}`}
                className="group relative block overflow-hidden rounded-xl border border-gold/25"
              >
                <img
                  src={CAT_IMAGES[cat.key]}
                  alt={cat.name}
                  loading="lazy"
                  className="h-80 w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-mono text-[9px] tracking-[0.3em] text-gold">{String(count).padStart(2, "0")} PRODUCTOS</p>
                  <h3 className="mt-2 flex items-center justify-between font-cinzel text-lg sm:text-xl tracking-[0.08em] text-cream">
                    {cat.name}
                    <ArrowRight size={18} className="text-gold transition-transform duration-300 group-hover:translate-x-1.5" />
                  </h3>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function StorySection() {
  const imgRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: imgRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-40, 40]);

  return (
    <section ref={imgRef} className="border-y border-gold/15 bg-forest-deep">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-2 lg:py-32">
        <div className="relative order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-xl border border-gold/30"
          >
            <motion.img
              style={{ y }}
              src={STORY_IMG}
              alt="Elaboración artesanal Don Riquelme"
              loading="lazy"
              className="aspect-[4/3] w-full scale-110 object-cover"
            />
          </motion.div>
        </div>
        <div className="order-1 lg:order-2">
          <p className="mb-4 font-mono text-[10px] tracking-[0.3em] text-gold">NUESTRA HISTORIA</p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl leading-tight text-cream">
            El secreto está en la <span className="italic text-gold-light">paciencia</span> y en la materia prima
          </h2>
          <p className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-emerald-100/70">
            Somos una casa de productos regionales: aceitunas preparadas con recetas de familia, dulces cocidos a
            fuego lento y conservas envasadas en frascos de vidrio. Cada lote sale de nuestro hogar directo a tu mesa.
          </p>
          <div className="mt-10 flex flex-col gap-7">
            {PILLARS.map((p, i) => (
              <motion.div
                key={p.num}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
                className="flex items-start gap-5"
              >
                <span className="font-display text-2xl italic text-gold/70">{p.num}</span>
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/35 text-gold">
                  <p.icon size={15} />
                </span>
                <span>
                  <span className="block font-cinzel text-sm tracking-[0.08em] text-cream">{p.title}</span>
                  <span className="mt-1 block max-w-md text-xs sm:text-sm leading-relaxed text-emerald-100/60">{p.text}</span>
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaBand() {
  const settings = useSettings();
  const intl = waNumberIntl(settings?.whatsapp_number);

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 py-24 text-center lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl"
        >
          <Monogram size={64} className="mx-auto mb-8" />
          <h2 className="font-display text-3xl sm:text-4xl text-cream">
            ¿Listo para pedir <span className="italic text-gold-light">lo nuestro</span>?
          </h2>
          <p className="mt-4 text-sm sm:text-base text-emerald-100/70">
            Escribinos por WhatsApp y armamos tu pedido juntos: te asesoramos con cantidades, envíos y novedades de
            temporada.
          </p>
          <a
            href={`https://wa.me/${intl}?text=${encodeURIComponent("Hola Don Riquelme! Quisiera hacer un pedido de productos regionales.")}`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="home-cta-whatsapp"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-wa px-9 py-4 font-mono text-[11px] font-bold tracking-[0.18em] text-forest transition-all hover:brightness-110 hover:scale-105"
          >
            <MessageCircle size={16} /> HACER MI PEDIDO
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <CategoriesSection />
      <StorySection />
      <CtaBand />
    </>
  );
}
