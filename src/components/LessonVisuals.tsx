import type { LessonVisualType } from '../types';

interface LessonVisualsProps {
  type: LessonVisualType;
  interactiveItems?: Array<{ id: string; label: string; detail: string }>;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
}

export function LessonVisuals({
  type,
  interactiveItems,
  selectedHotspotId,
  onSelectHotspot,
}: LessonVisualsProps) {
  return (
    <div className="w-full rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[8px] bg-white p-2 border border-[var(--line)]">
          {renderGraphic(type)}
        </div>
        {interactiveItems && interactiveItems.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {interactiveItems.map((item, idx) => {
              const active = selectedHotspotId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectHotspot?.(item.id)}
                  className={`flex min-h-[48px] items-start gap-3 rounded-[8px] border px-4 py-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--link)] bg-[var(--panel)] text-[var(--text)]'
                      : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:border-[var(--link)]'
                  }`}
                >
                  <span
                    className={`mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--text)]'
                        : 'bg-[var(--field)] text-[var(--muted)]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text)]">{item.label}</div>
                    {active && (
                      <div className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                        {item.detail}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function renderGraphic(type: LessonVisualType) {
  switch (type) {
    case 'network-overview':
    case 'nodes-links':
    case 'lan-room':
    case 'man-city':
    case 'wan-internet':
    case 'internet-path':
      return (
        <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Network topology path">
          <line x1="115" y1="105" x2="250" y2="105" stroke="#1D4ED8" strokeWidth="3" />
          <line x1="290" y1="105" x2="400" y2="105" stroke="#1D4ED8" strokeWidth="3" strokeDasharray="8 6" className="animate-packet-flow" />
          <line x1="440" y1="105" x2="545" y2="62" stroke="#047857" strokeWidth="2.5" />
          <line x1="440" y1="105" x2="545" y2="148" stroke="#047857" strokeWidth="2.5" />
          <rect x="45" y="75" width="90" height="60" rx="8" fill="#FFFFFF" stroke="#0B2D6B" strokeWidth="2" />
          <text x="90" y="103" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0F172A">Host PC</text>
          <text x="90" y="121" textAnchor="middle" fontSize="10" fill="#64748B">192.168.1.10</text>
          <rect x="230" y="78" width="84" height="54" rx="8" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
          <text x="272" y="104" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Switch</text>
          <text x="272" y="120" textAnchor="middle" fontSize="10" fill="#64748B">Layer 2</text>
          <circle cx="420" cy="105" r="30" fill="#0B2D6B" />
          <text x="420" y="103" textAnchor="middle" fontSize="12" fontWeight="600" fill="#FFFFFF">Router</text>
          <text x="420" y="118" textAnchor="middle" fontSize="9" fill="#E2E8F0">Gateway</text>
          <rect x="520" y="34" width="95" height="52" rx="8" fill="#FFFFFF" stroke="#047857" strokeWidth="2" />
          <text x="567" y="58" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Server</text>
          <text x="567" y="74" textAnchor="middle" fontSize="10" fill="#64748B">Port 443</text>
          <rect x="520" y="122" width="95" height="52" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <text x="567" y="146" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Printer</text>
          <text x="567" y="162" textAnchor="middle" fontSize="10" fill="#64748B">Shared</text>
        </svg>
      );

    case 'client-server-p2p':
      return (
        <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Client-Server vs Peer-to-Peer">
          <rect x="20" y="16" width="285" height="178" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="162" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B2D6B">Client – Server</text>
          <rect x="122" y="58" width="80" height="40" rx="6" fill="#0B2D6B" />
          <text x="162" y="82" textAnchor="middle" fontSize="12" fontWeight="600" fill="#FFFFFF">Server</text>
          <line x1="142" y1="98" x2="80" y2="138" stroke="#1D4ED8" strokeWidth="2" />
          <line x1="182" y1="98" x2="244" y2="138" stroke="#1D4ED8" strokeWidth="2" />
          <rect x="44" y="138" width="72" height="36" rx="6" fill="#EFF6FF" stroke="#1D4ED8" />
          <text x="80" y="160" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">Client A</text>
          <rect x="208" y="138" width="72" height="36" rx="6" fill="#EFF6FF" stroke="#1D4ED8" />
          <text x="244" y="160" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">Client B</text>

          <rect x="335" y="16" width="285" height="178" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="477" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#047857">Peer-to-Peer (P2P)</text>
          <line x1="405" y1="86" x2="550" y2="86" stroke="#047857" strokeWidth="2" />
          <line x1="405" y1="86" x2="477" y2="152" stroke="#047857" strokeWidth="2" />
          <line x1="550" y1="86" x2="477" y2="152" stroke="#047857" strokeWidth="2" />
          <rect x="370" y="66" width="70" height="36" rx="6" fill="#ECFDF5" stroke="#047857" />
          <text x="405" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">Peer 1</text>
          <rect x="515" y="66" width="70" height="36" rx="6" fill="#ECFDF5" stroke="#047857" />
          <text x="550" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">Peer 2</text>
          <rect x="442" y="136" width="70" height="36" rx="6" fill="#ECFDF5" stroke="#047857" />
          <text x="477" y="158" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">Peer 3</text>
        </svg>
      );

    case 'bits-bytes':
    case 'comm-duplex':
    case 'transmission-media':
    case 'perf-jitter':
      return (
        <svg viewBox="0 0 640 200" className="w-full h-auto" role="img" aria-label="Digital vs Analog signal waveform">
          <rect x="20" y="16" width="286" height="168" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="163" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B2D6B">Digital Signal (0 &amp; 1)</text>
          <polyline
            points="44,135 80,135 80,75 125,75 125,135 165,135 165,75 215,75 215,135 280,135"
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="3.5"
          />
          <text x="102" y="66" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#1D4ED8">1</text>
          <text x="145" y="153" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#64748B">0</text>
          <text x="190" y="66" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#1D4ED8">1</text>
          <text x="163" y="172" textAnchor="middle" fontSize="11" fill="#475569">8 bits = 1 byte</text>

          <rect x="334" y="16" width="286" height="168" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="477" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">Analog Wave (Continuous)</text>
          <path
            d="M 358 108 Q 392 48, 426 108 T 494 108 T 562 108 T 598 108"
            fill="none"
            stroke="#E5A91A"
            strokeWidth="3.5"
          />
          <text x="477" y="172" textAnchor="middle" fontSize="11" fill="#475569">Smoothly varying frequency &amp; amplitude</text>
        </svg>
      );

    case 'ip-addressing':
    case 'mac-ports':
    case 'ip-dhcp-subnet':
    case 'nat-port-forward':
    case 'dns-lookup':
      return (
        <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="IP and Port addressing breakdown">
          <rect x="24" y="20" width="592" height="165" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="320" y="48" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B2D6B">Addressing Layers: Hardware + Network + App</text>
          <rect x="46" y="72" width="166" height="86" rx="8" fill="#F8FAFC" stroke="#94A3B8" />
          <text x="129" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">MAC (Layer 2)</text>
          <text x="129" y="120" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono, ui-monospace, monospace" fontWeight="600" fill="#0F172A">3C:52:82:1A:44:09</text>
          <text x="129" y="142" textAnchor="middle" fontSize="10" fill="#64748B">48-bit physical NIC ID</text>

          <rect x="237" y="72" width="166" height="86" rx="8" fill="#EFF6FF" stroke="#1D4ED8" />
          <text x="320" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">IPv4 (Layer 3)</text>
          <text x="320" y="120" textAnchor="middle" fontSize="14" fontFamily="JetBrains Mono, ui-monospace, monospace" fontWeight="700" fill="#0F172A">192.168.1.10</text>
          <text x="320" y="142" textAnchor="middle" fontSize="10" fill="#475569">Mask /24 · Gateway .1</text>

          <rect x="428" y="72" width="166" height="86" rx="8" fill="#FEF3C7" stroke="#E5A91A" />
          <text x="511" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">Port (Layer 4)</text>
          <text x="511" y="120" textAnchor="middle" fontSize="14" fontFamily="JetBrains Mono, ui-monospace, monospace" fontWeight="700" fill="#0F172A">:443 HTTPS</text>
          <text x="511" y="142" textAnchor="middle" fontSize="10" fill="#78350F">DNS :53 · SSH :22</text>
        </svg>
      );

    case 'topologies-1':
    case 'topologies-2':
      return (
        <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Bus, Star, Ring, and Mesh Topologies">
          <rect x="16" y="18" width="142" height="168" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="87" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B2D6B">Bus</text>
          <line x1="34" y1="105" x2="140" y2="105" stroke="#0F172A" strokeWidth="3" />
          <circle cx="52" cy="76" r="8" fill="#1D4ED8" /><line x1="52" y1="84" x2="52" y2="105" stroke="#64748B" strokeWidth="2" />
          <circle cx="87" cy="134" r="8" fill="#1D4ED8" /><line x1="87" y1="126" x2="87" y2="105" stroke="#64748B" strokeWidth="2" />
          <circle cx="122" cy="76" r="8" fill="#1D4ED8" /><line x1="122" y1="84" x2="122" y2="105" stroke="#64748B" strokeWidth="2" />

          <rect x="171" y="18" width="142" height="168" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="242" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B2D6B">Star</text>
          <line x1="242" y1="108" x2="205" y2="75" stroke="#1D4ED8" strokeWidth="2" />
          <line x1="242" y1="108" x2="279" y2="75" stroke="#1D4ED8" strokeWidth="2" />
          <line x1="242" y1="108" x2="205" y2="146" stroke="#1D4ED8" strokeWidth="2" />
          <line x1="242" y1="108" x2="279" y2="146" stroke="#1D4ED8" strokeWidth="2" />
          <rect x="228" y="96" width="28" height="24" rx="4" fill="#0B2D6B" />
          <circle cx="205" cy="75" r="8" fill="#1D4ED8" /><circle cx="279" cy="75" r="8" fill="#1D4ED8" />
          <circle cx="205" cy="146" r="8" fill="#1D4ED8" /><circle cx="279" cy="146" r="8" fill="#1D4ED8" />

          <rect x="326" y="18" width="142" height="168" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="397" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B2D6B">Ring</text>
          <circle cx="397" cy="112" r="36" fill="none" stroke="#047857" strokeWidth="2.5" />
          <circle cx="397" cy="76" r="8" fill="#047857" /><circle cx="433" cy="112" r="8" fill="#047857" />
          <circle cx="397" cy="148" r="8" fill="#047857" /><circle cx="361" cy="112" r="8" fill="#047857" />

          <rect x="481" y="18" width="142" height="168" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="552" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B2D6B">Mesh</text>
          <line x1="520" y1="80" x2="584" y2="80" stroke="#E5A91A" strokeWidth="2" />
          <line x1="520" y1="145" x2="584" y2="145" stroke="#E5A91A" strokeWidth="2" />
          <line x1="520" y1="80" x2="520" y2="145" stroke="#E5A91A" strokeWidth="2" />
          <line x1="584" y1="80" x2="584" y2="145" stroke="#E5A91A" strokeWidth="2" />
          <line x1="520" y1="80" x2="584" y2="145" stroke="#E5A91A" strokeWidth="2" />
          <line x1="584" y1="80" x2="520" y2="145" stroke="#E5A91A" strokeWidth="2" />
          <circle cx="520" cy="80" r="8" fill="#B45309" /><circle cx="584" cy="80" r="8" fill="#B45309" />
          <circle cx="520" cy="145" r="8" fill="#B45309" /><circle cx="584" cy="145" r="8" fill="#B45309" />
        </svg>
      );

    case 'rj45-t568b':
    case 'cables-utp-fiber':
      return (
        <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="RJ45 T568B wire pin sequence">
          <rect x="24" y="16" width="592" height="173" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="320" y="44" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B2D6B">TIA/EIA-568B Standard (Pins 1–8)</text>
          {[
            { p: '1', label: 'W-O', fill: '#FDBA74' },
            { p: '2', label: 'O', fill: '#EA580C' },
            { p: '3', label: 'W-G', fill: '#86EFAC' },
            { p: '4', label: 'B', fill: '#2563EB' },
            { p: '5', label: 'W-B', fill: '#93C5FD' },
            { p: '6', label: 'G', fill: '#16A34A' },
            { p: '7', label: 'W-Br', fill: '#D6B89C' },
            { p: '8', label: 'Br', fill: '#78350F' },
          ].map((pin, idx) => {
            const x = 64 + idx * 66;
            return (
              <g key={pin.p}>
                <rect x={x} y="66" width="44" height="74" rx="6" fill={pin.fill} stroke="#334155" strokeWidth="1.5" />
                <text x={x + 22} y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill={idx === 1 || idx === 3 || idx === 5 || idx === 7 ? '#FFFFFF' : '#0F172A'}>
                  {pin.label}
                </text>
                <text x={x + 22} y="162" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#475569">
                  Pin {pin.p}
                </text>
              </g>
            );
          })}
        </svg>
      );

    case 'osi-upper':
    case 'osi-lower':
    case 'tcpip-mapping':
    case 'encapsulation':
      return (
        <svg viewBox="0 0 640 225" className="w-full h-auto" role="img" aria-label="OSI 7-Layer and TCP/IP Mapping">
          {[
            { num: '7', name: 'Application', color: '#EFF6FF', border: '#1D4ED8', tcp: 'Application' },
            { num: '6', name: 'Presentation', color: '#EFF6FF', border: '#1D4ED8', tcp: 'Application' },
            { num: '5', name: 'Session', color: '#EFF6FF', border: '#1D4ED8', tcp: 'Application' },
            { num: '4', name: 'Transport (Segment)', color: '#FEF3C7', border: '#E5A91A', tcp: 'Transport' },
            { num: '3', name: 'Network (Packet)', color: '#ECFDF5', border: '#047857', tcp: 'Internet' },
            { num: '2', name: 'Data Link (Frame)', color: '#F1F5F9', border: '#64748B', tcp: 'Network Access' },
            { num: '1', name: 'Physical (Bits)', color: '#F1F5F9', border: '#64748B', tcp: 'Network Access' },
          ].map((l, idx) => (
            <g key={l.num}>
              <rect x="44" y={14 + idx * 28} width="320" height="24" rx="5" fill={l.color} stroke={l.border} />
              <text x="60" y={30 + idx * 28} fontSize="11" fontFamily="JetBrains Mono, ui-monospace, monospace" fontWeight="700" fill="#0F172A">
                L{l.num} · {l.name}
              </text>
            </g>
          ))}
          <rect x="396" y="14" width="200" height="80" rx="6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
          <text x="496" y="58" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B2D6B">TCP/IP: Application</text>
          <rect x="396" y="98" width="200" height="24" rx="6" fill="#FFFFFF" stroke="#E5A91A" strokeWidth="1.5" />
          <text x="496" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">TCP/IP: Transport</text>
          <rect x="396" y="126" width="200" height="24" rx="6" fill="#FFFFFF" stroke="#047857" strokeWidth="1.5" />
          <text x="496" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">TCP/IP: Internet</text>
          <rect x="396" y="154" width="200" height="52" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
          <text x="496" y="184" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">TCP/IP: Link Access</text>
        </svg>
      );

    case 'tcp-udp':
      return (
        <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="TCP 3-Way Handshake vs UDP">
          <rect x="20" y="16" width="290" height="173" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="165" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B2D6B">TCP 3-Way Handshake</text>
          <text x="64" y="64" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">Client</text>
          <text x="266" y="64" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">Server</text>
          <line x1="64" y1="72" x2="64" y2="170" stroke="#94A3B8" strokeWidth="2" />
          <line x1="266" y1="72" x2="266" y2="170" stroke="#94A3B8" strokeWidth="2" />
          <line x1="68" y1="84" x2="262" y2="104" stroke="#1D4ED8" strokeWidth="2" />
          <text x="165" y="88" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#1D4ED8">1. SYN</text>
          <line x1="262" y1="112" x2="68" y2="132" stroke="#047857" strokeWidth="2" />
          <text x="165" y="118" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#047857">2. SYN-ACK</text>
          <line x1="68" y1="140" x2="262" y2="160" stroke="#1D4ED8" strokeWidth="2" />
          <text x="165" y="148" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, ui-monospace, monospace" fill="#1D4ED8">3. ACK (Ready)</text>

          <rect x="330" y="16" width="290" height="173" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="475" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">UDP (Fast / Connectionless)</text>
          <line x1="374" y1="72" x2="374" y2="170" stroke="#94A3B8" strokeWidth="2" />
          <line x1="576" y1="72" x2="576" y2="170" stroke="#94A3B8" strokeWidth="2" />
          <line x1="378" y1="95" x2="572" y2="105" stroke="#E5A91A" strokeWidth="2.5" />
          <line x1="378" y1="120" x2="572" y2="130" stroke="#E5A91A" strokeWidth="2.5" />
          <line x1="378" y1="145" x2="572" y2="155" stroke="#E5A91A" strokeWidth="2.5" />
          <text x="475" y="86" textAnchor="middle" fontSize="10" fill="#78350F">Stream Datagrams Directly (Zero Handshake)</text>
        </svg>
      );

    case 'phishing-spot':
    case 'passwords-2fa':
    case 'malware-types':
    case 'encryption-https':
    case 'safe-wifi':
    case 'digital-footprint':
    case 'device-defense':
    case 'safe-browsing':
    case 'netiquette':
    case 'ph-cyber-laws':
      return (
        <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Digital Safety Verification Shield">
          <rect x="24" y="18" width="592" height="169" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="320" y="46" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B2D6B">Digital Safety Verification Checkpoints</text>
          <rect x="46" y="68" width="168" height="94" rx="8" fill="#ECFDF5" stroke="#047857" />
          <text x="130" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">1. Verify Source</text>
          <text x="130" y="118" textAnchor="middle" fontSize="10" fill="#334155">Inspect exact domain</text>
          <text x="130" y="134" textAnchor="middle" fontSize="10" fill="#334155">Confirm HTTPS padlock</text>

          <rect x="236" y="68" width="168" height="94" rx="8" fill="#EFF6FF" stroke="#1D4ED8" />
          <text x="320" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B2D6B">2. Guard Access</text>
          <text x="320" y="118" textAnchor="middle" fontSize="10" fill="#334155">Long unique passphrase</text>
          <text x="320" y="134" textAnchor="middle" fontSize="10" fill="#334155">Enable App / Key 2FA</text>

          <rect x="426" y="68" width="168" height="94" rx="8" fill="#FEF3C7" stroke="#E5A91A" />
          <text x="510" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400E">3. Save &amp; Report</text>
          <text x="510" y="118" textAnchor="middle" fontSize="10" fill="#334155">Never share OTP codes</text>
          <text x="510" y="134" textAnchor="middle" fontSize="10" fill="#334155">RA 10173 · RA 10175</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 640 195" className="w-full h-auto" role="img" aria-label="Network Device Chain">
          <rect x="24" y="18" width="592" height="158" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
          <line x1="120" y1="98" x2="520" y2="98" stroke="#1D4ED8" strokeWidth="3" />
          <rect x="52" y="68" width="108" height="60" rx="8" fill="#F8FAFC" stroke="#0B2D6B" strokeWidth="2" />
          <text x="106" y="102" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Modem / ONT</text>
          <rect x="200" y="68" width="108" height="60" rx="8" fill="#0B2D6B" />
          <text x="254" y="102" textAnchor="middle" fontSize="12" fontWeight="600" fill="#FFFFFF">Router</text>
          <rect x="348" y="68" width="108" height="60" rx="8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
          <text x="402" y="102" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Switch / AP</text>
          <rect x="494" y="68" width="104" height="60" rx="8" fill="#ECFDF5" stroke="#047857" strokeWidth="2" />
          <text x="546" y="102" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Devices</text>
        </svg>
      );
  }
}
