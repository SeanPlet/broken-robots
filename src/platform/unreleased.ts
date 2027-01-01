// The feature toggle for games that are not on the live site yet.
//
// It is settled when the site is built, so what it hides is left out of the
// build, not just out of sight. scripts/build/unreleased.ts decides: on while
// developing (`npm run dev`) and in `npm run build:unreleased`, off in the
// build that is published. See docs/ARCHITECTURE.md.
declare const __SHOW_UNRELEASED__: boolean | undefined;

/** Whether games with the visibility "unreleased" are shown. */
export const showUnreleased: boolean =
  typeof __SHOW_UNRELEASED__ === "boolean"
    ? __SHOW_UNRELEASED__
    : // Node, which reads the catalogue as it is for the unit tests.
      process.env.SHOW_UNRELEASED === "true";
