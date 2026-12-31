/** A language a game can be played in. */
export interface Language {
  /** BCP 47 code, which is also what the page says the name is written in. */
  code: string;
  /** Its name, written in that language. */
  name: string;
  /** Its name in English. */
  english: string;
  /** A picture in ./flags. */
  flag: string;
  /** Written on the flag, for a language that is not one country's. */
  letter?: string;
  rtl?: boolean;
}

/** The crayon flags of Once Upon a Doodle's language picker, by name. */
const flags = import.meta.glob<string>("./flags/*.webp", {
  eager: true,
  import: "default",
});

/**
 * The languages of a game, each by its flag and its name written in that
 * language, so anybody finds their own without reading any other.
 */
export function LanguageList({
  languages,
}: {
  languages: readonly Language[];
}) {
  return (
    <ul className="language-list">
      {languages.map((language) => (
        <li key={language.code}>
          <span className="language-flag" aria-hidden="true">
            <img
              src={flags[`./flags/${language.flag}.webp`]}
              alt=""
              width="96"
              height="64"
              loading="lazy"
              decoding="async"
            />
            {language.letter && (
              <span lang={language.code}>{language.letter}</span>
            )}
          </span>
          <span lang={language.code} dir={language.rtl ? "rtl" : undefined}>
            {language.name}
          </span>
          {language.name !== language.english && (
            <span className="visually-hidden"> ({language.english})</span>
          )}
        </li>
      ))}
    </ul>
  );
}
