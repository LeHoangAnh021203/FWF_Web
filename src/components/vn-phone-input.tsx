"use client";

import { Phone, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  PHONE_COUNTRY_OPTIONS,
  VN_PHONE_ERROR,
  VN_PHONE_HINT,
  isInvalidVnPhoneFormat,
  type PhoneCountryCode,
} from "@/lib/vn-phone";

const FACEBOOK_PAGE_URL = "https://www.facebook.com/facewashfox";
const HOTLINE_DISPLAY = "0889 866 666";
const HOTLINE_TEL = "0889866666";

type VnPhoneInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  label?: React.ReactNode;
  labelClassName?: string;
  hideLabel?: boolean;
  hideHint?: boolean;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  size?: "default" | "compact" | "large";
  variant?: "default" | "faq" | "b2b";
};

function cleanLabelText(text: string) {
  return text.replace(/\s*\*+\s*$/u, "").trim();
}

function getNoticePortalRoot() {
  if (typeof document === "undefined") return null;
  return document.querySelector("dialog[open]") ?? document.body;
}

export function VnPhoneInput({
  id,
  value,
  onChange,
  required = false,
  label = "Số điện thoại",
  labelClassName = "mb-1 block text-xs font-medium text-slate-600",
  hideLabel = false,
  hideHint = false,
  placeholder,
  className = "",
  inputClassName = "",
  size = "default",
  variant = "default",
}: VnPhoneInputProps) {
  const isFaq = variant === "faq";
  const isB2b = variant === "b2b";
  const hideVisibleLabel = hideLabel || isFaq || isB2b;
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const countryMenuRef = useRef<HTMLDivElement>(null);
  const [countryCode, setCountryCode] = useState<PhoneCountryCode>("+84");
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [showNonVnNotice, setShowNonVnNotice] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [portalRoot, setPortalRoot] = useState<Element | null>(null);

  useEffect(() => {
    setIsClient(true);
    setPortalRoot(getNoticePortalRoot());
  }, []);

  useEffect(() => {
    if (!showNonVnNotice) return;
    setPortalRoot(getNoticePortalRoot());
  }, [showNonVnNotice]);

  useEffect(() => {
    if (!countryMenuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!countryMenuRef.current?.contains(event.target as Node)) {
        setCountryMenuOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCountryMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [countryMenuOpen]);

  const selectedCountry =
    PHONE_COUNTRY_OPTIONS.find((item) => item.code === countryCode) ??
    PHONE_COUNTRY_OPTIONS[0];
  const showError = isInvalidVnPhoneFormat(value);
  const labelContent =
    typeof label === "string" ? cleanLabelText(label) : label;

  const heightClass = isFaq
    ? "min-h-[48px]"
    : isB2b || size === "large"
      ? "h-14"
      : size === "compact"
        ? "h-9"
        : "h-10";
  const textClass = isFaq
    ? "text-[15px]"
    : isB2b || size === "large"
      ? "text-base md:text-[1.15rem]"
      : "text-sm";
  const inputPlaceholder =
    placeholder ??
    (isFaq && typeof label === "string"
      ? cleanLabelText(label)
      : selectedCountry.placeholder);

  const handleCountrySelect = (next: PhoneCountryCode | "other") => {
    setCountryMenuOpen(false);
    if (next === "other") {
      setShowNonVnNotice(true);
      setCountryCode("+84");
      return;
    }
    setCountryCode(next);
  };

  const notice = showNonVnNotice ? (
    <div
      className="fixed inset-0 z-[2147483000] flex items-center justify-center p-4"
      onClick={() => setShowNonVnNotice(false)}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="non-vn-phone-title"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-orange-100">
                Face Wash Fox
              </p>
              <h3
                id="non-vn-phone-title"
                className="mt-1 text-lg font-semibold leading-snug"
              >
                Thông báo / Notice
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowNonVnNotice(false)}
              className="rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 px-5 py-5">
          <div className="rounded-xl bg-orange-50/80 px-3.5 py-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-orange-600">
              English
            </p>
            <p className="text-sm leading-relaxed text-slate-700">
              Face Wash Fox customer care can only proactively contact you if
              your phone number is a Vietnamese number. Otherwise, please
              contact us via our Fanpage for the fastest support, or call our
              Hotline.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 px-3.5 py-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Tiếng Việt
            </p>
            <p className="text-sm leading-relaxed text-slate-700">
              Đội ngũ chăm sóc khách hàng Face Wash Fox chỉ có thể chủ động liên
              lạc với bạn khi số điện thoại là số Việt Nam. Trường hợp khác, vui
              lòng liên hệ qua Fanpage để được hỗ trợ nhanh nhất hoặc qua
              Hotline.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5] hover:shadow-md"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M22 12.07C22 6.48 17.52 2 11.93 2S1.86 6.48 1.86 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.4V9.41c0-2.37 1.4-3.69 3.56-3.69 1.03 0 2.12.19 2.12.19v2.33h-1.2c-1.18 0-1.55.73-1.55 1.48v1.78h2.64l-.42 2.9h-2.22V22c4.78-.75 8.44-4.91 8.44-9.93z" />
              </svg>
              Fanpage
            </a>
            <a
              href={`tel:${HOTLINE_TEL}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
            >
              <Phone className="h-4 w-4" />
              {HOTLINE_DISPLAY}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setShowNonVnNotice(false)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Đã hiểu / Got it
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div
      className={`vn-phone-input min-w-0 ${isFaq ? "vn-phone-input--faq" : ""} ${isB2b ? "vn-phone-input--b2b" : ""} ${className}`}
    >
      {hideVisibleLabel ? (
        <label htmlFor={inputId} className="sr-only">
          {labelContent}
        </label>
      ) : (
        <label htmlFor={inputId} className={labelClassName}>
          {labelContent}
          {required ? <span className="text-red-500"> *</span> : null}
        </label>
      )}

      <div
        className={`vn-phone-shell flex w-full min-w-0 overflow-visible border transition ${
          isFaq
            ? "rounded-xl border-transparent bg-white/20 shadow-none focus-within:ring-0"
            : isB2b
              ? "rounded-[14px] border-orange-200 bg-orange-50 shadow-none focus-within:border-orange-400 focus-within:ring-0"
              : "rounded-xl border-orange-100 bg-white shadow-sm shadow-orange-100/70 focus-within:ring-2 focus-within:ring-orange-400/80"
        } ${showError ? "is-error border-red-400" : ""}`}
      >
        <div
          ref={countryMenuRef}
          className={`vn-phone-country relative flex w-[72px] max-w-[72px] shrink-0 items-center border-r ${
            isB2b
              ? "border-orange-200 bg-orange-100/70"
              : "border-orange-100 bg-orange-50"
          }`}
        >
          <button
            type="button"
            aria-label="Mã vùng điện thoại"
            aria-haspopup="listbox"
            aria-expanded={countryMenuOpen}
            onClick={() => setCountryMenuOpen((open) => !open)}
            className={`vn-phone-country-trigger ${heightClass} flex w-full items-center justify-between gap-0.5 px-1.5 text-left text-[11px] font-semibold text-slate-800`}
          >
            <span className="flex min-w-0 items-center gap-0.5 truncate">
              <span aria-hidden="true">{selectedCountry.flag}</span>
              <span>+84</span>
            </span>
            <span className="text-[9px] text-slate-400" aria-hidden="true">
              ▾
            </span>
          </button>

          {countryMenuOpen ? (
            <div
              role="listbox"
              className="absolute left-0 top-[calc(100%+4px)] z-30 w-[148px] overflow-hidden rounded-xl border border-orange-100 bg-white py-1 shadow-lg shadow-orange-100/80"
            >
              {PHONE_COUNTRY_OPTIONS.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  role="option"
                  aria-selected={country.code === countryCode}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-orange-50"
                  onClick={() => handleCountrySelect(country.code)}
                >
                  <span aria-hidden="true">{country.flag}</span>
                  <span>
                    {country.code === "+84"
                      ? "+84 Việt Nam"
                      : country.label}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-r-xl px-2.5">
          <Phone className="vn-phone-icon h-4 w-4 shrink-0 text-orange-500" />
          <input
            id={inputId}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            name="phone"
            value={value}
            required={required}
            onChange={(event) => {
              onChange(event.target.value.replace(/[^\d\s]/g, ""));
            }}
            placeholder={inputPlaceholder}
            className={`${heightClass} w-full min-w-0 flex-1 bg-transparent ${textClass} outline-none placeholder:text-slate-400 ${isB2b ? "placeholder:text-[#8b96a5]" : ""} ${inputClassName}`}
          />
        </div>
      </div>

      {hideHint || isB2b ? null : (
        <p className="vn-phone-hint mt-1 text-[11px] leading-4 text-slate-500">
          {VN_PHONE_HINT}
        </p>
      )}
      {showError ? (
        <p className="vn-phone-error mt-0.5 text-[11px] font-medium leading-4 text-red-500">
          {VN_PHONE_ERROR}
        </p>
      ) : null}

      {isClient && notice && portalRoot
        ? createPortal(notice, portalRoot)
        : null}
    </div>
  );
}
