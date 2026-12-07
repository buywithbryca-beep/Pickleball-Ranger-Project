import { profile, publicSiteUrl } from "../config";
import { createSamVCard } from "./contact";

const files = new Map<string, Promise<File>>();

/** Preload before a share gesture; original approved JPEG is embedded locally. */
export function prepareSamContactFile(): Promise<File> {
  const website = publicSiteUrl();
  const cached = files.get(website);
  if (cached) return cached;
  const promise = (async () => {
    const response = await fetch("/media/sam-vcard.jpg");
    if (!response.ok) throw new Error("Contact photo unavailable");
    const blob = await response.blob();
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return new File(
      [createSamVCard({ ...profile, website }, base64)],
      "Sam-Wolves.vcf",
      {
        type: "text/vcard;charset=utf-8",
      },
    );
  })();
  files.set(website, promise);
  void promise.catch(() => files.delete(website));
  return promise;
}

export function downloadContactFile(file: File): void {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
