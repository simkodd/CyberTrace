import { useMemo, useState } from "react";
import { useLevelRunner } from "../engine/levelRunner";
import type { NetworkDevice } from "../engine/levelRunner";
import styles from "./tools.module.css";

const W = 520;
const NODE_W = 150;
const NODE_H = 40;
const ROW = 56; // dikey aralık

type Placed = NetworkDevice & { x: number; y: number; isExternal: boolean };
type Link = [string, string];

// Bağlantıları tek biçime çevirir: ["a","b"], {from,to} ya da {source,target}
function normalizeLinks(raw: unknown): Link[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((l): Link | null => {
      if (Array.isArray(l) && l.length >= 2) return [String(l[0]), String(l[1])];
      if (l && typeof l === "object") {
        const o = l as Record<string, unknown>;
        const a = o.from ?? o.source ?? o.a;
        const b = o.to ?? o.target ?? o.b;
        if (a != null && b != null) return [String(a), String(b)];
      }
      return null;
    })
    .filter((l): l is Link => l !== null);
}

// Özel ağ adresi mi? (10.x, 192.168.x, 172.16–31.x)
function isPrivateIp(ip: string) {
  return /^10\./.test(ip) || /^192\.168\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip);
}

// Dış cihaz: "external": true, ya da IP'si özel ağdan değil / hiç yok (ör. "Internet")
function isExternal(d: NetworkDevice) {
  if (d.external) return true;
  const ip = (d.ip ?? "").trim();
  return ip === "" || !isPrivateIp(ip);
}

// Ağ geçidi: dış cihaza bağlı iç cihaz, ya da adı firewall/gateway/router geçen cihaz
function isGatewayName(d: NetworkDevice) {
  return /firewall|gateway|router/i.test(`${d.id} ${d.label}`);
}

function layout(devices: NetworkDevice[], links: Link[]) {
  const external = new Set(devices.filter(isExternal).map((d) => d.id));
  const gateways = new Set(devices.filter((d) => !external.has(d.id) && isGatewayName(d)).map((d) => d.id));
  for (const [a, b] of links) {
    if (external.has(a) && !external.has(b)) gateways.add(b);
    if (external.has(b) && !external.has(a)) gateways.add(a);
  }

  const columns = [
    { x: 95, list: devices.filter((d) => !external.has(d.id) && !gateways.has(d.id)) },
    { x: W / 2, list: devices.filter((d) => gateways.has(d.id)) },
    { x: W - 95, list: devices.filter((d) => external.has(d.id)) },
  ];

  const tallest = Math.max(1, ...columns.map((c) => c.list.length));
  const height = Math.max(220, tallest * ROW + 24);

  const placed: Placed[] = columns.flatMap(({ x, list }) =>
    list.map((d, i) => ({
      ...d,
      x,
      y: (height * (i + 1)) / (list.length + 1),
      isExternal: external.has(d.id),
    })),
  );
  return { placed, height };
}

/** Ağdaki cihazlar ve bağlantılar. Cihaza tıklayınca ayrıntısı görünür. */
export default function NetworkMap() {
  const { level } = useLevelRunner();
  const network = level?.network;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const links = useMemo(() => normalizeLinks(network?.links), [network]);
  const { placed, height } = useMemo(
    () => (network ? layout(network.devices ?? [], links) : { placed: [], height: 220 }),
    [network, links],
  );
  const byId = new Map(placed.map((d) => [d.id, d]));

  if (placed.length === 0) {
    return <p className={styles.empty}>No network map for this level.</p>;
  }

  const selected = selectedId ? byId.get(selectedId) : undefined;
  const neighbours = selected
    ? links
        .filter(([a, b]) => a === selected.id || b === selected.id)
        .map(([a, b]) => byId.get(a === selected.id ? b : a))
        .filter((d): d is Placed => Boolean(d))
    : [];

  const toggle = (id: string) => setSelectedId((cur) => (cur === id ? null : id));

  return (
    <div className={styles.tool}>
      <svg
        className={styles.map}
        viewBox={`0 0 ${W} ${height}`}
        role="img"
        aria-label="Network map of the company"
      >
        {links.map(([a, b]) => {
          const from = byId.get(a);
          const to = byId.get(b);
          if (!from || !to) return null;
          const active = selected && (a === selected.id || b === selected.id);
          return (
            <line
              key={`${a}-${b}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              className={active ? styles.mapLinkActive : styles.mapLink}
            />
          );
        })}

        {placed.map((d) => (
          <g
            key={d.id}
            className={`${styles.mapNode} ${d.isExternal ? styles.mapNodeExternal : ""} ${
              d.id === selectedId ? styles.mapNodeSelected : ""
            }`}
            transform={`translate(${d.x - NODE_W / 2}, ${d.y - NODE_H / 2})`}
            onClick={() => toggle(d.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter") toggle(d.id);
            }}
            tabIndex={0}
            role="button"
            aria-label={`${d.label}${d.ip ? `, ${d.ip}` : ""}`}
          >
            <rect width={NODE_W} height={NODE_H} rx={6} />
            <text x={NODE_W / 2} y={d.ip ? 16 : 24} className={styles.mapLabel}>
              {d.label}
            </text>
            {d.ip ? (
              <text x={NODE_W / 2} y={31} className={styles.mapIp}>
                {d.ip}
              </text>
            ) : null}
          </g>
        ))}
      </svg>

      {selected ? (
        <p className={styles.help}>
          <strong className={styles.path}>{selected.label}</strong>
          {selected.ip ? ` · ${selected.ip}` : ""}
          {selected.isExternal ? " · outside the company network" : " · internal"}
          {neighbours.length > 0 ? ` · connected to: ${neighbours.map((n) => n.label).join(", ")}` : ""}
        </p>
      ) : (
        <p className={styles.help}>Click a device to see its details. Dashed boxes are outside the company.</p>
      )}
    </div>
  );
}