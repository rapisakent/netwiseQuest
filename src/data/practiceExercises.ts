export interface PracticeTopic {
  id: string;
  order: number;
  moduleOrder: number;
  lessonCode: string;
  title: string;
  subtitle: string;
}

export type PracticeExerciseKind = 'choice' | 'input' | 'order';

export interface PracticeExercise {
  id: string;
  topicId: string;
  exerciseNumber: number;
  difficulty: 'easy' | 'medium' | 'hard';
  kind: PracticeExerciseKind;
  title: string;
  prompt: string;
  /** Optional terminal/packet/scenario context shown cleanly in a monospaced block */
  contextLines?: string[];
  /** For 'choice' */
  options?: string[];
  correctIndex?: number;
  /** For 'input' */
  inputPlaceholder?: string;
  acceptedAnswers?: string[];
  /** For 'order' (correct sequence from top to bottom) */
  orderItems?: string[];
  hint: string;
  explanation: string;
}

export const PRACTICE_TOPICS: PracticeTopic[] = [
  {
    id: 'prac-subnet',
    order: 1,
    moduleOrder: 4,
    lessonCode: '4.3',
    title: 'IPv4 Addressing & Subnetting',
    subtitle: 'Private vs public IPs, CIDR masks, and host ranges',
  },
  {
    id: 'prac-osi',
    order: 2,
    moduleOrder: 5,
    lessonCode: '5.3',
    title: 'OSI & TCP/IP Layer Mapping',
    subtitle: 'PDUs, device layers, and encapsulation sequence',
  },
  {
    id: 'prac-ports',
    order: 3,
    moduleOrder: 1,
    lessonCode: '1.5',
    title: 'Ports & Protocol Identification',
    subtitle: 'Common TCP/UDP ports used in campus & web servers',
  },
  {
    id: 'prac-media',
    order: 4,
    moduleOrder: 3,
    lessonCode: '3.8',
    title: 'Cable Media & Pinout Selection',
    subtitle: 'UTP vs fiber, crossover vs straight, and T568B pairs',
  },
  {
    id: 'prac-safety',
    order: 5,
    moduleOrder: 6,
    lessonCode: '6.4',
    title: 'Digital Safety & Cyber Law Triage',
    subtitle: 'Phishing red flags, malware types, RA 10173 & RA 10175',
  },
  {
    id: 'prac-perf',
    order: 6,
    moduleOrder: 5,
    lessonCode: '5.2',
    title: 'Bandwidth, Throughput & Latency',
    subtitle: 'Mbps to MB/s conversion, transfer times, and RTT checks',
  },
  {
    id: 'prac-binary',
    order: 7,
    moduleOrder: 1,
    lessonCode: '1.3',
    title: 'Binary, Hex & MAC/IPv6 Basics',
    subtitle: 'Octet binary conversion, hexadecimal nibbles & MAC format',
  },
];

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  // ================= TOPIC 1: IPV4 ADDRESSING & SUBNETTING =================
  {
    id: 'pe-1',
    topicId: 'prac-subnet',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'choice',
    title: 'Spot the APIPA Self-Assigned Address',
    prompt:
      'A student workstation cannot reach the DOrSU DHCP server and auto-configures an IP address. Which address indicates DHCP failed?',
    options: ['192.168.1.25', '172.16.10.4', '169.254.48.19', '10.0.5.12'],
    correctIndex: 2,
    hint: 'Automatic Private IP Addressing (APIPA) always uses the 169.254.0.0/16 block.',
    explanation:
      '169.254.0.0/16 is assigned locally by Windows when no DHCP Offer arrives, meaning the PC cannot reach the gateway or internet.',
  },
  {
    id: 'pe-2',
    topicId: 'prac-subnet',
    exerciseNumber: 2,
    difficulty: 'medium',
    kind: 'input',
    title: 'CIDR /26 Subnet Mask Conversion',
    prompt: 'Convert the CIDR prefix /26 into its dotted-decimal IPv4 subnet mask.',
    contextLines: ['Subnet prefix: 192.168.10.0/26', 'Binary mask: 11111111.11111111.11111111.11000000'],
    inputPlaceholder: 'e.g. 255.255.255.0',
    acceptedAnswers: ['255.255.255.192'],
    hint: 'The last octet has two 1 bits: 128 + 64.',
    explanation:
      '26 network bits equal three full octets (255.255.255) plus 128 + 64 = 192 in the fourth octet (255.255.255.192).',
  },
  {
    id: 'pe-3',
    topicId: 'prac-subnet',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'input',
    title: 'Usable Hosts in a /28 Subnet',
    prompt:
      'How many usable host IPv4 addresses are available inside a 192.168.50.0/28 laboratory VLAN?',
    contextLines: ['Total bits = 32', 'Network bits = 28 -> Host bits = 4'],
    inputPlaceholder: 'Enter number of usable hosts',
    acceptedAnswers: ['14'],
    hint: 'Formula: 2^(host bits) - 2 (subtracting network ID and broadcast address).',
    explanation:
      'With 4 host bits, 2^4 = 16 total addresses. Subtracting the network address (.0) and broadcast address (.15) leaves 14 usable hosts.',
  },
  {
    id: 'pe-4',
    topicId: 'prac-subnet',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'input',
    title: 'Find the Broadcast Address',
    prompt: 'What is the broadcast address for the subnet 10.20.30.64/26?',
    contextLines: ['Network ID: 10.20.30.64', 'Block size for /26: 64 addresses (.64 to .127)'],
    inputPlaceholder: 'e.g. 10.20.30.255',
    acceptedAnswers: ['10.20.30.127'],
    hint: 'Next network starts at .128, so the broadcast is one address before it.',
    explanation:
      'In a /26 block starting at .64, the range spans .64 through .127. The last address (10.20.30.127) is the broadcast address.',
  },

  // ================= TOPIC 2: OSI & TCP/IP LAYER MAPPING =================
  {
    id: 'pe-5',
    topicId: 'prac-osi',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'order',
    title: 'Order Top-Down Encapsulation PDUs',
    prompt:
      'Arrange the Protocol Data Units (PDUs) in exact top-down encapsulation order from Application data down to physical wire transmission.',
    orderItems: ['Data (Application)', 'Segment (Transport)', 'Packet (Network)', 'Frame (Data Link)', 'Bits (Physical)'],
    hint: 'Start with user Data, split into Segments, wrap in IP Packets, frame for MAC, and send as Bits.',
    explanation:
      'As data moves down the stack: Application creates Data -> Transport builds Segments -> Network adds IP to form Packets -> Data Link wraps Frames -> Physical transmits Bits.',
  },
  {
    id: 'pe-6',
    topicId: 'prac-osi',
    exerciseNumber: 2,
    difficulty: 'easy',
    kind: 'choice',
    title: 'Switch Forwarding Layer',
    prompt:
      'A Layer 2 managed switch builds a CAM table to forward Ethernet frames by MAC address. Which OSI layer does it operate at?',
    options: [
      'Layer 1 — Physical',
      'Layer 2 — Data Link',
      'Layer 3 — Network',
      'Layer 4 — Transport',
    ],
    correctIndex: 1,
    hint: 'MAC addresses and Ethernet frames belong just above physical cables.',
    explanation:
      'Standard switches operate at OSI Layer 2 (Data Link), inspecting source and destination MAC addresses inside Ethernet frames.',
  },
  {
    id: 'pe-7',
    topicId: 'prac-osi',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'order',
    title: 'Order the TCP 3-Way Handshake',
    prompt:
      'Put the steps of establishing a reliable TCP connection between a browser and the DOrSU portal server in chronological order.',
    orderItems: [
      'Client sends SYN packet to server',
      'Server replies with SYN-ACK packet',
      'Client responds with ACK packet',
      'Established session begins HTTP data transfer',
    ],
    hint: 'Synchronize -> Synchronize-Acknowledge -> Acknowledge -> Transfer.',
    explanation:
      'TCP uses SYN -> SYN-ACK -> ACK to synchronize sequence numbers and confirm bidirectional reachability before exchanging payload data.',
  },
  {
    id: 'pe-8',
    topicId: 'prac-osi',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'choice',
    title: 'TCP/IP Model Consolidation',
    prompt:
      'OSI Layers 5 (Session), 6 (Presentation), and 7 (Application) map into which single layer in the practical 4-layer TCP/IP model?',
    options: ['Internet Layer', 'Transport Layer', 'Application Layer', 'Network Access Layer'],
    correctIndex: 2,
    hint: 'TCP/IP merges user-facing session, formatting, and protocol duties into the top layer.',
    explanation:
      'In the 4-layer TCP/IP model, OSI Layers 5–7 are combined into the Application Layer (handling HTTP, DNS, TLS formatting, and sessions).',
  },

  // ================= TOPIC 3: PORTS & PROTOCOL IDENTIFICATION =================
  {
    id: 'pe-9',
    topicId: 'prac-ports',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'input',
    title: 'Secure Web (HTTPS) Port',
    prompt: 'Enter the default well-known TCP port number used by HTTPS encrypted web traffic.',
    contextLines: ['Protocol: HTTPS (HTTP over TLS)', 'Target: https://portal.dorsu.edu.ph'],
    inputPlaceholder: 'Port number',
    acceptedAnswers: ['443'],
    hint: 'Plain HTTP uses 80; encrypted HTTPS uses a three-digit port in the 400s.',
    explanation:
      'HTTPS runs over TCP port 443, wrapping web requests inside TLS encryption so credentials cannot be read in plaintext.',
  },
  {
    id: 'pe-10',
    topicId: 'prac-ports',
    exerciseNumber: 2,
    difficulty: 'easy',
    kind: 'input',
    title: 'Encrypted Remote CLI (SSH) Port',
    prompt:
      'You need to allow encrypted remote command-line administration through a campus firewall instead of insecure Telnet (port 23). Which TCP port does SSH use?',
    inputPlaceholder: 'Port number',
    acceptedAnswers: ['22'],
    hint: 'One number below Telnet (23).',
    explanation:
      'SSH (Secure Shell) listens on TCP port 22 and encrypts both login credentials and terminal commands.',
  },
  {
    id: 'pe-11',
    topicId: 'prac-ports',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Identify the Name Resolution Port',
    prompt:
      'If a firewall accidentally blocks UDP/TCP port 53 outbound, what symptom will students notice first?',
    options: [
      'PCs cannot obtain an IP address from DHCP',
      'Ping to 8.8.8.8 works, but websites by domain name fail to load',
      'HTTPS pages downgrade to HTTP',
      'Remote Desktop (RDP) disconnects immediately',
    ],
    correctIndex: 1,
    hint: 'Port 53 translates human hostnames (like dorsu.edu.ph) into IPv4/IPv6 addresses.',
    explanation:
      'Port 53 is DNS. Raw IP pings like 8.8.8.8 still succeed, but domain lookups fail until UDP/TCP 53 is permitted.',
  },
  {
    id: 'pe-12',
    topicId: 'prac-ports',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'choice',
    title: 'DHCP Broadcast Ports (DORA)',
    prompt: 'Which pair of UDP ports is used by DHCP clients and servers during IP lease assignment?',
    options: ['UDP 20 & 21', 'UDP 67 & 68', 'UDP 161 & 162', 'UDP 500 & 4500'],
    correctIndex: 1,
    hint: 'Server listens on 67; client receives responses on 68.',
    explanation:
      'DHCP uses UDP port 67 (server) and UDP port 68 (client) to exchange Discover, Offer, Request, and Acknowledge packets.',
  },

  // ================= TOPIC 4: CABLE MEDIA & PINOUT SELECTION =================
  {
    id: 'pe-13',
    topicId: 'prac-media',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'choice',
    title: 'Maximum Copper UTP Run Length',
    prompt:
      'You are running Cat6 UTP from a server closet switch to a lab across campus. What is the maximum standardized horizontal cable distance before signal attenuation requires a switch or fiber?',
    options: ['50 meters', '100 meters', '250 meters', '500 meters'],
    correctIndex: 1,
    hint: 'Think 328 feet in metric (standard Ethernet copper segment limit).',
    explanation:
      'TIA/EIA standards limit twisted-pair Ethernet (Cat5e/Cat6) to 100 meters (90m solid horizontal + 10m patch cords). Beyond 100m, use fiber optic.',
  },
  {
    id: 'pe-14',
    topicId: 'prac-media',
    exerciseNumber: 2,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Eliminating EMI Near Power Conduit',
    prompt:
      'A link between two DOrSU buildings passes parallel to high-voltage AC power lines and drops packets during peak hours. Which medium eliminates electromagnetic interference (EMI)?',
    options: [
      'Unshielded Cat5e UTP',
      'Single-mode Fiber Optic cable',
      'Rollover Serial Console cable',
      'Coaxial RG-59 cable',
    ],
    correctIndex: 1,
    hint: 'Glass/plastic carries pulses of light instead of electrical voltage.',
    explanation:
      'Fiber optic cable transmits light pulses rather than electricity, making it completely immune to electromagnetic and radio-frequency interference.',
  },
  {
    id: 'pe-15',
    topicId: 'prac-media',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'order',
    title: 'Order First 4 Pins of T568B',
    prompt: 'Arrange the first 4 copper wire colors (Pin 1 to Pin 4) of the TIA/EIA-568B standard.',
    orderItems: ['Pin 1: White-Orange', 'Pin 2: Orange', 'Pin 3: White-Green', 'Pin 4: Blue'],
    hint: 'Orange pair starts on Pins 1-2, then White-Green splits onto Pin 3 before Blue on Pin 4.',
    explanation:
      'T568B begins White-Orange (1), Orange (2), White-Green (3), Blue (4), followed by White-Blue (5), Green (6), White-Brown (7), Brown (8).',
  },
  {
    id: 'pe-16',
    topicId: 'prac-media',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'choice',
    title: 'Direct Router-to-Router Classic Cabling',
    prompt:
      'In classic networking labs without Auto-MDIX, which cable connects two like Gigabit/FastEthernet interfaces directly (such as PC NIC to PC NIC or Router Eth to Router Eth)?',
    options: ['Straight-Through UTP', 'Crossover UTP', 'Rollover Console', 'Single-Mode Fiber'],
    correctIndex: 1,
    hint: 'Transmit pins (1,2) on one end must cross to Receive pins (3,6) on the other end.',
    explanation:
      'A Crossover cable swaps the TX (1,2) and RX (3,6) pairs between T568A and T568B ends so two identical DTE/DCE Ethernet ports can talk directly.',
  },

  // ================= TOPIC 5: DIGITAL SAFETY & CYBER LAW TRIAGE =================
  {
    id: 'pe-17',
    topicId: 'prac-safety',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'choice',
    title: 'Inspecting a Spoofed Portal Link',
    prompt:
      'An SMS urges you to verify your enrollment within 30 minutes at "http://dorsu-edu-ph.login-verify-site.com". What is the strongest red flag?',
    options: [
      'It mentions enrollment',
      'It uses a lookalike subdomain on an unrelated external domain and plain HTTP',
      'It was sent in the afternoon',
      'It includes hyphens in the URL',
    ],
    correctIndex: 1,
    hint: 'Always read the root domain immediately before the first single slash (/).',
    explanation:
      'The real root domain here is "login-verify-site.com", not "dorsu.edu.ph", and it lacks HTTPS encryption—classic credential harvesting phishing.',
  },
  {
    id: 'pe-18',
    topicId: 'prac-safety',
    exerciseNumber: 2,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Classify Self-Propagating Malware',
    prompt:
      'An unpatched lab workstation gets infected and immediately scans the LAN subnet to infect other PCs automatically without any user clicking a file. What type of malware is this?',
    options: ['Trojan Horse', 'Network Worm', 'Adware', 'Keylogger'],
    correctIndex: 1,
    hint: 'Unlike viruses or trojans, this malware replicates over network vulnerabilities on its own.',
    explanation:
      'A network worm self-propagates across connected machines by exploiting open services or unpatched OS flaws without human interaction.',
  },
  {
    id: 'pe-19',
    topicId: 'prac-safety',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Philippine Data Privacy vs Cybercrime Law',
    prompt:
      'A university office leaks a spreadsheet containing student IDs, home addresses, and phone numbers on a public drive without consent. Which Philippine law governs personal data protection and breach notification?',
    options: [
      'RA 10173 — Data Privacy Act of 2012',
      'RA 8792 — E-Commerce Act',
      'RA 9292 — Electronics Engineering Law',
      'RA 10627 — Anti-Bullying Act',
    ],
    correctIndex: 0,
    hint: 'Enforced by the National Privacy Commission (NPC).',
    explanation:
      'Republic Act 10173 (Data Privacy Act of 2012) safeguards personal and sensitive personal information and mandates breach reporting to the NPC.',
  },
  {
    id: 'pe-20',
    topicId: 'prac-safety',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'order',
    title: 'Incident Response Order for Suspected Ransomware',
    prompt:
      'A lab PC begins encrypting shared folder files. Order the immediate response actions from first to last.',
    orderItems: [
      'Unplug Ethernet / disable Wi-Fi to isolate the infected host',
      'Preserve logs and notify the IT / Cybersecurity coordinator',
      'Wipe and reimage the infected drive from a verified clean image',
      'Restore clean data from an offline 3-2-1 backup',
    ],
    hint: 'Stop lateral spread first, report/preserve evidence, rebuild cleanly, then restore backups.',
    explanation:
      'Containment (disconnecting network) prevents ransomware from encrypting network shares before clean eradication and offline backup recovery.',
  },

  // ================= TOPIC 6: BANDWIDTH, THROUGHPUT & LATENCY =================
  {
    id: 'pe-21',
    topicId: 'prac-perf',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'input',
    title: 'Megabits to Megabytes Conversion',
    prompt:
      'Your campus fiber link is rated at 80 Mbps (Megabits per second). What is the theoretical maximum download rate in MB/s (Megabytes per second)?',
    contextLines: ['1 Byte = 8 bits', 'Bandwidth = 80 Mbps'],
    inputPlaceholder: 'Enter value in MB/s (number only)',
    acceptedAnswers: ['10', '10 mb/s', '10mb/s'],
    hint: 'Divide Megabits per second by 8.',
    explanation: '80 Megabits / 8 bits per Byte = 10 Megabytes per second (10 MB/s).',
  },
  {
    id: 'pe-22',
    topicId: 'prac-perf',
    exerciseNumber: 2,
    difficulty: 'medium',
    kind: 'input',
    title: 'File Transfer Time Calculation',
    prompt:
      'At an actual sustained throughput of 10 MB/s, how many seconds does it take to download a 600 MB networking lab ISO image?',
    contextLines: ['File size: 600 MB', 'Actual throughput: 10 MB/s'],
    inputPlaceholder: 'Seconds (number only)',
    acceptedAnswers: ['60', '60s', '60 seconds'],
    hint: 'Time = File Size (MB) / Throughput (MB/s).',
    explanation: '600 MB / 10 MB/s = 60 seconds (1 minute).',
  },
  {
    id: 'pe-23',
    topicId: 'prac-perf',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Diagnosing Voice Call Choppy Audio (Jitter)',
    prompt:
      'Students on a campus video call experience robotic, choppy audio even though bandwidth tests show 100 Mbps available. Ping shows replies alternating wildly between 12 ms and 290 ms. Which metric is causing the issue?',
    options: ['Maximum MTU', 'High Jitter (latency variation)', 'T568B Crosstalk', 'DNS TTL'],
    correctIndex: 1,
    hint: 'Real-time voice/video buffers break when packet arrival delays fluctuate unpredictably.',
    explanation:
      'Jitter is the variation in packet delay (RTT jumping from 12 ms to 290 ms), causing voice packets to arrive out of schedule.',
  },
  {
    id: 'pe-24',
    topicId: 'prac-perf',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'choice',
    title: 'Why Throughput Is Lower Than Rated Bandwidth',
    prompt:
      'A 100 Mbps Ethernet link typically delivers ~94 Mbps of actual application file data. What accounts for the remaining ~6%?',
    options: [
      'IP, TCP, and Ethernet frame headers plus protocol acknowledgments',
      'Unused RJ45 brown wire pairs',
      'DNS caching delay',
      'Monitor refresh rate',
    ],
    correctIndex: 0,
    hint: 'Every packet carries Layer 2, Layer 3, and Layer 4 headers alongside your file payload.',
    explanation:
      'Protocol overhead (Ethernet preambles/headers, IP headers, TCP headers, and ACK packets) consumes a portion of raw link bandwidth, leaving net goodput/throughput slightly lower.',
  },

  // ================= TOPIC 7: BINARY, HEX & MAC/IPV6 BASICS =================
  {
    id: 'pe-25',
    topicId: 'prac-binary',
    exerciseNumber: 1,
    difficulty: 'easy',
    kind: 'input',
    title: 'Convert Binary IPv4 Octet to Decimal',
    prompt:
      'Convert the 8-bit binary IPv4 octet 11000000 into its decimal value.',
    contextLines: ['Bit weights: 128  64  32  16  8  4  2  1', 'Binary:        1   1   0   0  0  0  0  0'],
    inputPlaceholder: 'Decimal octet (0–255)',
    acceptedAnswers: ['192'],
    hint: 'Add the bit weights where there is a 1: 128 + 64.',
    explanation: '128 + 64 = 192, which is the first octet of private 192.168.x.x networks.',
  },
  {
    id: 'pe-26',
    topicId: 'prac-binary',
    exerciseNumber: 2,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Hexadecimal Byte Value (0xFF)',
    prompt:
      'In Ethernet MAC addresses and subnet representations, what decimal and binary value does the two-digit hexadecimal byte FF represent?',
    options: [
      '255 (11111111 in binary)',
      '128 (10000000 in binary)',
      '240 (11110000 in binary)',
      '15 (00001111 in binary)',
    ],
    correctIndex: 0,
    hint: 'Hex F equals 15 (1111 in binary). Multiply high nibble by 16 and add low nibble: 15×16 + 15.',
    explanation:
      'Each hex digit represents 4 bits (a nibble). FF = 1111 1111 = 255, matching an Ethernet broadcast MAC byte (FF:FF:FF:FF:FF:FF).',
  },
  {
    id: 'pe-27',
    topicId: 'prac-binary',
    exerciseNumber: 3,
    difficulty: 'medium',
    kind: 'choice',
    title: 'Identify MAC Address Structure',
    prompt:
      'A NIC reports physical address A4-BB-6D-19-4C-02. How many bits long is this Layer 2 MAC address, and what do the first three bytes (A4-BB-6D) identify?',
    options: [
      '48 bits total; first 3 bytes are the OUI (manufacturer ID)',
      '32 bits total; first 3 bytes are the IPv4 subnet mask',
      '64 bits total; first 3 bytes are the TCP port range',
      '128 bits total; first 3 bytes are the DNS zone',
    ],
    correctIndex: 0,
    hint: '6 bytes × 8 bits per byte = total length; IEEE assigns the first 24 bits to hardware vendors.',
    explanation:
      'An IEEE 802 MAC address is 48 bits (6 bytes / 12 hex digits). The first 24 bits form the Organizationally Unique Identifier (OUI).',
  },
  {
    id: 'pe-28',
    topicId: 'prac-binary',
    exerciseNumber: 4,
    difficulty: 'hard',
    kind: 'input',
    title: 'IPv6 Total Address Bit Length',
    prompt:
      'An IPv6 address consists of 8 colon-separated hexadecimal groups, with 16 bits in each group. How many total bits are in an IPv6 address?',
    contextLines: ['Example: 2001:0db8:85a3:0000:0000:8a2e:0370:7334', '8 hextets × 16 bits each'],
    inputPlaceholder: 'Total bits (number only)',
    acceptedAnswers: ['128', '128 bits', '128-bit'],
    hint: 'Multiply 8 groups by 16 bits per group.',
    explanation: '8 × 16 = 128 bits, providing 2^128 addresses compared to IPv4’s 32 bits.',
  },
];
