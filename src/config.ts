const env =
  import.meta.env ?? (typeof process !== "undefined" ? process.env : {});
export const profile = {
  name: "Sam Wolves",
  firstName: "Sam",
  lastName: "Wolves",
  title: "REALTOR",
  phone: "+15878895723",
  displayPhone: "+1 (587) 889-5723",
  email: "Samuelwall99@outlook.com",
  photo: "/media/sam-portrait.webp",
};
export const settings = {
  siteUrl: env.VITE_PUBLIC_SITE_URL || "",
  contactUrl: env.VITE_PUBLIC_CONTACT_URL || "",
  kDabraUrl: env.VITE_KDABRA_URL || "/intelligence",
  instagram: env.VITE_INSTAGRAM_URL || "",
  youtube: env.VITE_YOUTUBE_URL || "",
  facebook: env.VITE_FACEBOOK_URL || "",
};
export function publicSiteUrl() {
  return (
    settings.siteUrl ||
    (typeof window !== "undefined" ? window.location.origin : "")
  );
}
export function publicContactUrl() {
  return settings.contactUrl || `${publicSiteUrl()}/connect`;
}
export function safeExternalUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:" ? value : "";
  } catch {
    return value.startsWith("/") && !value.startsWith("//") ? value : "";
  }
}
