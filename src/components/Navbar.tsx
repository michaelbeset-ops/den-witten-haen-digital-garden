import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ArrowRight, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const leftLinks = [
  { to: "/#over-ons", label: "Over ons" },
  { to: "/menu", label: "Menu" },
  { to: "/groepen", label: "Groepen & Vergaderen" },
];

const rightLinks = [
  { to: "/locaties", label: "Locatie" },
  { to: "/reserveren", label: "Reserveren" },
  { to: "/#contact", label: "Contact" },
];

const allLinks = [...leftLinks, ...rightLinks];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (to: string) => {
    setOpen(false);
    if (to.startsWith("/#")) {
      const id = to.replace("/#", "");
      if (location.pathname === "/") {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  // Houdt de huidige pagina bij. Dit gebeurt bewust tijdens de render en niet
  // in een effect: React voert het opruimen van onderstaand effect uit vóór de
  // effecten van de nieuwe render, dus een effect zou hier te laat zijn.
  const pathRef = useRef(location.pathname);
  pathRef.current = location.pathname;

  // Zet de pagina vast zolang het mobiele menu open is. Alleen
  // `overflow: hidden` op <body> is onbetrouwbaar in Safari op iOS, dus pinnen
  // we de pagina vast.
  useEffect(() => {
    if (!open) return;
    const lockedPath = location.pathname;
    const scrollY = window.scrollY;
    const { style } = document.body;
    const prev = { position: style.position, top: style.top, left: style.left, right: style.right, width: style.width };
    style.position = "fixed";
    style.top = `-${scrollY}px`;
    style.left = "0";
    style.right = "0";
    style.width = "100%";
    return () => {
      const html = document.documentElement;
      const vorigeBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";

      style.position = prev.position;
      style.top = prev.top;
      style.left = prev.left;
      style.right = prev.right;
      style.width = prev.width;

      // Ga je naar een andere pagina, dan mag de oude scrollpositie niet
      // terugkomen: je hoort bovenaan de nieuwe pagina te beginnen. Alleen bij
      // sluiten op dezelfde pagina zetten we hem terug.
      if (pathRef.current === lockedPath) {
        // De pagina had zolang hij vastzat geen hoogte; even laten herberekenen
        // zodat de oude positie weer bereikbaar is.
        void document.body.offsetHeight;
        window.scrollTo(0, scrollY);
      }
      html.style.scrollBehavior = vorigeBehavior;
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escape sluit het menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Sluit het mobiele menu bij navigatie (ook via browser terug/vooruit).
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  const isHome = location.pathname === "/";
  // Met geopend mobiel menu altijd een dichte balk: anders blijft de hero-foto
  // door de transparante balk heen zichtbaar boven het menu.
  const solid = !isHome || scrolled || open;

  return (
    <>
    <nav className={`fixed top-0 left-0 right-0 transition-all duration-300 ${open ? "z-[60]" : "z-50"} ${
      solid
        ? "bg-background/95 backdrop-blur-sm border-b border-border shadow-sm"
        : "bg-transparent border-b border-transparent"
    }`}>
      <div className="container mx-auto px-4 h-20 lg:h-24 flex items-center justify-between lg:justify-center relative">

        {/* Desktop: left links */}
        <div className="hidden lg:flex items-center gap-5 absolute left-4 lg:left-8">
          {leftLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => handleNavClick(link.to)}
              className={`text-sm font-sans transition-colors whitespace-nowrap ${
                solid
                  ? "text-muted-foreground hover:text-foreground"
                  : "text-primary-foreground/80 hover:text-primary-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Center logo */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={`font-serif text-lg min-[375px]:text-xl sm:text-2xl lg:text-4xl font-bold tracking-wide text-center whitespace-nowrap transition-colors ${
            solid ? "text-foreground" : "text-primary-foreground"
          }`}
        >
          Den Witten Haen
        </Link>

        {/* Desktop: right links */}
        <div className="hidden lg:flex items-center gap-5 absolute right-4 lg:right-8">
          {rightLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => handleNavClick(link.to)}
              className={`text-sm font-sans transition-colors whitespace-nowrap ${
                solid
                  ? "text-muted-foreground hover:text-foreground"
                  : "text-primary-foreground/80 hover:text-primary-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile: reserve + hamburger */}
        <div className="flex shrink-0 items-center gap-1 min-[375px]:gap-2 lg:hidden">
          <Link to="/reserveren">
            <Button size="sm" variant={solid ? "hero" : "heroOutline"} className={`px-2.5 text-[13px] min-[375px]:px-3 min-[375px]:text-sm ${!solid ? "border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-foreground" : ""}`}>
              Reserveren
            </Button>
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className={`p-2 -mr-1 min-[375px]:-mr-2 transition-colors ${solid ? "text-foreground" : "text-primary-foreground"}`}
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

    </nav>

      {/* Uitklapmenu voor mobiel en tablet: schermvullend en donker, met grote
          links en onderin reserveren, bellen en route. Buiten <nav> gerenderd:
          de backdrop-blur van de balk maakt anders een containing block,
          waardoor dit vaste paneel in de balk wordt opgesloten. Het blijft
          altijd in de pagina staan, zodat het zacht kan in- en uitfaden. */}
      <div
        id="mobile-menu"
        className={`drawer lg:hidden${open ? " open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="drawer-top">
          <Link
            to="/"
            tabIndex={open ? 0 : -1}
            onClick={() => { setOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="font-serif text-xl min-[375px]:text-2xl font-bold tracking-wide whitespace-nowrap"
          >
            Den Witten Haen
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="drawer-close"
            aria-label="Menu sluiten"
            tabIndex={open ? 0 : -1}
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <nav className="drawer-nav" aria-label="Menu">
          {allLinks.map((link, i) => {
            const active = !link.to.includes("#") && location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                style={{ "--i": i } as React.CSSProperties}
                tabIndex={open ? 0 : -1}
                aria-current={active ? "page" : undefined}
                onClick={() => handleNavClick(link.to)}
                className={`drawer-link${active ? " active" : ""}`}
              >
                <span>{link.label}</span>
                <ArrowRight className="arr" size={18} strokeWidth={1.4} aria-hidden="true" />
              </Link>
            );
          })}
        </nav>

        <div className="drawer-bottom" style={{ "--i": allLinks.length } as React.CSSProperties}>
          <Link to="/reserveren" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="drawer-cta">
            Reserveer een tafel <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </Link>
          <div className="drawer-quick">
            <a href="tel:0786112050" tabIndex={open ? 0 : -1}>
              <Phone size={15} strokeWidth={1.6} aria-hidden="true" /> Bellen
            </a>
            <a
              href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Den Witten Haen, Groenmarkt 19-B, 3311 BD Dordrecht")}
              target="_blank"
              rel="noopener"
              tabIndex={open ? 0 : -1}
            >
              <MapPin size={15} strokeWidth={1.6} aria-hidden="true" /> Route
            </a>
          </div>
          <p className="drawer-foot">Groenmarkt 19-B · 3311 BD Dordrecht · 078 611 20 50</p>
        </div>
      </div>
    </>
  );
};

export default Navbar;
