import { Asset } from "expo-asset";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AFFILIATES, AUDIO_DEMOS, CONTACT, LOOP, OUTDOOR, PACKAGE, SERVICES, SOCIALS, STATS, VIDEO_PROMOS, type VideoPromoItem } from "../data";
import "./editorial.css";
import { trackSectionView } from "./analytics";
import { inquiryClientError, inquiryMailto, inquiryMessage, MAIL_FALLBACK_NOTE, SENT_NOTE, submitInquiry, type InquiryFields } from "./inquiry";
import { LiveHost } from "./LiveHost";
import { WaveDemo } from "./WaveDemo";

const SERVICE_OPTIONS = [PACKAGE.title, ...SERVICES.map((service) => service.title)];
const MARQUEE = [...SERVICES, ...SERVICES];

function ScrollSync() {
  useLenis((lenis) => {
    ScrollTrigger.update();
    const bar = document.querySelector<HTMLElement>(".scroll-progress");
    if (bar) bar.style.transform = `scaleX(${lenis.progress})`;
  });
  return null;
}

export function EditorialSite() {
  const [logoUri, setLogoUri] = useState("");
  const [flyerUri, setFlyerUri] = useState("");
  const [affiliateUris, setAffiliateUris] = useState<Record<string, string>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [selectedService, setSelectedService] = useState(SERVICE_OPTIONS[0]);
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [outdoorCity, setOutdoorCity] = useState("");
  const [cityDraft, setCityDraft] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const [noticeHref, setNoticeHref] = useState("");
  const [deliveryEnabled, setDeliveryEnabled] = useState<boolean | null>(null);
  const formOpenedAt = useRef(Date.now());
  const sendingRef = useRef(false);
  const [whatsAppWebUrl, setWhatsAppWebUrl] = useState("");
  const [paymentsEnabled, setPaymentsEnabled] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const payingRef = useRef(false);
  const [activeVideo, setActiveVideo] = useState<VideoPromoItem | null>(null);
  const featuredVideo = VIDEO_PROMOS.find((video) => video.featured) ?? VIDEO_PROMOS[0];

  const activate = useCallback((id: string) => setPlayingId(id), []);
  const deactivate = useCallback(() => setPlayingId(null), []);

  useEffect(() => {
    const logo = Asset.fromModule(require("../../assets/images/logo.png"));
    const flyer = Asset.fromModule(require("../../assets/images/package-flyer.jpg"));
    logo.downloadAsync().then(() => setLogoUri(logo.uri));
    flyer.downloadAsync().then(() => setFlyerUri(flyer.uri));
    AFFILIATES.forEach((affiliate) => {
      const mark = Asset.fromModule(affiliate.image);
      mark.downloadAsync().then(() => {
        setAffiliateUris((current) => ({ ...current, [affiliate.id]: mark.uri }));
      });
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkout")
      .then((response) => (response.ok ? response.json() : { enabled: false }))
      .then((data) => {
        if (!cancelled) setPaymentsEnabled(Boolean(data && data.enabled));
      })
      .catch(() => {
        if (!cancelled) setPaymentsEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/inquiry")
      .then((response) => (response.ok ? response.json() : { enabled: false }))
      .then((data) => {
        if (!cancelled) setDeliveryEnabled(Boolean(data && data.enabled));
      })
      .catch(() => {
        if (!cancelled) setDeliveryEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;700&family=Barlow:ital,wght@0,400;0,600;1,400&family=Bebas+Neue&display=swap";
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".hero-line", {
        y: 70,
        opacity: 0,
        duration: 1.05,
        stagger: 0.12,
        ease: "power3.out"
      });
      gsap.to(".marquee-track", {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1
      });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%" }
        });
      });
    });

    return () => ctx.revert();
  }, []);

  const scrollTo = (id: string) => {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (target) trackSectionView(id);
  };

  const inquire = (service: string) => {
    setSelectedService(service);
    scrollTo("book");
  };

  const bookOutdoor = (place: string) => {
    const city = place.trim();
    if (!city) return;
    setOutdoorCity(city);
    setCityDraft(city);
    setSelectedService("Billboard Advertising");
    scrollTo("book");
  };

  const inquiryFields = (): InquiryFields => ({
    name,
    email,
    business,
    service: selectedService,
    timeline,
    city: outdoorCity,
    message,
    honeypot,
    startedAt: formOpenedAt.current
  });

  const sendEmail = async () => {
    if (sendingRef.current) return;
    const fields = inquiryFields();
    const invalid = inquiryClientError(fields);
    if (invalid) {
      setFormError(invalid);
      setFormNotice("");
      setNoticeHref("");
      return;
    }
    const href = inquiryMailto(fields);
    if (deliveryEnabled === false) {
      setFormError("");
      setFormNotice(MAIL_FALLBACK_NOTE);
      setNoticeHref(href);
      window.setTimeout(() => {
        window.location.href = href;
      }, 0);
      return;
    }
    sendingRef.current = true;
    setSending(true);
    setFormError("");
    setFormNotice("");
    setNoticeHref("");
    try {
      const result = await submitInquiry(fields);
      if (result.kind === "invalid") {
        setFormError(result.message);
        return;
      }
      if (result.kind === "mailto") {
        setFormNotice(MAIL_FALLBACK_NOTE);
        setNoticeHref(result.href);
        window.setTimeout(() => {
          window.location.href = result.href;
        }, 0);
        return;
      }
      if (result.kind === "failed") {
        setFormError(result.message);
        setFormNotice("You can still send it from your email app.");
        setNoticeHref(result.href);
        return;
      }
      setFormNotice(SENT_NOTE);
      setNoticeHref("");
      setName("");
      setEmail("");
      setBusiness("");
      setTimeline("");
      setMessage("");
      setHoneypot("");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const sendWhatsApp = () => {
    if (!name.trim() || !message.trim()) {
      setFormError("Enter your name and a note about the project.");
      setWhatsAppWebUrl("");
      return;
    }
    setFormError("");
    const text = `Hi Kommercial Kings!\n\n${inquiryMessage(inquiryFields())}`;
    const webUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`;
    const appUrl = `whatsapp://send?phone=${CONTACT.whatsappNumber}&text=${encodeURIComponent(text)}`;
    const link = document.createElement("a");
    link.href = appUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setWhatsAppWebUrl(webUrl);
  };

  const pay = async (offerId: string) => {
    if (payingRef.current) return;
    payingRef.current = true;
    setPaying(true);
    setPayError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.url !== "string") {
        setPayError(typeof data.error === "string" ? data.error : "Checkout is unavailable right now.");
        payingRef.current = false;
        setPaying(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setPayError("Checkout is unavailable right now.");
      payingRef.current = false;
      setPaying(false);
    }
  };

  const renderPackagePay = () => paymentsEnabled ? (
    <button className="btn btn-solid" type="button" disabled={paying} onClick={() => pay(PACKAGE.checkoutId)}>
      {paying ? "Opening checkout" : `Pay ${PACKAGE.price}`}
    </button>
  ) : null;

  return (
    <>
      <ScrollSync />
      <div className="scroll-progress" />
      <header className="nav">
        {logoUri ? (
          <span className="logo-frame">
            <img className="logo" src={logoUri} alt="Kommercial Kings" />
          </span>
        ) : <strong>Kommercial Kings</strong>}
        <nav className="nav-links">
          <button type="button" onClick={() => scrollTo("package")}>Package</button>
          <button type="button" onClick={() => scrollTo("affiliates")}>Affiliates</button>
          <button type="button" onClick={() => scrollTo("outdoor")}>Outdoor</button>
          <button type="button" onClick={() => scrollTo("services")}>Services</button>
          <button type="button" onClick={() => scrollTo("demos")}>Demos</button>
          <button type="button" onClick={() => scrollTo("promos")}>Promos</button>
          <button type="button" onClick={() => scrollTo("host")}>Host</button>
          <button className="keep" type="button" onClick={() => scrollTo("book")}>Book</button>
          <a className="call-link" href={`tel:+1${CONTACT.phonePrimary.replace(/-/g, "")}`}>Call</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="top">
          <div>
            <p className="kicker"><span>Kommercial Kings</span> Miami · New York · Worldwide</p>
            <h1>
              <span className="hero-line">Make a scene.</span>
              <span className="hero-line hero-line-accent">Make it matter.</span>
            </h1>
            <p className="lede">
              Radio and broadcast since 1996. Spots are written, voiced, and cut for air from a Miami booth, for New York rooms, and for clients worldwide — Juicy Patties, Mobil 1 Lube Express, the Barrett Group, Chronixx, Luciano, Beres Hammond.
            </p>
            <div className="hero-actions">
              <button className="btn btn-solid" type="button" onClick={() => scrollTo("book")}>Start a project</button>
              <button className="btn btn-ghost" type="button" onClick={() => scrollTo("demos")}>Hear demos</button>
              <button className="btn btn-ghost" type="button" onClick={() => setActiveVideo(featuredVideo)}>Play featured promo</button>
            </div>
          </div>
          <aside className="hero-aside">
            {STATS.map((item) => (
              <div className="stat" key={item.value}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </aside>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {MARQUEE.map((service, index) => (
              <span key={`${service.id}-${index}`}>{service.title} — {service.tag}</span>
            ))}
          </div>
        </div>

        <section className="package" id="package">
          {flyerUri ? (
            <img className="package-flyer" src={flyerUri} alt="Kommercial Kings audio and video advertising package, starting at $250" />
          ) : null}
          <div>
            <p className="kicker"><span>{PACKAGE.kicker}</span> TV · Radio · Social</p>
            <h2>Audio and video. <span className="accent">Starting at {PACKAGE.price}.</span></h2>
            <p className="lede">{PACKAGE.audience} The same booth that cuts the radio spot also cuts the picture.</p>
            <div className="package-tiers">
              {PACKAGE.tiers.map((tier) => (
                <div className="package-tier" key={tier.length}>
                  <strong>{tier.length}</strong>
                  <span>{tier.detail}</span>
                </div>
              ))}
            </div>
            <div className="hero-actions">
              {renderPackagePay()}
              <button className={paymentsEnabled ? "btn btn-ghost" : "btn btn-solid"} type="button" onClick={() => inquire(PACKAGE.title)}>Book this package</button>
              <a className="btn btn-ghost" href={`tel:+1${CONTACT.phonePrimary.replace(/-/g, "")}`}>Call {CONTACT.phonePrimary}</a>
            </div>
            {payError ? <p className="error pay-status" role="alert">{payError}</p> : null}
          </div>
        </section>

        <section className="affiliates" id="affiliates">
          <p className="kicker"><span>Affiliates</span> Media partners</p>
          <div className="affiliate-row">
            {AFFILIATES.map((affiliate) => (
              <a key={affiliate.id} href={affiliate.url} target="_blank" rel="noreferrer">
                {affiliateUris[affiliate.id] ? (
                  <img src={affiliateUris[affiliate.id]} alt={affiliate.name} />
                ) : (
                  <span>{affiliate.name}</span>
                )}
              </a>
            ))}
          </div>
        </section>

        <section className="outdoor" id="outdoor">
          <div>
            <p className="kicker"><span>{OUTDOOR.kicker}</span> OUTFRONT</p>
            <h2>A board in <span className="accent">any city.</span></h2>
            <p className="lede">{OUTDOOR.lede}</p>
            <div className="outdoor-formats">
              {OUTDOOR.formats.map((format) => (
                <div className="outdoor-format" key={format.name}>
                  <strong>{format.name}</strong>
                  <span>{format.detail}</span>
                </div>
              ))}
            </div>
            <p className="outdoor-note">{OUTDOOR.note}</p>
          </div>
          <div className="outdoor-book">
            <p className="kicker"><span>Name the city</span></p>
            <div className="pills">
              {OUTDOOR.cities.map((city) => (
                <button
                  key={city}
                  className={outdoorCity === city ? "pill on" : "pill"}
                  type="button"
                  onClick={() => {
                    setOutdoorCity(city);
                    setCityDraft(city);
                  }}
                >
                  {city}
                </button>
              ))}
            </div>
            <form
              className="outdoor-city"
              onSubmit={(event) => {
                event.preventDefault();
                bookOutdoor(cityDraft);
              }}
            >
              <input
                value={cityDraft}
                onChange={(event) => setCityDraft(event.target.value)}
                placeholder="Or type any city"
                aria-label="City for the outdoor board"
              />
              <button className="btn btn-solid" type="submit">Book this city</button>
            </form>
          </div>
        </section>

        <section className="section" id="services">
          <div className="section-head reveal">
            <p className="kicker">What we do</p>
            <h2>Six ways onto <span className="accent">the air.</span></h2>
          </div>
          <p className="help quote-note">Radio, voiceover, video, social ads, outdoor, and digital marketing are quoted for the job. The $250 audio and video package is the one you can pay for here.</p>
          {SERVICES.map((service) => (
            <article className="service reveal" key={service.id}>
              <div className="service-num">{service.number}</div>
              <div>
                <h3>{service.title}</h3>
                <div className="tag">{service.tag}</div>
              </div>
              <p>{service.description}</p>
              <button className="text-link" type="button" onClick={() => inquire(service.title)}>Request a quote</button>
            </article>
          ))}
        </section>

        <section className="section" id="demos">
          <div className="section-head reveal">
            <p className="kicker">Voiceover and radio</p>
            <h2>Press play. <span className="accent">Four spots.</span></h2>
          </div>
          <div className="demos">
            {AUDIO_DEMOS.map((demo) => (
              <WaveDemo
                key={demo.id}
                demo={demo}
                active={playingId === demo.id}
                onActivate={() => activate(demo.id)}
                onDeactivate={deactivate}
              />
            ))}
          </div>
        </section>

        <section className="section" id="promos">
          <div className="section-head reveal">
            <p className="kicker">Recent work</p>
            <h2>The reel. <span className="accent">Hit play.</span></h2>
          </div>
          <div className="promo-grid">
            {VIDEO_PROMOS.map((video) => (
              <button className={video.featured ? "promo promo-lead reveal" : "promo reveal"} key={video.id} type="button" onClick={() => setActiveVideo(video)}>
                <img src={video.thumbnail} alt="" />
                <div>
                  <div className="tag">{video.sourceLabel} · {video.duration}</div>
                  <h3>{video.title}</h3>
                </div>
              </button>
            ))}
          </div>
          <div className="hero-actions social-row">
            {SOCIALS.map((social) => (
              <a key={social.label} className="btn btn-ghost" href={social.url} target="_blank" rel="noreferrer">{social.label}</a>
            ))}
          </div>
          <p className="help">Videos and thumbnails are from the public Kommercial Kings YouTube channel.</p>
        </section>

        <section className="section" id="host">
          <div className="section-head reveal">
            <p className="kicker">Studio host</p>
            <h2>Someone in <span className="accent">the booth.</span></h2>
          </div>
          <LiveHost />
        </section>

        <section className="section" id="book">
          <div className="section-head reveal">
            <p className="kicker">Let’s talk</p>
            <h2>Book the <span className="accent">session.</span></h2>
          </div>
          <div className="book-layout">
            <form
              className="book-card"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void sendEmail();
              }}
            >
              <label className="hp" aria-hidden="true">
                Leave blank
                <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />
              </label>
              <label>
                Your name
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" autoComplete="name" />
              </label>
              <label>
                Email
                <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@email.com" />
              </label>
              <label>
                Business or event
                <input value={business} onChange={(event) => setBusiness(event.target.value)} placeholder="Company, brand, or event" autoComplete="organization" />
              </label>
              <div className="pills">
                {SERVICE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    className={option === selectedService ? "pill on" : "pill"}
                    type="button"
                    onClick={() => setSelectedService(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <label>
                Target timeline
                <input value={timeline} onChange={(event) => setTimeline(event.target.value)} placeholder="Next month, ASAP" />
              </label>
              <label>
                Project details
                <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="What are you looking to make happen?" />
              </label>
              {outdoorCity ? <p className="sent">Outdoor board in {outdoorCity}.</p> : null}
              {formError ? <p className="error" role="alert">{formError}</p> : null}
              {formNotice ? (
                <p className="sent" role="status">
                  {formNotice}
                  {noticeHref ? <> <a href={noticeHref}>Open the email</a></> : null}
                </p>
              ) : null}
              {whatsAppWebUrl ? (
                <p className="sent">
                  WhatsApp is opening for {CONTACT.phonePrimary}. If the desktop app stays closed,{" "}
                  <a href={whatsAppWebUrl} target="_blank" rel="noreferrer">send in WhatsApp Web</a>.
                </p>
              ) : null}
              <div className="hero-actions">
                {selectedService === PACKAGE.title ? renderPackagePay() : null}
                <button className={paymentsEnabled && selectedService === PACKAGE.title ? "btn btn-ghost" : "btn btn-solid"} type="submit" disabled={sending}>{sending ? "Sending" : "Send via email"}</button>
                <button className="btn btn-ghost" type="button" onClick={sendWhatsApp}>WhatsApp</button>
              </div>
              {payError && selectedService === PACKAGE.title ? <p className="error pay-status" role="alert">{payError}</p> : null}
            </form>
            <aside className="direct">
              <p className="help">Call the booth. Miami, New York, and worldwide. The same desk that cut the radio spots and the live promos.</p>
              <a href="tel:+19549313745">Call {CONTACT.phonePrimary}</a>
              <a href="tel:+19549313923">Call {CONTACT.phoneSecondary}</a>
              <a href={CONTACT.website}>kommercialkingsmedia.com</a>
              {SOCIALS.map((social) => (
                <a key={social.label} href={social.url} target="_blank" rel="noreferrer">{social.label}</a>
              ))}
            </aside>
          </div>
        </section>

        <section className="loop" id="loop">
          <div>
            <p className="kicker">A Kommercial Kings project</p>
            <h2>{LOOP.name}.</h2>
            <p className="lede">{LOOP.tagline}</p>
          </div>
          <a className="btn btn-ghost" href={LOOP.url} target="_blank" rel="noreferrer">Explore {LOOP.name}</a>
        </section>
      </main>

      {activeVideo && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={activeVideo.title}>
          <div className="modal-card">
            <div className="modal-bar">
              <strong>{activeVideo.title}</strong>
              <button className="text-link" type="button" onClick={() => setActiveVideo(null)}>Close</button>
            </div>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&rel=0`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <a className="text-link" href={activeVideo.url} target="_blank" rel="noreferrer">Watch on YouTube</a>
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="footer-id">
          <strong>Kommercial Kings</strong>
          <span>Kommercial Kings Ad Agency, LLC</span>
        </div>
        <address>
          <span>18350 NW 2nd Avenue, Miami Gardens, FL 33169</span>
          <a href="tel:+19549313745">(954) 931-3745</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </address>
      </footer>
    </>
  );
}
