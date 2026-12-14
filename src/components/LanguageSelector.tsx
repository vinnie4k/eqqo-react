"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../providers/TranslatorProvider";

export interface LanguageSelectorProps {
  languages?: string[];
  textStyle?: "abbreviated" | "default";
  className?: string;
  variant?: "default" | "searchable";
  position?: "topRight" | "topLeft" | "bottomRight" | "bottomLeft";
  appearance?: "light" | "dark";
}

const LANGUAGE_DATA: Record<string, { full: string; abbreviated: string }> = {
  ace: { full: "Bahsa Acèh", abbreviated: "ACE" },
  af: { full: "Afrikaans", abbreviated: "AF" },
  an: { full: "Aragonés", abbreviated: "AN" },
  ar: { full: "العربية", abbreviated: "AR" },
  as: { full: "অসমীয়া", abbreviated: "AS" },
  ay: { full: "Aymar aru", abbreviated: "AY" },
  az: { full: "Azərbaycanca", abbreviated: "AZ" },
  ba: { full: "Башҡортса", abbreviated: "BA" },
  be: { full: "Беларуская", abbreviated: "BE" },
  bg: { full: "Български", abbreviated: "BG" },
  bho: { full: "भोजपुरी", abbreviated: "BHO" },
  bn: { full: "বাংলা", abbreviated: "BN" },
  br: { full: "Brezhoneg", abbreviated: "BR" },
  bs: { full: "Bosanski", abbreviated: "BS" },
  ca: { full: "Català", abbreviated: "CA" },
  ceb: { full: "Cebuano", abbreviated: "CEB" },
  ckb: { full: "کوردیی ناوەندی", abbreviated: "CKB" },
  cs: { full: "Čeština", abbreviated: "CS" },
  cy: { full: "Cymraeg", abbreviated: "CY" },
  da: { full: "Dansk", abbreviated: "DA" },
  de: { full: "Deutsch", abbreviated: "DE" },
  "de-ch": { full: "Deutsch (Schweiz)", abbreviated: "DE-CH" },
  "de-de": { full: "Deutsch (Deutschland)", abbreviated: "DE-DE" },
  el: { full: "Ελληνικά", abbreviated: "EL" },
  en: { full: "English", abbreviated: "EN" },
  "en-gb": { full: "English (British)", abbreviated: "EN-GB" },
  "en-us": { full: "English (American)", abbreviated: "EN-US" },
  eo: { full: "Esperanto", abbreviated: "EO" },
  es: { full: "Español", abbreviated: "ES" },
  "es-419": { full: "Español (Latinoamericano)", abbreviated: "ES-419" },
  "es-es": { full: "Español (España)", abbreviated: "ES-ES" },
  et: { full: "Eesti", abbreviated: "ET" },
  eu: { full: "Euskara", abbreviated: "EU" },
  fa: { full: "فارسی", abbreviated: "FA" },
  fi: { full: "Suomi", abbreviated: "FI" },
  fr: { full: "Français", abbreviated: "FR" },
  "fr-ca": { full: "Français (Canada)", abbreviated: "FR-CA" },
  "fr-fr": { full: "Français (France)", abbreviated: "FR-FR" },
  ga: { full: "Gaeilge", abbreviated: "GA" },
  gl: { full: "Galego", abbreviated: "GL" },
  gn: { full: "Avañe'ẽ", abbreviated: "GN" },
  gom: { full: "कोंकणी", abbreviated: "GOM" },
  gu: { full: "ગુજરાતી", abbreviated: "GU" },
  ha: { full: "Hausa", abbreviated: "HA" },
  he: { full: "עברית", abbreviated: "HE" },
  hi: { full: "हिन्दी", abbreviated: "HI" },
  hr: { full: "Hrvatski", abbreviated: "HR" },
  ht: { full: "Kreyòl ayisyen", abbreviated: "HT" },
  hu: { full: "Magyar", abbreviated: "HU" },
  hy: { full: "Հայերեն", abbreviated: "HY" },
  id: { full: "Bahasa Indonesia", abbreviated: "ID" },
  ig: { full: "Igbo", abbreviated: "IG" },
  is: { full: "Íslenska", abbreviated: "IS" },
  it: { full: "Italiano", abbreviated: "IT" },
  ja: { full: "日本語", abbreviated: "JA" },
  jv: { full: "Basa Jawa", abbreviated: "JV" },
  ka: { full: "ქართული", abbreviated: "KA" },
  kk: { full: "Қазақ тілі", abbreviated: "KK" },
  kmr: { full: "Kurdî (Kurmancî)", abbreviated: "KMR" },
  ko: { full: "한국어", abbreviated: "KO" },
  ky: { full: "Кыргызча", abbreviated: "KY" },
  la: { full: "Latina", abbreviated: "LA" },
  lb: { full: "Lëtzebuergesch", abbreviated: "LB" },
  lmo: { full: "Lombard", abbreviated: "LMO" },
  ln: { full: "Lingála", abbreviated: "LN" },
  lt: { full: "Lietuvių", abbreviated: "LT" },
  lv: { full: "Latviešu", abbreviated: "LV" },
  mai: { full: "मैथिली", abbreviated: "MAI" },
  mg: { full: "Malagasy", abbreviated: "MG" },
  mi: { full: "Te Reo Māori", abbreviated: "MI" },
  mk: { full: "Македонски", abbreviated: "MK" },
  ml: { full: "മലയാളം", abbreviated: "ML" },
  mn: { full: "Монгол", abbreviated: "MN" },
  mr: { full: "मराठी", abbreviated: "MR" },
  ms: { full: "Bahasa Melayu", abbreviated: "MS" },
  mt: { full: "Malti", abbreviated: "MT" },
  my: { full: "မြန်မာ", abbreviated: "MY" },
  nb: { full: "Norsk Bokmål", abbreviated: "NB" },
  ne: { full: "नेपाली", abbreviated: "NE" },
  nl: { full: "Nederlands", abbreviated: "NL" },
  oc: { full: "Occitan", abbreviated: "OC" },
  om: { full: "Afaan Oromoo", abbreviated: "OM" },
  pa: { full: "ਪੰਜਾਬੀ", abbreviated: "PA" },
  pag: { full: "Pangasinan", abbreviated: "PAG" },
  pam: { full: "Kapampangan", abbreviated: "PAM" },
  pl: { full: "Polski", abbreviated: "PL" },
  prs: { full: "دری", abbreviated: "PRS" },
  ps: { full: "پښتو", abbreviated: "PS" },
  pt: { full: "Português", abbreviated: "PT" },
  "pt-br": { full: "Português (Brasileiro)", abbreviated: "PT-BR" },
  "pt-pt": { full: "Português (Europeu)", abbreviated: "PT-PT" },
  qu: { full: "Runa Simi", abbreviated: "QU" },
  ro: { full: "Română", abbreviated: "RO" },
  ru: { full: "Русский", abbreviated: "RU" },
  sa: { full: "संस्कृतम्", abbreviated: "SA" },
  scn: { full: "Sicilianu", abbreviated: "SCN" },
  sk: { full: "Slovenčina", abbreviated: "SK" },
  sl: { full: "Slovenščina", abbreviated: "SL" },
  sq: { full: "Shqip", abbreviated: "SQ" },
  sr: { full: "Српски", abbreviated: "SR" },
  st: { full: "Sesotho", abbreviated: "ST" },
  su: { full: "Basa Sunda", abbreviated: "SU" },
  sv: { full: "Svenska", abbreviated: "SV" },
  sw: { full: "Kiswahili", abbreviated: "SW" },
  ta: { full: "தமிழ்", abbreviated: "TA" },
  te: { full: "తెలుగు", abbreviated: "TE" },
  tg: { full: "Тоҷикӣ", abbreviated: "TG" },
  th: { full: "ไทย", abbreviated: "TH" },
  tk: { full: "Türkmençe", abbreviated: "TK" },
  tl: { full: "Tagalog", abbreviated: "TL" },
  tn: { full: "Setswana", abbreviated: "TN" },
  tr: { full: "Türkçe", abbreviated: "TR" },
  ts: { full: "Xitsonga", abbreviated: "TS" },
  tt: { full: "Татарча", abbreviated: "TT" },
  uk: { full: "Українська", abbreviated: "UK" },
  ur: { full: "اردو", abbreviated: "UR" },
  uz: { full: "Oʻzbekcha", abbreviated: "UZ" },
  vi: { full: "Tiếng Việt", abbreviated: "VI" },
  wo: { full: "Wolof", abbreviated: "WO" },
  xh: { full: "isiXhosa", abbreviated: "XH" },
  yi: { full: "ייִדיש", abbreviated: "YI" },
  yue: { full: "粵語", abbreviated: "YUE" },
  zh: { full: "中文", abbreviated: "ZH" },
  "zh-hans": { full: "中文 (简体)", abbreviated: "ZH-HANS" },
  "zh-hant": { full: "中文 (繁體)", abbreviated: "ZH-HANT" },
  zu: { full: "isiZulu", abbreviated: "ZU" },
};

const normalizeLanguageCode = (lang: string): string => {
  return lang.toLowerCase();
};

const getLanguageData = (lang: string) => {
  return LANGUAGE_DATA[normalizeLanguageCode(lang)];
};

const ALL_LANGUAGES = Object.keys(LANGUAGE_DATA);

export function LanguageSelector({
  languages = ALL_LANGUAGES,
  textStyle = "default",
  className = "",
  variant = "default",
  position = "topRight",
  appearance = "light",
}: LanguageSelectorProps) {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const initialLanguageRef = useRef(currentLanguage);

  const isAtBottom = position?.startsWith("bottom");
  const isAtRight = position?.endsWith("Right");
  const dropdownPosition = isAtBottom ? "above" : "below";

  useEffect(() => {
    const styleId = "eqqo-language-selector-keyframes";
    if (!document.getElementById(styleId)) {
      const styleSheet = document.createElement("style");
      styleSheet.id = styleId;
      styleSheet.textContent = `
        @keyframes eqqo-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes eqqo-dropdown-enter {
          0% {
            opacity: 0;
            transform: translateY(-8px) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes eqqo-dropdown-enter-above {
          0% {
            opacity: 0;
            transform: translateY(8px) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `;
      document.head.appendChild(styleSheet);
    }
  }, []);

  const colors = {
    light: {
      buttonBg: "#ffffff",
      buttonBorder: "#e5e7eb",
      buttonShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
      buttonShadowHover: "0 2px 6px rgba(0, 0, 0, 0.08)",
      buttonShadowOpen: "0 2px 8px rgba(0, 0, 0, 0.1)",
      iconColor: "#9ca3af",
      dropdownBg: "#ffffff",
      dropdownBorder: "#e5e7eb",
      dropdownShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      searchBg: "#fafafa",
      searchBorder: "#f3f4f6",
      inputBg: "#ffffff",
      inputBorder: "#e5e7eb",
      inputBorderFocus: "#d1d5db",
      textPrimary: "#1f2937",
      textSecondary: "#374151",
      textTertiary: "#9ca3af",
      itemSelectedBg: "#f3f4f6",
      itemHoverBg: "#f9fafb",
      checkmarkColor: "#6b7280",
      spinnerBorder: "#e5e7eb",
      spinnerTop: "#3b82f6",
    },
    dark: {
      buttonBg: "#1f2937",
      buttonBorder: "#374151",
      buttonShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
      buttonShadowHover: "0 2px 6px rgba(0, 0, 0, 0.4)",
      buttonShadowOpen: "0 2px 8px rgba(0, 0, 0, 0.5)",
      iconColor: "#9ca3af",
      dropdownBg: "#1f2937",
      dropdownBorder: "#374151",
      dropdownShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)",
      searchBg: "#111827",
      searchBorder: "#374151",
      inputBg: "#111827",
      inputBorder: "#374151",
      inputBorderFocus: "#4b5563",
      textPrimary: "#f9fafb",
      textSecondary: "#e5e7eb",
      textTertiary: "#9ca3af",
      itemSelectedBg: "#374151",
      itemHoverBg: "#2d3748",
      checkmarkColor: "#9ca3af",
      spinnerBorder: "#374151",
      spinnerTop: "#3b82f6",
    },
  };

  const theme = colors[appearance];

  const getContainerStyle = () => {
    if (!position) return {};

    const baseStyle: React.CSSProperties = {
      position: "fixed",
      zIndex: 9999,
    };

    switch (position) {
      case "topRight":
        return { ...baseStyle, top: "20px", right: "20px" };
      case "topLeft":
        return { ...baseStyle, top: "20px", left: "20px" };
      case "bottomRight":
        return { ...baseStyle, bottom: "20px", right: "20px" };
      case "bottomLeft":
        return { ...baseStyle, bottom: "20px", left: "20px" };
      default:
        return {};
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLanguageChange = async (lang: string) => {
    setIsOpen(false);
    setSearchQuery("");
    try {
      await switchLanguage(lang);
    } catch (error) {
      console.error("Failed to switch language:", error);
    }
  };

  const getLanguageDisplay = (lang: string) => {
    const data = getLanguageData(lang);
    if (!data) return lang;

    return textStyle === "abbreviated" ? data.abbreviated : data.full;
  };

  const getOrderedLanguages = (langs: string[]) => {
    if (currentLanguage === initialLanguageRef.current) {
      return [
        currentLanguage,
        ...langs.filter((lang) => lang !== currentLanguage),
      ];
    }
    return langs;
  };

  const filteredLanguages = getOrderedLanguages(
    variant === "searchable"
      ? languages.filter((lang) => {
          const data = getLanguageData(lang);
          if (!data) return false;
          const query = searchQuery.toLowerCase();
          return (
            data.full.toLowerCase().includes(query) ||
            data.abbreviated.toLowerCase().includes(query) ||
            lang.toLowerCase().includes(query)
          );
        })
      : languages
  );

  const currentLanguageData = getLanguageData(currentLanguage);

  return (
    <div
      ref={dropdownRef}
      className={className}
      style={{
        ...getContainerStyle(),
        position: position ? "fixed" : "relative",
        display: "inline-block",
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <div
        style={{ position: "relative", display: "inline-block" }}
        data-no-translate="true"
      >
        <button
          onClick={() => !isLoading && setIsOpen(!isOpen)}
          disabled={isLoading}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "48px",
            height: "48px",
            padding: 0,
            backgroundColor: theme.buttonBg,
            border: `1.5px solid ${theme.buttonBorder}`,
            borderRadius: "50%",
            cursor: isLoading ? "not-allowed" : "pointer",
            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
            outline: "none",
            opacity: isLoading ? 0.6 : 1,
            boxShadow: isOpen ? theme.buttonShadowOpen : theme.buttonShadow,
            WebkitTapHighlightColor: "transparent",
          }}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label="Select language"
          onMouseEnter={(e) => {
            if (!isLoading && !isOpen) {
              e.currentTarget.style.boxShadow = theme.buttonShadowHover;
              e.currentTarget.style.transform = "scale(1.05)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isOpen) {
              e.currentTarget.style.boxShadow = theme.buttonShadow;
            }
            e.currentTarget.style.transform = "scale(1)";
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = "none";
          }}
        >
          {isLoading ? (
            <span
              style={{
                display: "inline-block",
                width: "20px",
                height: "20px",
                border: `2px solid ${theme.spinnerBorder}`,
                borderTop: `2px solid ${theme.spinnerTop}`,
                borderRadius: "50%",
                animation: "eqqo-spin 0.6s linear infinite",
              }}
            />
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                color: theme.iconColor,
              }}
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M12 3c2.5 3 2.5 6 2.5 9s0 6-2.5 9M12 3c-2.5 3-2.5 6-2.5 9s0 6 2.5 9M3.5 12h17"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M6 6.5c2 1 4 1.5 6 1.5s4-.5 6-1.5M6 17.5c2-1 4-1.5 6-1.5s4 .5 6 1.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>

        {!isLoading && currentLanguageData && (
          <div
            style={{
              position: "absolute",
              top: "-4px",
              right: "-4px",
              minWidth: "26px",
              height: "26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 600,
              color: theme.textPrimary,
              backgroundColor: theme.buttonBg,
              border: `1.5px solid ${theme.buttonBorder}`,
              borderRadius: "13px",
              boxShadow: theme.buttonShadow,
              pointerEvents: "none",
              padding: "0 6px",
            }}
          >
            {currentLanguageData.abbreviated}
          </div>
        )}
      </div>

      {isOpen && (
        <div
          role="listbox"
          style={{
            position: "absolute",
            ...(dropdownPosition === "below"
              ? { top: "calc(100% + 8px)" }
              : { bottom: "calc(100% + 8px)" }),
            ...(isAtRight ? { right: 0 } : { left: 0 }),
            minWidth: textStyle === "abbreviated" ? "120px" : "200px",
            backgroundColor: theme.dropdownBg,
            border: `1.5px solid ${theme.dropdownBorder}`,
            borderRadius: "14px",
            boxShadow: theme.dropdownShadow,
            zIndex: 1000,
            overflow: "hidden",
            animation:
              dropdownPosition === "below"
                ? "eqqo-dropdown-enter 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards"
                : "eqqo-dropdown-enter-above 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards",
            transformOrigin:
              dropdownPosition === "below"
                ? isAtRight
                  ? "top right"
                  : "top left"
                : isAtRight
                ? "bottom right"
                : "bottom left",
          }}
        >
          {variant === "searchable" && (
            <div
              data-no-translate="true"
              style={{
                padding: "10px",
                borderBottom: `1px solid ${theme.searchBorder}`,
                backgroundColor: theme.searchBg,
              }}
            >
              <div style={{ position: "relative" }}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: theme.textTertiary,
                    pointerEvents: "none",
                  }}
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M11 11L14 14"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search languages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px 8px 34px",
                    border: `1.5px solid ${theme.inputBorder}`,
                    borderRadius: "10px",
                    fontSize: "14px",
                    outline: "none",
                    backgroundColor: theme.inputBg,
                    color: theme.textPrimary,
                    transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = theme.inputBorderFocus;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = theme.inputBorder;
                  }}
                  autoFocus
                />
              </div>
            </div>
          )}

          <div
            data-no-translate="true"
            style={{
              maxHeight: "220px",
              overflowY: "auto",
              padding: "4px",
            }}
          >
            {filteredLanguages.length > 0 ? (
              filteredLanguages.map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  disabled={lang === currentLanguage}
                  role="option"
                  aria-selected={lang === currentLanguage}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "10px 12px",
                    backgroundColor:
                      lang === currentLanguage
                        ? theme.itemSelectedBg
                        : "transparent",
                    border: "none",
                    borderRadius: "10px",
                    cursor: lang === currentLanguage ? "default" : "pointer",
                    fontSize: "14px",
                    fontWeight: lang === currentLanguage ? 500 : 400,
                    color:
                      lang === currentLanguage
                        ? theme.textPrimary
                        : theme.textSecondary,
                    textAlign: "left",
                    transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                  onMouseEnter={(e) => {
                    if (lang !== currentLanguage) {
                      e.currentTarget.style.backgroundColor = theme.itemHoverBg;
                      e.currentTarget.style.transform = "translateX(2px)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      lang === currentLanguage
                        ? theme.itemSelectedBg
                        : "transparent";
                    e.currentTarget.style.transform = "translateX(0)";
                  }}
                >
                  {getLanguageDisplay(lang)}
                  {lang === currentLanguage && (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      style={{ color: theme.checkmarkColor }}
                    >
                      <path
                        d="M13 4L6 11L3 8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              ))
            ) : (
              <div
                style={{
                  padding: "16px 12px",
                  textAlign: "center",
                  color: theme.textTertiary,
                  fontSize: "14px",
                }}
              >
                No languages found
              </div>
            )}
          </div>

          <div
            style={{
              padding: "8px 12px",
              borderTop: `1px solid ${theme.searchBorder}`,
              textAlign: "center",
              fontSize: "12px",
              color: theme.textTertiary,
            }}
          >
            Powered by{" "}
            <a
              href="https://eqqo.dev"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: theme.textSecondary,
                textDecoration: "none",
                fontWeight: 500,
                transition: "color 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = theme.textPrimary;
                e.currentTarget.style.textDecoration = "underline";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = theme.textSecondary;
                e.currentTarget.style.textDecoration = "none";
              }}
            >
              <span data-no-translate="true">Eqqo</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
