"use client";

/* eslint-disable @next/next/no-img-element */

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUp,
  ArrowUpRight,
  Bell,
  CalendarCheck,
  CalendarDays,
  Download,
  Gift,
  Globe,
  Handshake,
  Home,
  Mail,
  MapPin,
  MessageSquareHeart,
  Menu,
  Phone,
  Share2,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { languageOptions } from "@/i18n/dictionaries";
import { useLanguage } from "@/i18n/language-context";
import { isForeignMenuPath } from "@/lib/foreign-menus";

import { openConsultationBooking } from "./open-consultation-booking";

const navItemConfigs = [
  { key: "nav.home", href: "/", Icon: Home },
  // Temporarily hidden: { key: "nav.stores", href: "/cua-hang", Icon: Store },
  { key: "nav.services", href: "/dich-vu", Icon: Sparkles },
  { key: "nav.about", href: "/ve-chung-toi", Icon: Users },
  { key: "nav.contact", href: "#home-contact-info", Icon: Phone },
  { key: "nav.promo", href: "#news", Icon: Gift },
  { key: "nav.news", href: "/tin-tuc", Icon: Bell },
  { key: "nav.faq", href: "/faq", Icon: Bell },
  { key: "nav.b2b", href: "/b2b", Icon: Users },
] as const;

const desktopNavItemConfigs = [
  { key: "nav.home", href: "/" },
  { key: "nav.services", href: "/dich-vu" },
  // Temporarily hidden: { key: "nav.stores", href: "/cua-hang" },
  { key: "nav.about", href: "/ve-chung-toi" },
  { key: "nav.news", href: "/tin-tuc" },
  { key: "nav.faq", href: "/faq" },
  { key: "nav.b2b", href: "/b2b" },
] as const;

const hotline = "0889866666";
const displayHotline = "0889 866 666";

const desktopMapHref = "/cua-hang";
const desktopContactHref = `tel:${hotline}`;

const verticalSocialItems = [
  {
    label: "Zalo",
    href: "https://zalo.me/facewashfox",
    src: "https://img.icons8.com/?size=100&id=0m71tmRjlxEe&format=png&color=000000",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/facewashfox",
    src: "https://img.icons8.com/?size=100&id=118497&format=png&color=000000",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@facewashfox",
    src: "https://img.icons8.com/?size=100&id=19318&format=png&color=000000",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@facewashfox",
    src: "https://img.icons8.com/?size=100&id=118638&format=png&color=000000",
  },
  {
    label: "Email",
    href: "mailto:info@facewashfox.com",
    src: "https://img.icons8.com/?size=100&id=P7UIlhbpWzZm&format=png&color=000000",
  },
] as const;

const FOOTER_EMAILS = [
  { labelKey: "footer.emailBooking", email: "foxie@facewashfox.com", Icon: CalendarCheck },
  { labelKey: "footer.emailFeedback", email: "cskh@facewashfox.com", Icon: MessageSquareHeart },
  { labelKey: "footer.emailPartnership", email: "info@facewashfox.com", Icon: Handshake },
] as const;

const socials = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/facewashfox",
    src: "https://img.icons8.com/?size=100&id=118497&format=png&color=000000",
    footerSrc: "https://cdn.simpleicons.org/facebook/white",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@facewashfox",
    src: "https://img.icons8.com/?size=100&id=19318&format=png&color=000000",
    footerSrc: "https://cdn.simpleicons.org/youtube/white",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/facewashfox",
    src: "https://img.icons8.com/?size=100&id=32323&format=png&color=000000",
    footerSrc: "https://cdn.simpleicons.org/instagram/white",
  },
  {
    label: "Tik tok",
    href: "https://www.tiktok.com/@facewashfox",
    src: "https://img.icons8.com/?size=100&id=118638&format=png&color=000000",
    footerSrc: "https://cdn.simpleicons.org/tiktok/white",
  },
  {
    label: "Zalo",
    href: "https://zalo.me/facewashfox",
    src: "https://img.icons8.com/?size=100&id=0m71tmRjlxEe&format=png&color=000000",
    footerSrc: "https://cdn.simpleicons.org/zalo/white",
  },
];

const footerColumnConfigs = [
  {
    titleKey: "footer.overview",
    links: [
      { labelKey: "nav.home", href: "/#hero" },
      { labelKey: "footer.aboutUs", href: "/ve-chung-toi" },
      { labelKey: "footer.contact", href: "/#home-contact-info" },
    ],
  },
  {
    titleKey: "footer.links",
    links: [
      { labelKey: "nav.services", href: "/dich-vu" },
      { labelKey: "footer.news", href: "/tin-tuc" },
      { labelKey: "nav.stores", href: "/cua-hang" },
    ],
  },
  {
    titleKey: "footer.policy",
    links: [
      { labelKey: "nav.faq", href: "/faq" },
      { labelKey: "footer.terms", href: "/dieu-khoan-dieu-kien" },
      { labelKey: "footer.privacy", href: "/chinh-sach-bao-ve-du-lieu-ca-nhan" },
    ],
  },
] as const;

const resolveHomeAnchor = (href: string, home: boolean) => {
  if (!href.startsWith("#")) return href;
  return home ? href : `/${href}`;
};

const isMobileNavActive = (href: string, pathname: string) => {
  const path = href.split("#")[0];
  if (!path || path === "/") {
    return false;
  }
  return pathname === path || pathname.startsWith(`${path}/`);
};

export function SocialLinks({ footer = false }: { footer?: boolean }) {
  return (
    <div className={`social-row ${footer ? "is-footer-social" : ""}`}>
      {socials.map(({ label, href, src }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
          <span aria-hidden="true">
            <img src={src} alt="" />
          </span>
        </a>
      ))}
    </div>
  );
}

export function VerticalMenu() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [socialOpen, setSocialOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const languageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!languageOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!languageRef.current?.contains(event.target as Node)) {
        setLanguageOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLanguageOpen(false);
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [languageOpen]);

  if (
    pathname === "/chuong-trinh-uu-dai-the-foxie" ||
    pathname === "/bang-gia-the-foxie-update-thang-08-2026" ||
    isForeignMenuPath(pathname) ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <nav aria-label={t("nav.quickNav")} className="mono-vertical-menu">
      <div
        ref={languageRef}
        className={`mono-social-popover mono-language-popover${languageOpen ? " is-open" : ""}`}
      >
        <button
          type="button"
          aria-label={t("nav.language")}
          aria-expanded={languageOpen}
          title={t("nav.language")}
          onClick={() => {
            setLanguageOpen((open) => !open);
            setSocialOpen(false);
          }}
          className="mono-social-trigger"
        >
          <Globe aria-hidden="true" />
          <span>{t("nav.language")}</span>
        </button>

        <div className="mono-social-list mono-language-list" role="tablist" aria-label={t("nav.language")}>
          {languageOptions.map((option) => {
            const isActive = language === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={option.label}
                title={option.label}
                className={`mono-language-chip${isActive ? " is-active" : ""}`}
                onClick={() => {
                  setLanguage(option.id);
                }}
              >
                <img
                  src={option.flagSrc}
                  alt=""
                  aria-hidden="true"
                  className="mono-language-chip-flag"
                />
                <span className="mono-language-chip-label">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <a
        href="/app-fwf/"
        aria-label={t("nav.downloadApp")}
        title={t("nav.downloadApp")}
      >
        <Download aria-hidden="true" />
        <span>{t("nav.downloadApp")}</span>
      </a>

      <i aria-hidden="true" />
      <div className={`mono-social-popover ${socialOpen ? "is-open" : ""}`}>
        <button
          type="button"
          aria-label={t("nav.openSocial")}
          aria-expanded={socialOpen}
          onClick={() => {
            setSocialOpen((open) => !open);
            setLanguageOpen(false);
          }}
          className="mono-social-trigger"
        >
          <Share2 aria-hidden="true" />
          <span>{t("nav.social")}</span>
        </button>
        <div className="mono-social-list">
          {verticalSocialItems.map(({ label, href, src }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              title={label}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="mono-vertical-social"
              onClick={() => setSocialOpen(false)}
            >
              <img src={src} alt="" aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function SiteHeader({ home = false }: { home?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const solidAtTopPages = [
    "/b2b",
    "/cua-hang",
    "/cookie-policy",
    "/dich-vu",
    "/tin-tuc",
    "/faq",
    "/ve-chung-toi",
    "/dieu-khoan-dieu-kien",
    "/chinh-sach-bao-ve-du-lieu-ca-nhan",
    "/chuong-trinh-uu-dai-the-foxie",
    "/bang-gia-the-foxie-update-thang-08-2026",
    "/huong-dan-kich-hoat-otp",
  ];
  const solidHeader =
    scrolled ||
    solidAtTopPages.includes(pathname) ||
    pathname.startsWith("/tin-tuc");

  const desktopNavItems = desktopNavItemConfigs.map(({ key, href }) => ({
    label: t(key),
    href,
  }));
  const navItems = navItemConfigs.map(({ key, href }) => ({
    label: t(key),
    href,
  }));

  useEffect(() => {
    let lastY = window.scrollY;

    const updateOnScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (menuOpen) {
        setHeaderHidden(false);
        lastY = y;
        return;
      }

      const delta = y - lastY;
      if (y < 48) {
        setHeaderHidden(false);
      } else if (delta > 6) {
        setHeaderHidden(true);
      } else if (delta < -6) {
        setHeaderHidden(false);
      }

      lastY = y;
    };

    updateOnScroll();
    window.addEventListener("scroll", updateOnScroll, { passive: true });

    return () => window.removeEventListener("scroll", updateOnScroll);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setHeaderHidden(false);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const brandHref = home ? "#hero" : "/";

  return (
    <header
      className={`mono-header ${solidHeader ? "is-solid" : "is-transparent"}${
        pathname === "/cua-hang" ? " is-store" : ""
      }${menuOpen ? " is-menu-open" : ""}${headerHidden ? " is-hidden" : ""}`}
    >
      <div className="mono-nav-shell">
        <a className="mono-brand" href={brandHref}>
          <img src="/logo/fwf-orange.png" alt="Face Wash Fox" />
        </a>
        <nav className="mono-nav-main" aria-label="Main navigation">
          {desktopNavItems.map(({ label, href }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <a
                href={resolveHomeAnchor(href, home)}
                key={href}
                className={isActive ? "is-active" : undefined}
                aria-current={isActive ? "page" : undefined}
              >
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
        <div className="mono-header-actions">
          <a
            className="mono-header-pill mono-header-pill--ghost mono-header-map"
            href={desktopMapHref}
          >
            <MapPin aria-hidden="true" />
            <span className="mono-header-map-full">{t("nav.map")}</span>
            <span className="mono-header-map-short">{t("nav.stores")}</span>
          </a>
          <a
            className="mono-header-pill mono-header-pill--cta"
            href={desktopContactHref}
          >
            {t("nav.contactCta")}
          </a>
          <button
            type="button"
            className="mono-menu-trigger"
            aria-label={t("nav.openMenu")}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>

      {menuOpen
        ? createPortal(
            <div className="mono-mobile-menu" role="dialog" aria-modal="true">
              <div className="mono-mobile-menu-head">
                <a className="mono-mobile-brand" href={brandHref} onClick={() => setMenuOpen(false)}>
                  <img src="/logo/fwf-orange.png" alt="Face Wash Fox" />
                </a>
                <button
                  type="button"
                  aria-label={t("nav.closeMenu")}
                  className="mono-mobile-close"
                  onClick={() => setMenuOpen(false)}
                >
                  <X aria-hidden="true" />
                </button>
              </div>

              <div className="mono-mobile-menu-body">
                <div className="mono-mobile-main">
                  <div className="mono-mobile-language" aria-label={t("nav.language")}>
                    <div className="mono-mobile-language-list" role="tablist">
                      {languageOptions.map((option) => {
                        const isActive = language === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-label={option.label}
                            title={option.label}
                            className={`mono-language-chip${isActive ? " is-active" : ""}`}
                            onClick={() => setLanguage(option.id)}
                          >
                            <img
                              src={option.flagSrc}
                              alt=""
                              aria-hidden="true"
                              className="mono-language-chip-flag"
                            />
                            <span className="mono-language-chip-label">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <nav className="mono-mobile-links" aria-label={t("nav.mobileNav")}>
                    {navItems.map(({ label, href }) => {
                      const isActive = isMobileNavActive(href, pathname);
                      return (
                        <a
                          key={href}
                          className={isActive ? "is-active" : undefined}
                          href={resolveHomeAnchor(href, home)}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => setMenuOpen(false)}
                        >
                          {label}
                        </a>
                      );
                    })}
                  </nav>
                </div>

                <aside className="mono-mobile-aside">
                  <a href={`tel:${hotline}`} onClick={() => setMenuOpen(false)}>
                    <Phone aria-hidden="true" />
                    <span>{displayHotline}</span>
                  </a>
                  <a href="mailto:info@facewashfox.com" onClick={() => setMenuOpen(false)}>
                    <Mail aria-hidden="true" />
                    <span>info@facewashfox.com</span>
                  </a>
                  <a href="/cua-hang" onClick={() => setMenuOpen(false)}>
                    <MapPin aria-hidden="true" />
                    <span>{t("nav.findStore")}</span>
                  </a>
                  <SocialLinks />
                </aside>
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}

export function SiteFooter({ home = false }: { home?: boolean }) {
  const { t } = useLanguage();

  return (
    <footer className="mono-footer">
      <div className="footer-cta-band">
        <div className="page-wide-shell">
          <div className="footer-cta">
            <strong className="footer-cta-title">{t("footer.tagline")}</strong>
            <img
              className="footer-cta-shapes"
              src="/footer-shapes.png"
              alt=""
              aria-hidden="true"
            />
            <div className="footer-cta-actions">
              <button
                type="button"
                className="footer-cta-btn footer-cta-btn-primary"
                onClick={() => openConsultationBooking()}
              >
                <CalendarDays aria-hidden="true" />
                {t("float.bookNow")}
              </button>
              <a className="footer-cta-btn footer-cta-btn-outline" href="/cua-hang">
                <MapPin aria-hidden="true" />
                {t("home.findStore")}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="page-wide-shell footer-body">
        <div className="footer-main">
          <div className="footer-brand">
            <img
              className="footer-logo"
              src="/logo/fwf-orange.png"
              alt="Face Wash Fox"
            />
            <p>{t("footer.about")}</p>
          </div>

          <div className="footer-link-columns">
            {footerColumnConfigs.map(({ titleKey, links }) => (
              <div key={titleKey}>
                <h3>{t(titleKey)}</h3>
                <ul>
                  {links.map(({ labelKey, href }) => (
                    <li key={labelKey}>
                      <a href={resolveHomeAnchor(href, home)}>{t(labelKey)}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <address id="home-contact-info" className="footer-contact">
            <h3>{t("footer.contact")}</h3>
            <a href={`tel:${hotline}`}>
              <Phone aria-hidden="true" />
              {displayHotline}
            </a>
            <p>
              <MapPin aria-hidden="true" />
              {t("footer.address")}
            </p>
            <div className="footer-follow">
              <SocialLinks footer />
            </div>
          </address>
        </div>

        <div className="footer-emails">
          {FOOTER_EMAILS.map(({ labelKey, email, Icon }) => (
            <a key={email} className="footer-email-card" href={`mailto:${email}`}>
              <span className="footer-email-icon">
                <Icon aria-hidden="true" />
              </span>
              <span className="footer-email-text">
                <span className="footer-email-label">
                  {t(labelKey).replace(/[:：]\s*$/, "")}
                </span>
                <span className="footer-email-address">{email}</span>
              </span>
              <ArrowUpRight className="footer-email-arrow" aria-hidden="true" />
            </a>
          ))}
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <p className="footer-copyright">© 2026 Face Wash Fox</p>
            <a
              className="footer-bct-badge"
              href="https://online.gov.vn/nen-tang/1ac4ac87-056b-41b4-a9bb-703eb10b9eaa"
              target="_blank"
              rel="noreferrer"
            >
              <img
                src="/bct/da-thong-bao.png"
                alt={t("footer.ecommerceBadgeAlt")}
                width={150}
                height={56}
              />
            </a>
          </div>
          <button
            type="button"
            className="footer-back-top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <span>{t("float.backTop")}</span>
            <span className="footer-back-top-icon">
              <ArrowUp aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
