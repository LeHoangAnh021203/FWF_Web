export const VN_MOBILE_REGEX = /^(0?)(3|5|7|8|9)\d{8}$/;

export const PHONE_COUNTRY_OPTIONS = [
  { code: "+84", label: "Việt Nam", flag: "🇻🇳", placeholder: "912 345 678" },
  { code: "other", label: "Khác", flag: "🌐", placeholder: "912 345 678" },
] as const;

export type PhoneCountryCode = (typeof PHONE_COUNTRY_OPTIONS)[number]["code"];

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

/** Normalize user input to local VN format starting with 0 (10 digits). */
export function normalizeVnPhone(localNumber: string) {
  const digits = digitsOnly(localNumber);
  if (digits.startsWith("84") && digits.length >= 11) {
    return `0${digits.slice(2)}`;
  }
  if (digits.startsWith("0")) return digits;
  return digits ? `0${digits}` : "";
}

export function isValidVnPhone(localNumber: string) {
  const digits = digitsOnly(localNumber);
  if (!digits) return false;
  return VN_MOBILE_REGEX.test(digits);
}

/** Show inline error once the user has typed something that cannot become valid. */
export function isInvalidVnPhoneFormat(localNumber: string) {
  const digits = digitsOnly(localNumber);
  if (!digits || isValidVnPhone(digits)) return false;

  if (digits.startsWith("0")) {
    if (digits.length > 10) return true;
    return digits.length >= 2 && !/^0[35789]/.test(digits);
  }

  if (digits.length > 9) return true;
  return !/^[35789]/.test(digits);
}

export const VN_PHONE_HINT =
  "10 số, bắt đầu bằng 03 / 05 / 07 / 08 / 09. Có thể nhập 912… hoặc 0912…";

export const VN_PHONE_ERROR = "Số điện thoại Việt Nam chưa đúng định dạng.";

export const VN_PHONE_REQUIRED_ALERT =
  "Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số, bắt đầu bằng 03/05/07/08/09).";
