const ITEMS = [
  "ACEITUNAS DULCES",
  "MEMBRILLO RUBIO",
  "BERENJENAS EN OLIVA",
  "HIGOS EN ALMÍBAR",
  "ALCAYOTA CON NUECES",
  "PICLES ARTESANALES",
];

export const Marquee = () => (
  <div className="marquee-wrap overflow-hidden border-y border-gold/20 bg-forest-deep py-5" data-testid="editorial-marquee">
    <div className="marquee-track">
      {[0, 1].map((copy) => (
        <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
          {ITEMS.map((item) => (
            <span key={item} className="flex items-center">
              <span className="whitespace-nowrap px-7 font-cinzel text-base sm:text-xl tracking-[0.18em] text-cream/85">
                {item}
              </span>
              <span className="gold-diamond" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);
