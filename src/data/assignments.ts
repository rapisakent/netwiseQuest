import type { AssignmentDefinition } from '../types.ts';

export const DORSU_COHORTS = [
  'BSIT-1A', 'BSIT-1B', 'BSIT-1C', 'BSIT-1D', 'BSIT-1E', 'BSIT-1F', 'BSIT-1G',
  'BSIT-2A', 'BSIT-2B', 'BSIT-2C', 'BSIT-2D', 'BSIT-2E', 'BSIT-2F', 'BSIT-2G',
  'BSIT-3A', 'BSIT-3B', 'BSIT-3C', 'BSIT-3D', 'BSIT-3E', 'BSIT-3F', 'BSIT-3G',
  'BSIT-4A', 'BSIT-4B', 'BSIT-4C', 'BSIT-4D', 'BSIT-4E', 'BSIT-4F', 'BSIT-4G',
] as const;

export const CORE_ASSIGNMENTS: AssignmentDefinition[] = [
  {
    id: 'assign-mod1-packet-audit',
    moduleId: 'mod-1',
    title: 'Lab 1: DOrSU Library Bandwidth & Packet Audit',
    instructions:
      'Measure or calculate per-student throughput for a 60 Mbps campus line shared by 20 simultaneous students, and explain why TCP packet switching prevents single-file stalls.',
    rubric: [
      'Correct per-student Mbps and MB/s conversion',
      'Clear explanation of 1,500-byte MTU packet interleaving',
      'Practical recommendation for DOrSU library download scheduling',
    ],
    maxPoints: 100,
    dueDateLabel: 'Module 1 Lab',
  },
  {
    id: 'assign-mod3-t568b-checklist',
    moduleId: 'mod-3',
    title: 'Lab 2: TIA/EIA-568B Patch Cable & Pinout Verification',
    instructions:
      'Write out the exact 8-pin TIA/EIA-568B color order from Pin 1 to Pin 8 and specify which pins carry TX/RX on 100BASE-TX vs Gigabit Ethernet.',
    rubric: [
      'Exact Pin 1–8 color sequence (W/O, O, W/G, B, W/B, G, W/Br, Br)',
      'Identifies Straight-Through vs Crossover use cases',
      'Lists cable length limit (100m) and bend-radius precautions',
    ],
    maxPoints: 120,
    dueDateLabel: 'Module 3 Lab',
  },
  {
    id: 'assign-mod4-cisco-ios-config',
    moduleId: 'mod-4',
    title: 'Lab 3: Cisco IOS Gateway Configuration Script',
    instructions:
      'Submit a clean Cisco IOS command sequence to enter global configuration mode, set hostname DOrSU-R1, configure GigabitEthernet0/0 with 192.168.10.1/24, enable the interface, and save to NVRAM.',
    rubric: [
      'Uses enable -> configure terminal -> hostname DOrSU-R1',
      'Assigns 192.168.10.1 255.255.255.0 and executes no shutdown',
      'Saves configuration with copy running-config startup-config or wr',
    ],
    maxPoints: 150,
    dueDateLabel: 'Module 4 CLI Lab',
  },
  {
    id: 'assign-mod6-ip-subnet-plan',
    moduleId: 'mod-6',
    title: 'Lab 4: Campus Building IPv4 Subnetting Plan',
    instructions:
      'Design a 192.168.50.0/24 allocation divided into subnets for Faculty (30 hosts), Computer Lab A (60 hosts), and Student Wi-Fi (100 hosts) with gateway and DNS settings.',
    rubric: [
      'Valid CIDR masks with zero overlapping ranges',
      'Correct usable host ranges and default gateway IPs',
      'Includes DNS verification commands (nslookup / ipconfig)',
    ],
    maxPoints: 150,
    dueDateLabel: 'Module 6 Lab',
  },
  {
    id: 'assign-mod7-cyber-resilience',
    moduleId: 'mod-7',
    title: 'Lab 5: Davao Oriental Outage & Anti-Phishing Action Plan',
    instructions:
      'Prepare a short barangay/campus resilience checklist covering UPS sizing for ONT/router continuity during brownouts and three verification steps under RA 10173 / RA 10175 against e-wallet phishing.',
    rubric: [
      'Includes UPS runtime continuity for ONT + Wi-Fi router',
      'Lists 3 concrete phishing red-flag checks (URL, sender, OTP)',
      'Cites RA 10173 or RA 10175 student protection rules',
    ],
    maxPoints: 120,
    dueDateLabel: 'Module 7 Capstone',
  },
];
