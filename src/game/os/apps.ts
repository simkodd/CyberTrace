export type AppId = "files" | "viewer" | "cipher" | "keyword" | "mail";

export type AppInfo = {
  id: AppId;
  label: string; // masaüstü ikonunun altındaki yazı
  title: string; // pencere ve görev çubuğu başlığı
  glyph: string; // ikon karesindeki işaret
  unlockLevel: number; // bu seviyeden itibaren açılır
};

export const APPS: AppInfo[] = [
  { id: "files", label: "Files", title: "File Explorer", glyph: "▤", unlockLevel: 1 },
  { id: "viewer", label: "Viewer", title: "Text Viewer", glyph: "≡", unlockLevel: 1 },
  { id: "cipher", label: "Cipher", title: "Cipher Tool", glyph: "#", unlockLevel: 1 },
  { id: "keyword", label: "Keyword", title: "Submit Keyword", glyph: "*", unlockLevel: 1 },
  { id: "mail", label: "Mail", title: "Mail", glyph: "@", unlockLevel: 2 },
];

export const appById = (id: AppId) => APPS.find((a) => a.id === id)!;