const SITE_BASE = "https://trackd.invalid";
function containsUnsafeUrlCharacters(value: string): boolean {
  return /[\s\\]/u.test(value) || Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127;
  });
}

export type AdvertisingDestination = {
  href: string;
  external: boolean;
};

export function getAdvertisingDestination(
  raw: string | null,
): AdvertisingDestination | null {
  if (!raw || raw.length > 2048 || containsUnsafeUrlCharacters(raw)) {
    return null;
  }

  try {
    if (raw.startsWith("/") && !raw.startsWith("//")) {
      const url = new URL(raw, SITE_BASE);

      if (
        url.origin !== SITE_BASE ||
        !url.pathname.startsWith("/") ||
        url.pathname.startsWith("//") ||
        /%(?:2f|5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(url.pathname)
      ) return null;

      return {
        href: `${url.pathname}${url.search}${url.hash}`,
        external: false,
      };
    }

    if (!raw.startsWith("https://")) return null;

    const url = new URL(raw);

    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password
    ) return null;

    return { href: url.href, external: true };
  } catch {
    return null;
  }
}

// Do not load arbitrary remote images or advertising pixels.
// Artwork is restricted to approved first-party locations. The dedicated
// advertising storage bucket will be configured in the artwork-upload phase.
export function getAdvertisingImage(raw: string | null): string | null {
  if (
    !raw ||
    raw.length > 2048 ||
    containsUnsafeUrlCharacters(raw) ||
    !raw.startsWith("https://")
  ) return null;

  try {
    const url = new URL(raw);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !/\.(png|jpe?g|webp|avif)$/i.test(url.pathname)
    ) return null;

    // Restrict the paths before comparing origins.
    const firstPartyPath =
      url.pathname.startsWith("/advertising/") ||
      url.pathname.startsWith("/ads/");

    if (
      typeof window !== "undefined" &&
      url.origin === window.location.origin &&
      firstPartyPath
    ) return url.href;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (
      supabaseUrl &&
      url.origin === new URL(supabaseUrl).origin &&
      url.pathname.startsWith("/storage/v1/object/public/advertising/")
    ) return url.href;

    return null;
  } catch {
    return null;
  }
}
