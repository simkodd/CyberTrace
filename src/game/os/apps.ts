export type AppId = "files" | "viewer" | "logs" | "packets" | "browser" |"map" | "cipher" | "keyword" | "mail";
export type AppInfo = {
  id: AppId;
  component: string; // level JSON'undaki "apps" listesinde geçen ad
  label: string; // masaüstü ikonunun altındaki yazı
  title: string; // pencere ve görev çubuğu başlığı
  glyph: string; // ikon karesindeki işaret
};

export const APPS: AppInfo[] = [
  { id: "files", component: "FileExplorer", label: "Files", title: "File Explorer", glyph: "▤" },
  { id: "viewer", component: "TextViewer", label: "Viewer", title: "Text Viewer", glyph: "≡" },
  { id: "logs", component: "LogViewer", label: "Logs", title: "Log Viewer", glyph: ">_" },
  { id: "packets", component: "PacketViewer", label: "Packets", title: "Packet Viewer", glyph: "⇄" },
    { id: "map", component: "NetworkMap", label: "Network", title: "Network Map", glyph: "◎" },
  { id: "browser", component: "WebBrowser", label: "Browser", title: "Web Browser", glyph: "◎" },
  { id: "cipher", component: "CipherTool", label: "Cipher", title: "Cipher Tool", glyph: "#" },
  { id: "keyword", component: "KeywordSubmit", label: "Keyword", title: "Submit Keyword", glyph: "*" },
  { id: "mail", component: "MailClient", label: "Mail", title: "Mail", glyph: "@" },
];

export const appById = (id: AppId) => APPS.find((a) => a.id === id)!;