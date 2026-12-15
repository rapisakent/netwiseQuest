import type { WiringChallenge } from '../types';

export const WIRING_LEVEL_SCENARIOS: WiringChallenge[] = [
  // ================= LEVEL 1: CABLE BASICS (40 PTS EACH) =================
  {
    id: 'w1',
    moduleId: 'mod-8',
    lessonCode: '8.1',
    mode: 'guided',
    title: 'W1: Connect a PC to a Switch',
    locationLabel: 'Level 1 · Cable Basics',
    description:
      'Connect workstation PC0 (Fa0) to switch SW0 (Fa0/1) using a Straight-Through UTP cable so both link lights turn green.',
    instructions: [
      'Select Straight-Through UTP in the left Cables tray.',
      'Connect PC0 Fa0 to SW0 Fa0/1.',
      'Click Check to verify green link state (30% devices, 40% cable, 20% IP, 10% ping).',
    ],
    points: 40,
    devices: [
      {
        id: 'w1-pc0',
        kind: 'pc',
        name: 'PC0',
        subtitle: '192.168.1.10/24',
        ipAddress: '192.168.1.10',
        x: 170,
        y: 165,
        ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }],
      },
      {
        id: 'w1-sw0',
        kind: 'switch',
        name: 'SW0 (24-Port)',
        subtitle: 'Access Switch',
        x: 560,
        y: 165,
        ports: [{ id: 'fa0-1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }],
      },
    ],
    requiredConnections: [
      {
        fromDeviceId: 'w1-pc0',
        fromPortId: 'fa0',
        toDeviceId: 'w1-sw0',
        toPortId: 'fa0-1',
        cableType: 'straight',
        hint: 'Use Straight-Through UTP from PC0 Fa0 to SW0 Fa0/1.',
      },
    ],
  },
  {
    id: 'w2',
    moduleId: 'mod-8',
    lessonCode: '8.1',
    mode: 'guided',
    title: 'W2: Connect Two PCs Directly',
    locationLabel: 'Level 1 · Cable Basics',
    description:
      'Link PC0 (192.168.1.10) directly to PC1 (192.168.1.11) without a switch using classic Crossover UTP cabling.',
    instructions: [
      'Like-to-like Ethernet devices require a Crossover UTP cable in classic training mode.',
      'Connect PC0 Fa0 directly to PC1 Fa0 with Crossover UTP.',
    ],
    points: 40,
    devices: [
      {
        id: 'w2-pc0',
        kind: 'pc',
        name: 'PC0',
        subtitle: '192.168.1.10/24',
        ipAddress: '192.168.1.10',
        x: 160,
        y: 165,
        ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }],
      },
      {
        id: 'w2-pc1',
        kind: 'pc',
        name: 'PC1',
        subtitle: '192.168.1.11/24',
        ipAddress: '192.168.1.11',
        x: 575,
        y: 165,
        ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }],
      },
    ],
    requiredConnections: [
      {
        fromDeviceId: 'w2-pc0',
        fromPortId: 'fa0',
        toDeviceId: 'w2-pc1',
        toPortId: 'fa0',
        cableType: 'crossover',
        hint: 'Two PCs directly connected require Crossover UTP.',
      },
    ],
  },
  {
    id: 'w3',
    moduleId: 'mod-8',
    lessonCode: '8.1',
    mode: 'guided',
    title: 'W3: Configure a Router via Console',
    locationLabel: 'Level 1 · Cable Basics',
    description:
      'Attach PC0 RS-232 serial port to Router R1 Console port using a Rollover Console cable for out-of-band terminal access.',
    instructions: [
      'Select Console Cable in the Cables tray.',
      'Connect PC0 RS-232 to R1 Console.',
    ],
    points: 40,
    devices: [
      {
        id: 'w3-pc0',
        kind: 'pc',
        name: 'PC0 (Admin)',
        subtitle: 'Terminal Emulator',
        x: 160,
        y: 165,
        ports: [{ id: 'rs232', label: 'RS-232', kind: 'console', xOffset: 0.88, yOffset: 0.56 }],
      },
      {
        id: 'w3-r1',
        kind: 'router',
        name: 'Router R1',
        subtitle: 'Out-of-Band CLI',
        x: 575,
        y: 165,
        ports: [{ id: 'con', label: 'Console', kind: 'console', xOffset: 0.14, yOffset: 0.56 }],
      },
    ],
    requiredConnections: [
      {
        fromDeviceId: 'w3-pc0',
        fromPortId: 'rs232',
        toDeviceId: 'w3-r1',
        toPortId: 'con',
        cableType: 'console',
        hint: 'Use a Rollover Console cable from PC0 RS-232 to R1 Console.',
      },
    ],
  },
  {
    id: 'w4',
    moduleId: 'mod-8',
    lessonCode: '8.1',
    mode: 'guided',
    title: 'W4: Connect Modem to Router WAN',
    locationLabel: 'Level 1 · Cable Basics',
    description:
      'Wire the ISP Modem LAN port to Router R1 Gi0/1 (WAN) with Straight-Through UTP so R1 acquires DHCP 192.168.100.x/24.',
    instructions: [
      'Connect Modem0 LAN to Router R1 Gi0/1 using Straight-Through UTP.',
    ],
    points: 40,
    devices: [
      {
        id: 'w4-modem',
        kind: 'modem',
        name: 'Modem0',
        subtitle: '192.168.100.1',
        ipAddress: '192.168.100.1',
        x: 160,
        y: 165,
        ports: [{ id: 'lan', label: 'LAN', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }],
      },
      {
        id: 'w4-r1',
        kind: 'router',
        name: 'Router R1',
        subtitle: 'DHCP Client on WAN',
        x: 575,
        y: 165,
        ports: [{ id: 'gi0-1', label: 'Gi0/1 WAN', kind: 'wan', xOffset: 0.14, yOffset: 0.56 }],
      },
    ],
    requiredConnections: [
      {
        fromDeviceId: 'w4-modem',
        fromPortId: 'lan',
        toDeviceId: 'w4-r1',
        toPortId: 'gi0-1',
        cableType: 'straight',
        hint: 'Connect Modem0 LAN to Router R1 Gi0/1 WAN using Straight-Through UTP.',
      },
    ],
  },

  // ================= LEVEL 2: BUILDING A LAN (60 PTS EACH) =================
  {
    id: 'w5',
    moduleId: 'mod-8',
    lessonCode: '8.2',
    mode: 'challenge',
    title: 'W5: Star Topology with 4 PCs',
    locationLabel: 'Level 2 · Building a LAN',
    description:
      'Build a 4-PC Star LAN (192.168.1.11 to .14 /24) centered on Switch SW0 using Straight-Through cables.',
    instructions: [
      'Connect PC0..PC3 Fa0 ports to SW0 Fa0/1..Fa0/4 using Straight-Through UTP.',
    ],
    points: 60,
    devices: [
      {
        id: 'w5-sw0',
        kind: 'switch',
        name: 'SW0',
        subtitle: 'Central Star Hub',
        x: 375,
        y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.14, yOffset: 0.72 },
          { id: 'fa3', label: 'Fa0/3', kind: 'eth', xOffset: 0.86, yOffset: 0.34 },
          { id: 'fa4', label: 'Fa0/4', kind: 'eth', xOffset: 0.86, yOffset: 0.72 },
        ],
      },
      { id: 'w5-pc0', kind: 'pc', name: 'PC0', subtitle: '192.168.1.11', x: 75, y: 75, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w5-pc1', kind: 'pc', name: 'PC1', subtitle: '192.168.1.12', x: 75, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w5-pc2', kind: 'pc', name: 'PC2', subtitle: '192.168.1.13', x: 675, y: 75, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
      { id: 'w5-pc3', kind: 'pc', name: 'PC3', subtitle: '192.168.1.14', x: 675, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w5-pc0', fromPortId: 'fa0', toDeviceId: 'w5-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'Connect PC0 to SW0 Fa0/1 (Straight-Through).' },
      { fromDeviceId: 'w5-pc1', fromPortId: 'fa0', toDeviceId: 'w5-sw0', toPortId: 'fa2', cableType: 'straight', hint: 'Connect PC1 to SW0 Fa0/2 (Straight-Through).' },
      { fromDeviceId: 'w5-pc2', fromPortId: 'fa0', toDeviceId: 'w5-sw0', toPortId: 'fa3', cableType: 'straight', hint: 'Connect PC2 to SW0 Fa0/3 (Straight-Through).' },
      { fromDeviceId: 'w5-pc3', fromPortId: 'fa0', toDeviceId: 'w5-sw0', toPortId: 'fa4', cableType: 'straight', hint: 'Connect PC3 to SW0 Fa0/4 (Straight-Through).' },
    ],
  },
  {
    id: 'w6',
    moduleId: 'mod-8',
    lessonCode: '8.2',
    mode: 'challenge',
    title: 'W6: Join Two Switches with Uplink',
    locationLabel: 'Level 2 · Building a LAN',
    description:
      'Connect PCs to their respective switches (Straight-Through), then trunk SW0 Fa0/24 to SW1 Fa0/24 using Crossover UTP.',
    instructions: [
      'Connect PC0 & PC1 to SW0 (Straight-Through), and PC2 & PC3 to SW1 (Straight-Through).',
      'Link SW0 Fa0/24 to SW1 Fa0/24 using Crossover UTP (switch-to-switch).',
    ],
    points: 60,
    devices: [
      { id: 'w6-pc0', kind: 'pc', name: 'PC0 (.11)', x: 55, y: 80, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w6-pc1', kind: 'pc', name: 'PC1 (.12)', x: 55, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w6-sw0', kind: 'switch', name: 'SW0', x: 255, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.14, yOffset: 0.72 },
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      {
        id: 'w6-sw1', kind: 'switch', name: 'SW1', x: 495, y: 165,
        ports: [
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.56 },
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.86, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.86, yOffset: 0.72 },
        ],
      },
      { id: 'w6-pc2', kind: 'pc', name: 'PC2 (.13)', x: 695, y: 80, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
      { id: 'w6-pc3', kind: 'pc', name: 'PC3 (.14)', x: 695, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w6-pc0', fromPortId: 'fa0', toDeviceId: 'w6-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0 Fa0/1 (Straight-Through).' },
      { fromDeviceId: 'w6-pc1', fromPortId: 'fa0', toDeviceId: 'w6-sw0', toPortId: 'fa2', cableType: 'straight', hint: 'PC1 to SW0 Fa0/2 (Straight-Through).' },
      { fromDeviceId: 'w6-sw0', fromPortId: 'fa24', toDeviceId: 'w6-sw1', toPortId: 'fa24', cableType: 'crossover', hint: 'SW0 Fa0/24 to SW1 Fa0/24 requires Crossover UTP.' },
      { fromDeviceId: 'w6-sw1', fromPortId: 'fa1', toDeviceId: 'w6-pc2', toPortId: 'fa0', cableType: 'straight', hint: 'SW1 Fa0/1 to PC2 (Straight-Through).' },
      { fromDeviceId: 'w6-sw1', fromPortId: 'fa2', toDeviceId: 'w6-pc3', toPortId: 'fa0', cableType: 'straight', hint: 'SW1 Fa0/2 to PC3 (Straight-Through).' },
    ],
  },
  {
    id: 'w7',
    moduleId: 'mod-8',
    lessonCode: '8.2',
    mode: 'challenge',
    title: 'W7: Add a Network Printer (Port 9100)',
    locationLabel: 'Level 2 · Building a LAN',
    description:
      'Wire PC0 (.10), PC1 (.11), and Printer0 (.50) onto SW0 so test print jobs reach TCP port 9100.',
    instructions: [
      'Connect PC0, PC1, and Printer0 to SW0 Fa0/1..Fa0/3 with Straight-Through UTP.',
    ],
    points: 60,
    devices: [
      { id: 'w7-pc0', kind: 'pc', name: 'PC0 (.10)', x: 85, y: 80, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w7-pc1', kind: 'pc', name: 'PC1 (.11)', x: 85, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w7-sw0', kind: 'switch', name: 'SW0', x: 375, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.14, yOffset: 0.72 },
          { id: 'fa3', label: 'Fa0/3', kind: 'eth', xOffset: 0.86, yOffset: 0.56 },
        ],
      },
      { id: 'w7-prn', kind: 'printer', name: 'Printer0 (.50)', subtitle: 'Port 9100 RAW', x: 665, y: 165, ports: [{ id: 'eth', label: 'LAN', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w7-pc0', fromPortId: 'fa0', toDeviceId: 'w7-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'Connect PC0 to SW0 Fa0/1.' },
      { fromDeviceId: 'w7-pc1', fromPortId: 'fa0', toDeviceId: 'w7-sw0', toPortId: 'fa2', cableType: 'straight', hint: 'Connect PC1 to SW0 Fa0/2.' },
      { fromDeviceId: 'w7-sw0', fromPortId: 'fa3', toDeviceId: 'w7-prn', toPortId: 'eth', cableType: 'straight', hint: 'Connect Printer0 LAN to SW0 Fa0/3 (Straight-Through).' },
    ],
  },
  {
    id: 'w8',
    moduleId: 'mod-8',
    lessonCode: '8.2',
    mode: 'router_config',
    title: 'W8: Add Wireless Access Point',
    locationLabel: 'Level 2 · Building a LAN',
    description:
      'Wire PC0 (.10) and Access Point AP0 to Switch SW0, then configure SSID NetWise-Staff with WPA2 protection.',
    instructions: [
      'Connect PC0 Fa0 -> SW0 Fa0/1 (Straight-Through).',
      'Connect SW0 Fa0/2 -> AP0 LAN1 (Straight-Through).',
      'Configure SSID (NetWise-Staff), WPA2 security, and an 8+ char passphrase below.',
    ],
    points: 60,
    devices: [
      { id: 'w8-pc0', kind: 'pc', name: 'PC0 (.10)', x: 80, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w8-sw0', kind: 'switch', name: 'SW0', x: 350, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      { id: 'w8-ap0', kind: 'ap', name: 'AP0', subtitle: 'Wi-Fi Access Point', x: 645, y: 165, ports: [{ id: 'eth', label: 'LAN1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w8-pc0', fromPortId: 'fa0', toDeviceId: 'w8-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0 Fa0/1 (Straight-Through).' },
      { fromDeviceId: 'w8-sw0', fromPortId: 'fa2', toDeviceId: 'w8-ap0', toPortId: 'eth', cableType: 'straight', hint: 'SW0 Fa0/2 to AP0 LAN1 (Straight-Through).' },
    ],
    routerConfigReq: {
      minPasswordLength: 8,
      requireWpaSecurity: true,
      requireDhcpEnabled: false,
      expectedGatewayIp: '192.168.1.1',
      expectedStartIpPrefix: '192.168.1.',
    },
  },

  // ================= LEVEL 3: ROUTER & SUBNETS (80 PTS EACH) =================
  {
    id: 'w9',
    moduleId: 'mod-8',
    lessonCode: '8.3',
    mode: 'challenge',
    title: 'W9: Connect Two LANs with One Router',
    locationLabel: 'Level 3 · Router & Subnets',
    description:
      'Join LAN A (192.168.1.0/24 via SW0) and LAN B (192.168.2.0/24 via SW1) across Router R1 Gi0/0 and Gi0/1.',
    instructions: [
      'Connect R1 Gi0/0 -> SW0 Fa0/24 and R1 Gi0/1 -> SW1 Fa0/24 (Straight-Through).',
      'Connect PC0 -> SW0 Fa0/1 and PC2 -> SW1 Fa0/1 (Straight-Through).',
    ],
    points: 80,
    devices: [
      { id: 'w9-pc0', kind: 'pc', name: 'PC0 (1.10)', x: 60, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w9-sw0', kind: 'switch', name: 'SW0 (LAN A)', x: 230, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 },
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      {
        id: 'w9-r1', kind: 'router', name: 'Router R1', subtitle: '1.1 | 2.1', x: 405, y: 165,
        ports: [
          { id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.56 },
          { id: 'gi0-1', label: 'Gi0/1', kind: 'lan', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      {
        id: 'w9-sw1', kind: 'switch', name: 'SW1 (LAN B)', x: 580, y: 165,
        ports: [
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.56 },
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      { id: 'w9-pc2', kind: 'pc', name: 'PC2 (2.10)', x: 740, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w9-pc0', fromPortId: 'fa0', toDeviceId: 'w9-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0 Fa0/1.' },
      { fromDeviceId: 'w9-sw0', fromPortId: 'fa24', toDeviceId: 'w9-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'SW0 Fa0/24 to R1 Gi0/0.' },
      { fromDeviceId: 'w9-r1', fromPortId: 'gi0-1', toDeviceId: 'w9-sw1', toPortId: 'fa24', cableType: 'straight', hint: 'R1 Gi0/1 to SW1 Fa0/24.' },
      { fromDeviceId: 'w9-sw1', fromPortId: 'fa1', toDeviceId: 'w9-pc2', toPortId: 'fa0', cableType: 'straight', hint: 'SW1 Fa0/1 to PC2.' },
    ],
  },
  {
    id: 'w10',
    moduleId: 'mod-8',
    lessonCode: '8.3',
    mode: 'challenge',
    title: 'W10: Multi-Subnet Routing & Gateways',
    locationLabel: 'Level 3 · Router & Subnets',
    description:
      'Complete both LAN A (.1.10/.11 -> gw 192.168.1.1) and LAN B (.2.10/.11 -> gw 192.168.2.1) links so cross-LAN ping succeeds.',
    instructions: [
      'Wire PC0 & PC1 into SW0, and PC2 & PC3 into SW1.',
      'Uplink SW0 -> R1 Gi0/0 and SW1 -> R1 Gi0/1.',
    ],
    points: 80,
    devices: [
      { id: 'w10-pc0', kind: 'pc', name: 'PC0 (1.10)', x: 55, y: 75, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w10-pc1', kind: 'pc', name: 'PC1 (1.11)', x: 55, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w10-sw0', kind: 'switch', name: 'SW0', x: 225, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.14, yOffset: 0.72 },
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      {
        id: 'w10-r1', kind: 'router', name: 'R1', subtitle: '1.1 / 2.1', x: 400, y: 165,
        ports: [
          { id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.56 },
          { id: 'gi0-1', label: 'Gi0/1', kind: 'lan', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      {
        id: 'w10-sw1', kind: 'switch', name: 'SW1', x: 575, y: 165,
        ports: [
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.56 },
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.88, yOffset: 0.72 },
        ],
      },
      { id: 'w10-pc2', kind: 'pc', name: 'PC2 (2.10)', x: 740, y: 75, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
      { id: 'w10-pc3', kind: 'pc', name: 'PC3 (2.11)', x: 740, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w10-pc0', fromPortId: 'fa0', toDeviceId: 'w10-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'Connect PC0 to SW0.' },
      { fromDeviceId: 'w10-pc1', fromPortId: 'fa0', toDeviceId: 'w10-sw0', toPortId: 'fa2', cableType: 'straight', hint: 'Connect PC1 to SW0.' },
      { fromDeviceId: 'w10-sw0', fromPortId: 'fa24', toDeviceId: 'w10-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'SW0 to R1 Gi0/0.' },
      { fromDeviceId: 'w10-r1', fromPortId: 'gi0-1', toDeviceId: 'w10-sw1', toPortId: 'fa24', cableType: 'straight', hint: 'R1 Gi0/1 to SW1.' },
      { fromDeviceId: 'w10-sw1', fromPortId: 'fa1', toDeviceId: 'w10-pc2', toPortId: 'fa0', cableType: 'straight', hint: 'SW1 to PC2.' },
      { fromDeviceId: 'w10-sw1', fromPortId: 'fa2', toDeviceId: 'w10-pc3', toPortId: 'fa0', cableType: 'straight', hint: 'SW1 to PC3.' },
    ],
  },
  {
    id: 'w11',
    moduleId: 'mod-8',
    lessonCode: '8.3',
    mode: 'challenge',
    title: 'W11: Add a Server Farm Subnet (.3.0/24)',
    locationLabel: 'Level 3 · Router & Subnets',
    description:
      'Attach a dedicated Server Switch SW2 on R1 Gi0/2 (192.168.3.1/24) serving SRV0 (.10) and SRV1 (.11) to both LANs.',
    instructions: [
      'Connect R1 Gi0/2 -> SW2 Fa0/24 (Straight-Through).',
      'Connect SRV0 and SRV1 to SW2 Fa0/1 and Fa0/2 (Straight-Through).',
      'Ensure SW0 and SW1 remain connected to R1 Gi0/0 and Gi0/1.',
    ],
    points: 80,
    devices: [
      { id: 'w11-sw0', kind: 'switch', name: 'SW0 (LAN A)', x: 85, y: 120, ports: [{ id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w11-sw1', kind: 'switch', name: 'SW1 (LAN B)', x: 85, y: 270, ports: [{ id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w11-r1', kind: 'router', name: 'Router R1', subtitle: '3 Subnets', x: 325, y: 185,
        ports: [
          { id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.32 },
          { id: 'gi0-1', label: 'Gi0/1', kind: 'lan', xOffset: 0.14, yOffset: 0.72 },
          { id: 'gi0-2', label: 'Gi0/2', kind: 'lan', xOffset: 0.88, yOffset: 0.54 },
        ],
      },
      {
        id: 'w11-sw2', kind: 'switch', name: 'SW2 (Servers)', x: 540, y: 185,
        ports: [
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.54 },
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.88, yOffset: 0.72 },
        ],
      },
      { id: 'w11-srv0', kind: 'server', name: 'SRV0 (.3.10)', x: 735, y: 110, ports: [{ id: 'eth', label: 'NIC', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
      { id: 'w11-srv1', kind: 'server', name: 'SRV1 (.3.11)', x: 735, y: 265, ports: [{ id: 'eth', label: 'NIC', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    initialWires: [
      { id: 'w11-init-a', fromDeviceId: 'w11-sw0', fromPortId: 'fa24', toDeviceId: 'w11-r1', toPortId: 'gi0-0', cableType: 'straight' },
      { id: 'w11-init-b', fromDeviceId: 'w11-sw1', fromPortId: 'fa24', toDeviceId: 'w11-r1', toPortId: 'gi0-1', cableType: 'straight' },
    ],
    requiredConnections: [
      { fromDeviceId: 'w11-sw0', fromPortId: 'fa24', toDeviceId: 'w11-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'Keep SW0 connected to R1 Gi0/0.' },
      { fromDeviceId: 'w11-sw1', fromPortId: 'fa24', toDeviceId: 'w11-r1', toPortId: 'gi0-1', cableType: 'straight', hint: 'Keep SW1 connected to R1 Gi0/1.' },
      { fromDeviceId: 'w11-r1', fromPortId: 'gi0-2', toDeviceId: 'w11-sw2', toPortId: 'fa24', cableType: 'straight', hint: 'Connect R1 Gi0/2 to SW2 Fa0/24.' },
      { fromDeviceId: 'w11-sw2', fromPortId: 'fa1', toDeviceId: 'w11-srv0', toPortId: 'eth', cableType: 'straight', hint: 'Connect SW2 Fa0/1 to SRV0.' },
      { fromDeviceId: 'w11-sw2', fromPortId: 'fa2', toDeviceId: 'w11-srv1', toPortId: 'eth', cableType: 'straight', hint: 'Connect SW2 Fa0/2 to SRV1.' },
    ],
  },
  {
    id: 'w12',
    moduleId: 'mod-8',
    lessonCode: '8.3',
    mode: 'challenge',
    title: 'W12: Build a DMZ Perimeter Firewall',
    locationLabel: 'Level 3 · Router & Subnets',
    description:
      'Isolate public Web Server WEB0 (172.16.1.10) on the Firewall DMZ interface while keeping internal LAN protected on Inside.',
    instructions: [
      'Connect FW0 Inside -> SW0 Fa0/24 and SW0 Fa0/1 -> PC0 (Straight-Through).',
      'Connect FW0 DMZ -> WEB0 NIC (Straight-Through).',
      'Connect FW0 Outside -> ISP0 using Crossover UTP.',
    ],
    points: 80,
    devices: [
      { id: 'w12-pc0', kind: 'pc', name: 'PC0 (Inside)', x: 65, y: 125, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w12-sw0', kind: 'switch', name: 'SW0', x: 240, y: 125,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 },
          { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      {
        id: 'w12-fw0', kind: 'firewall', name: 'Firewall FW0', subtitle: 'Inside / DMZ / Out', x: 455, y: 125,
        ports: [
          { id: 'inside', label: 'Inside', kind: 'lan', xOffset: 0.14, yOffset: 0.56 },
          { id: 'dmz', label: 'DMZ', kind: 'eth', xOffset: 0.5, yOffset: 0.9 },
          { id: 'outside', label: 'Outside', kind: 'wan', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      { id: 'w12-web0', kind: 'server', name: 'WEB0 (DMZ)', subtitle: '172.16.1.10', x: 455, y: 295, ports: [{ id: 'eth', label: 'NIC', kind: 'eth', xOffset: 0.5, yOffset: 0.14 }] },
      { id: 'w12-isp0', kind: 'isp', name: 'ISP0 Cloud', x: 700, y: 125, ports: [{ id: 'eth', label: 'WAN', kind: 'wan', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w12-pc0', fromPortId: 'fa0', toDeviceId: 'w12-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0 Fa0/1.' },
      { fromDeviceId: 'w12-sw0', fromPortId: 'fa24', toDeviceId: 'w12-fw0', toPortId: 'inside', cableType: 'straight', hint: 'SW0 to FW0 Inside (Straight-Through).' },
      { fromDeviceId: 'w12-fw0', fromPortId: 'dmz', toDeviceId: 'w12-web0', toPortId: 'eth', cableType: 'straight', hint: 'FW0 DMZ to WEB0 NIC (Straight-Through).' },
      { fromDeviceId: 'w12-fw0', fromPortId: 'outside', toDeviceId: 'w12-isp0', toPortId: 'eth', cableType: 'crossover', hint: 'FW0 Outside to ISP0 requires Crossover UTP.' },
    ],
  },

  // ================= LEVEL 4: WAN & WIRELESS (100 PTS EACH) =================
  {
    id: 'w13',
    moduleId: 'mod-8',
    lessonCode: '8.4',
    mode: 'challenge',
    title: 'W13: Connect Office to ISP (NAT & Default Route)',
    locationLabel: 'Level 4 · WAN & Wireless',
    description:
      'Wire the campus edge from PC0 -> SW0 -> R1 (203.0.113.2/30) -> ISP0 (203.0.113.1) so PC0 reaches external 8.8.8.8.',
    instructions: [
      'PC0 -> SW0 Fa0/1 and SW0 Fa0/24 -> R1 Gi0/0 (Straight-Through).',
      'R1 Gi0/1 -> ISP0 WAN using Crossover UTP (router-to-ISP router).',
    ],
    points: 100,
    devices: [
      { id: 'w13-pc0', kind: 'pc', name: 'PC0 (.1.10)', x: 65, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w13-sw0', kind: 'switch', name: 'SW0', x: 265, y: 165, ports: [{ id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w13-r1', kind: 'router', name: 'Edge R1', subtitle: 'NAT Overload', x: 475, y: 165, ports: [{ id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.56 }, { id: 'gi0-1', label: 'Gi0/1', kind: 'wan', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w13-isp', kind: 'isp', name: 'ISP0 (8.8.8.8)', subtitle: '203.0.113.1', x: 695, y: 165, ports: [{ id: 'wan', label: 'WAN', kind: 'wan', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w13-pc0', fromPortId: 'fa0', toDeviceId: 'w13-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0.' },
      { fromDeviceId: 'w13-sw0', fromPortId: 'fa24', toDeviceId: 'w13-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'SW0 to R1 Gi0/0.' },
      { fromDeviceId: 'w13-r1', fromPortId: 'gi0-1', toDeviceId: 'w13-isp', toPortId: 'wan', cableType: 'crossover', hint: 'R1 Gi0/1 to ISP0 requires Crossover UTP.' },
    ],
  },
  {
    id: 'w14',
    moduleId: 'mod-8',
    lessonCode: '8.4',
    mode: 'challenge',
    title: 'W14: Link Branch Office over Serial WAN',
    locationLabel: 'Level 4 · WAN & Wireless',
    description:
      'Connect HQ Router R1 (Se0/0/0 DCE) to Branch Router R2 (Se0/0/0 DTE) with a Serial WAN cable and wire both local LANs.',
    instructions: [
      'Select Serial WAN Cable in the Cables tray and link R1 Se0/0/0 to R2 Se0/0/0.',
      'Connect HQ PC0 -> SW0 -> R1 Gi0/0 and Branch PC1 -> SW1 -> R2 Gi0/0 (Straight-Through).',
    ],
    points: 100,
    devices: [
      { id: 'w14-pc0', kind: 'pc', name: 'HQ PC0', x: 40, y: 270, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.5, yOffset: 0.14 }] },
      { id: 'w14-sw0', kind: 'switch', name: 'HQ SW0', x: 145, y: 145, ports: [{ id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.72 }, { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w14-r1', kind: 'router', name: 'HQ R1 (DCE)', subtitle: '10.0.0.1/30', x: 315, y: 145, ports: [{ id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.56 }, { id: 'se0', label: 'Se0/0/0', kind: 'serial', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w14-r2', kind: 'router', name: 'Branch R2', subtitle: '10.0.0.2/30', x: 505, y: 145, ports: [{ id: 'se0', label: 'Se0/0/0', kind: 'serial', xOffset: 0.14, yOffset: 0.56 }, { id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w14-sw1', kind: 'switch', name: 'Branch SW1', x: 675, y: 145, ports: [{ id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.72 }] },
      { id: 'w14-pc1', kind: 'pc', name: 'Branch PC1', x: 745, y: 270, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.5, yOffset: 0.14 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w14-pc0', fromPortId: 'fa0', toDeviceId: 'w14-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'HQ PC0 to HQ SW0.' },
      { fromDeviceId: 'w14-sw0', fromPortId: 'fa24', toDeviceId: 'w14-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'HQ SW0 to R1 Gi0/0.' },
      { fromDeviceId: 'w14-r1', fromPortId: 'se0', toDeviceId: 'w14-r2', toPortId: 'se0', cableType: 'serial', hint: 'R1 Se0/0/0 to R2 Se0/0/0 requires a Serial WAN cable.' },
      { fromDeviceId: 'w14-r2', fromPortId: 'gi0-0', toDeviceId: 'w14-sw1', toPortId: 'fa24', cableType: 'straight', hint: 'R2 Gi0/0 to Branch SW1.' },
      { fromDeviceId: 'w14-sw1', fromPortId: 'fa1', toDeviceId: 'w14-pc1', toPortId: 'fa0', cableType: 'straight', hint: 'Branch SW1 to Branch PC1.' },
    ],
  },
  {
    id: 'w15',
    moduleId: 'mod-8',
    lessonCode: '8.4',
    mode: 'challenge',
    title: 'W15: Link Two Buildings with Fiber',
    locationLabel: 'Level 4 · WAN & Wireless',
    description:
      'Connect Building A (SW-A Gi0/1 SFP) to Building B (SW-B Gi0/1 SFP) across a 300 m campus run using Fiber Optic media.',
    instructions: [
      'Use Fiber Optic cable between SW-A Gi0/1 SFP and SW-B Gi0/1 SFP.',
      'Connect PC0 and PC1 to their building switches with Straight-Through UTP.',
    ],
    points: 100,
    devices: [
      { id: 'w15-pc0', kind: 'pc', name: 'PC0 (Bldg A)', x: 65, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w15-swa', kind: 'switch', name: 'SW-A', x: 265, y: 165, ports: [{ id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'sfp', label: 'Gi0/1 SFP', kind: 'fiber', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w15-swb', kind: 'switch', name: 'SW-B', x: 495, y: 165, ports: [{ id: 'sfp', label: 'Gi0/1 SFP', kind: 'fiber', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w15-pc1', kind: 'pc', name: 'PC1 (Bldg B)', x: 695, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w15-pc0', fromPortId: 'fa0', toDeviceId: 'w15-swa', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW-A (Straight-Through).' },
      { fromDeviceId: 'w15-swa', fromPortId: 'sfp', toDeviceId: 'w15-swb', toPortId: 'sfp', cableType: 'fiber', hint: 'Building-to-building SFP link must use Fiber Optic.' },
      { fromDeviceId: 'w15-swb', fromPortId: 'fa1', toDeviceId: 'w15-pc1', toPortId: 'fa0', cableType: 'straight', hint: 'SW-B to PC1 (Straight-Through).' },
    ],
  },
  {
    id: 'w16',
    moduleId: 'mod-8',
    lessonCode: '8.4',
    mode: 'challenge',
    title: 'W16: Separate Guest Wi-Fi & Staff VLANs',
    locationLabel: 'Level 4 · WAN & Wireless',
    description:
      'Wire Router-on-a-Stick R1 (VLAN 10 Staff / VLAN 20 Guest) through SW0 to AP0 and Staff PC0 so guests reach ISP0 without reaching Staff LAN.',
    instructions: [
      'Wire Staff PC0 -> SW0 Fa0/1 and AP0 -> SW0 Fa0/2 (Straight-Through).',
      'Wire SW0 Gi0/1 -> R1 Gi0/0 (Straight-Through trunk).',
      'Wire R1 Gi0/1 -> ISP0 (Crossover UTP).',
    ],
    points: 100,
    devices: [
      { id: 'w16-pc0', kind: 'pc', name: 'Staff PC0 (V10)', x: 65, y: 80, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w16-ap0', kind: 'ap', name: 'Guest AP0 (V20)', x: 65, y: 255, ports: [{ id: 'fa0', label: 'Trunk', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w16-sw0', kind: 'switch', name: 'SW0 (VLAN Trunk)', x: 295, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.14, yOffset: 0.72 },
          { id: 'gi1', label: 'Gi0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.56 },
        ],
      },
      { id: 'w16-r1', kind: 'router', name: 'R1 (.10 & .20)', x: 505, y: 165, ports: [{ id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.56 }, { id: 'gi0-1', label: 'Gi0/1', kind: 'wan', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w16-isp', kind: 'isp', name: 'ISP0 (8.8.8.8)', x: 710, y: 165, ports: [{ id: 'wan', label: 'WAN', kind: 'wan', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    requiredConnections: [
      { fromDeviceId: 'w16-pc0', fromPortId: 'fa0', toDeviceId: 'w16-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'Staff PC0 to SW0 Fa0/1.' },
      { fromDeviceId: 'w16-ap0', fromPortId: 'fa0', toDeviceId: 'w16-sw0', toPortId: 'fa2', cableType: 'straight', hint: 'AP0 to SW0 Fa0/2.' },
      { fromDeviceId: 'w16-sw0', fromPortId: 'gi1', toDeviceId: 'w16-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'SW0 Gi0/1 trunk to R1 Gi0/0.' },
      { fromDeviceId: 'w16-r1', fromPortId: 'gi0-1', toDeviceId: 'w16-isp', toPortId: 'wan', cableType: 'crossover', hint: 'R1 Gi0/1 to ISP0 (Crossover).' },
    ],
  },

  // ================= LEVEL 5: FAULT FINDING (120 PTS EACH) =================
  {
    id: 'w17',
    moduleId: 'mod-8',
    lessonCode: '8.5',
    mode: 'troubleshooting',
    title: 'W17: Fault Repair — Wrong Uplink Cable Type',
    locationLabel: 'Level 5 · Fault Finding',
    description:
      'A straight-through UTP cable was plugged between SW0 and SW1, turning the link light red. Remove the red faulty wire and replace it with Crossover UTP.',
    instructions: [
      'Click the red dashed cable between SW0 Fa0/24 and SW1 Fa0/24 to remove it.',
      'Select Crossover UTP and wire SW0 Fa0/24 to SW1 Fa0/24.',
    ],
    points: 120,
    devices: [
      { id: 'w17-pc0', kind: 'pc', name: 'PC0', x: 75, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w17-sw0', kind: 'switch', name: 'SW0', x: 265, y: 165, ports: [{ id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w17-sw1', kind: 'switch', name: 'SW1', x: 495, y: 165, ports: [{ id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w17-pc3', kind: 'pc', name: 'PC3', x: 695, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    initialWires: [
      { id: 'w17-ok1', fromDeviceId: 'w17-pc0', fromPortId: 'fa0', toDeviceId: 'w17-sw0', toPortId: 'fa1', cableType: 'straight' },
      {
        id: 'w17-bad',
        fromDeviceId: 'w17-sw0',
        fromPortId: 'fa24',
        toDeviceId: 'w17-sw1',
        toPortId: 'fa24',
        cableType: 'straight',
        isFaulty: true,
        faultReason: 'Switch-to-switch uplink uses Straight-Through instead of Crossover.',
      },
      { id: 'w17-ok2', fromDeviceId: 'w17-sw1', fromPortId: 'fa1', toDeviceId: 'w17-pc3', toPortId: 'fa0', cableType: 'straight' },
    ],
    requiredConnections: [
      { fromDeviceId: 'w17-pc0', fromPortId: 'fa0', toDeviceId: 'w17-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0.' },
      { fromDeviceId: 'w17-sw0', fromPortId: 'fa24', toDeviceId: 'w17-sw1', toPortId: 'fa24', cableType: 'crossover', hint: 'Replace switch uplink with Crossover UTP.' },
      { fromDeviceId: 'w17-sw1', fromPortId: 'fa1', toDeviceId: 'w17-pc3', toPortId: 'fa0', cableType: 'straight', hint: 'SW1 to PC3.' },
    ],
  },
  {
    id: 'w18',
    moduleId: 'mod-8',
    lessonCode: '8.5',
    mode: 'troubleshooting',
    title: 'W18: Fault Repair — Unplugged & Miswired Port',
    locationLabel: 'Level 5 · Fault Finding',
    description:
      'PC2 and PC3 report red/dead links: PC2 was cabled with an invalid Console cable and PC3 is unplugged. Restore green lights across all 4 PCs.',
    instructions: [
      'Click and delete the red Console cable on PC2.',
      'Rewire PC2 Fa0 -> SW0 Fa0/3 and PC3 Fa0 -> SW0 Fa0/4 with Straight-Through UTP.',
    ],
    points: 120,
    devices: [
      {
        id: 'w18-sw0', kind: 'switch', name: 'SW0', x: 375, y: 165,
        ports: [
          { id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.34 },
          { id: 'fa2', label: 'Fa0/2', kind: 'eth', xOffset: 0.14, yOffset: 0.72 },
          { id: 'fa3', label: 'Fa0/3', kind: 'eth', xOffset: 0.88, yOffset: 0.34 },
          { id: 'fa4', label: 'Fa0/4', kind: 'eth', xOffset: 0.88, yOffset: 0.72 },
        ],
      },
      { id: 'w18-pc0', kind: 'pc', name: 'PC0', x: 75, y: 75, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w18-pc1', kind: 'pc', name: 'PC1', x: 75, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w18-pc2', kind: 'pc', name: 'PC2', x: 675, y: 75, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
      { id: 'w18-pc3', kind: 'pc', name: 'PC3', x: 675, y: 255, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    initialWires: [
      { id: 'w18-ok1', fromDeviceId: 'w18-pc0', fromPortId: 'fa0', toDeviceId: 'w18-sw0', toPortId: 'fa1', cableType: 'straight' },
      { id: 'w18-ok2', fromDeviceId: 'w18-pc1', fromPortId: 'fa0', toDeviceId: 'w18-sw0', toPortId: 'fa2', cableType: 'straight' },
      {
        id: 'w18-bad',
        fromDeviceId: 'w18-pc2',
        fromPortId: 'fa0',
        toDeviceId: 'w18-sw0',
        toPortId: 'fa3',
        cableType: 'console',
        isFaulty: true,
        faultReason: 'Rollover Console cable plugged into Ethernet switch port.',
      },
    ],
    requiredConnections: [
      { fromDeviceId: 'w18-pc0', fromPortId: 'fa0', toDeviceId: 'w18-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0 Fa0/1.' },
      { fromDeviceId: 'w18-pc1', fromPortId: 'fa0', toDeviceId: 'w18-sw0', toPortId: 'fa2', cableType: 'straight', hint: 'PC1 to SW0 Fa0/2.' },
      { fromDeviceId: 'w18-pc2', fromPortId: 'fa0', toDeviceId: 'w18-sw0', toPortId: 'fa3', cableType: 'straight', hint: 'Replace PC2 cable with Straight-Through UTP.' },
      { fromDeviceId: 'w18-pc3', fromPortId: 'fa0', toDeviceId: 'w18-sw0', toPortId: 'fa4', cableType: 'straight', hint: 'Plug PC3 Fa0 into SW0 Fa0/4 (Straight-Through).' },
    ],
  },
  {
    id: 'w19',
    moduleId: 'mod-8',
    lessonCode: '8.5',
    mode: 'router_config',
    title: 'W19: Fault Repair — IP & Gateway Conflict',
    locationLabel: 'Level 5 · Fault Finding',
    description:
      'Fix the red wrong-port uplink on Router R1 and correct the DHCP Start IP pool below so it avoids conflicting with gateway 192.168.1.1.',
    instructions: [
      'Remove the red faulty wire and rewire SW0 Fa0/24 -> R1 Gi0/0 (Straight-Through).',
      'Set WPA2 security (8+ char key), enable DHCP, and set Start IP inside 192.168.1.2 – 192.168.1.240 (e.g. 192.168.1.50).',
    ],
    points: 120,
    devices: [
      { id: 'w19-pc0', kind: 'pc', name: 'PC0', x: 75, y: 165, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w19-sw0', kind: 'switch', name: 'SW0', x: 350, y: 165, ports: [{ id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w19-r1', kind: 'router', name: 'Router R1', subtitle: '192.168.1.1', x: 645, y: 165, ports: [{ id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.56 }] },
    ],
    initialWires: [
      { id: 'w19-ok1', fromDeviceId: 'w19-pc0', fromPortId: 'fa0', toDeviceId: 'w19-sw0', toPortId: 'fa1', cableType: 'straight' },
      {
        id: 'w19-bad',
        fromDeviceId: 'w19-sw0',
        fromPortId: 'fa24',
        toDeviceId: 'w19-r1',
        toPortId: 'gi0-0',
        cableType: 'crossover',
        isFaulty: true,
        faultReason: 'Switch-to-Router link needs Straight-Through UTP.',
      },
    ],
    requiredConnections: [
      { fromDeviceId: 'w19-pc0', fromPortId: 'fa0', toDeviceId: 'w19-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0.' },
      { fromDeviceId: 'w19-sw0', fromPortId: 'fa24', toDeviceId: 'w19-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'SW0 to R1 Gi0/0 with Straight-Through UTP.' },
    ],
    routerConfigReq: {
      minPasswordLength: 8,
      requireWpaSecurity: true,
      requireDhcpEnabled: true,
      expectedGatewayIp: '192.168.1.1',
      expectedStartIpPrefix: '192.168.1.',
    },
  },
  {
    id: 'w20',
    moduleId: 'mod-8',
    lessonCode: '8.5',
    mode: 'troubleshooting',
    title: 'W20: Boss Challenge — 3 Hidden Topology Faults',
    locationLabel: 'Level 5 · Fault Finding',
    description:
      'Identify and repair all 3 cabling faults across LAN A, LAN B, and the ISP uplink so the entire network pings cleanly.',
    instructions: [
      'Click and remove all 3 red faulty wires on the canvas.',
      'Rewire: PC0 -> SW0 Fa0/1 (Straight), SW0 Fa0/24 -> R1 Gi0/0 (Straight), R1 Gi0/1 -> SW1 Fa0/24 (Straight), and R1 Gi0/2 -> ISP0 (Crossover).',
    ],
    points: 120,
    devices: [
      { id: 'w20-pc0', kind: 'pc', name: 'PC0 (LAN A)', x: 55, y: 120, ports: [{ id: 'fa0', label: 'Fa0', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      { id: 'w20-sw0', kind: 'switch', name: 'SW0', x: 235, y: 120, ports: [{ id: 'fa1', label: 'Fa0/1', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }, { id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.88, yOffset: 0.56 }] },
      {
        id: 'w20-r1', kind: 'router', name: 'Core R1', x: 430, y: 165,
        ports: [
          { id: 'gi0-0', label: 'Gi0/0', kind: 'lan', xOffset: 0.14, yOffset: 0.36 },
          { id: 'gi0-1', label: 'Gi0/1', kind: 'lan', xOffset: 0.88, yOffset: 0.36 },
          { id: 'gi0-2', label: 'Gi0/2 WAN', kind: 'wan', xOffset: 0.5, yOffset: 0.9 },
        ],
      },
      { id: 'w20-sw1', kind: 'switch', name: 'SW1 (LAN B)', x: 645, y: 120, ports: [{ id: 'fa24', label: 'Fa0/24', kind: 'eth', xOffset: 0.14, yOffset: 0.56 }] },
      { id: 'w20-isp', kind: 'isp', name: 'ISP0 Cloud', x: 430, y: 315, ports: [{ id: 'wan', label: 'WAN', kind: 'wan', xOffset: 0.5, yOffset: 0.14 }] },
    ],
    initialWires: [
      { id: 'w20-ok', fromDeviceId: 'w20-pc0', fromPortId: 'fa0', toDeviceId: 'w20-sw0', toPortId: 'fa1', cableType: 'straight' },
      { id: 'w20-f1', fromDeviceId: 'w20-sw0', fromPortId: 'fa24', toDeviceId: 'w20-r1', toPortId: 'gi0-0', cableType: 'console', isFaulty: true, faultReason: 'Fault 1: Console cable used for switch-to-router Ethernet trunk.' },
      { id: 'w20-f2', fromDeviceId: 'w20-r1', fromPortId: 'gi0-1', toDeviceId: 'w20-sw1', toPortId: 'fa24', cableType: 'fiber', isFaulty: true, faultReason: 'Fault 2: Fiber plugged into copper FastEthernet port.' },
      { id: 'w20-f3', fromDeviceId: 'w20-r1', fromPortId: 'gi0-2', toDeviceId: 'w20-isp', toPortId: 'wan', cableType: 'straight', isFaulty: true, faultReason: 'Fault 3: R1 WAN to ISP0 needs Crossover UTP in classic mode.' },
    ],
    requiredConnections: [
      { fromDeviceId: 'w20-pc0', fromPortId: 'fa0', toDeviceId: 'w20-sw0', toPortId: 'fa1', cableType: 'straight', hint: 'PC0 to SW0 Fa0/1 (Straight-Through).' },
      { fromDeviceId: 'w20-sw0', fromPortId: 'fa24', toDeviceId: 'w20-r1', toPortId: 'gi0-0', cableType: 'straight', hint: 'SW0 Fa0/24 to R1 Gi0/0 (Straight-Through).' },
      { fromDeviceId: 'w20-r1', fromPortId: 'gi0-1', toDeviceId: 'w20-sw1', toPortId: 'fa24', cableType: 'straight', hint: 'R1 Gi0/1 to SW1 Fa0/24 (Straight-Through).' },
      { fromDeviceId: 'w20-r1', fromPortId: 'gi0-2', toDeviceId: 'w20-isp', toPortId: 'wan', cableType: 'crossover', hint: 'R1 Gi0/2 WAN to ISP0 requires Crossover UTP.' },
    ],
  },
];
