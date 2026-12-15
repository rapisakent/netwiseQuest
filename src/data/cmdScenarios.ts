export interface CmdModuleGroup {
  id: string;
  order: number;
  lessonId: string;
  title: string;
  subtitle: string;
  totalPoints: number;
}

export interface CmdScenario {
  id: string;
  scenarioNumber: number; // 1..64
  cmdModuleOrder: number; // 1..8
  lessonId: string; // les-7-1 .. les-7-8
  difficulty: 'easy' | 'medium' | 'hard';
  points: 10 | 20 | 30;
  needsAdmin: boolean;
  shellMode: 'cmd' | 'powershell';
  kind: 'type' | 'choose' | 'order';
  prompt: string;
  expectedCommand: string;
  /** Token validation rules for typed commands */
  baseCommands: string[];
  requiredFlags?: string[];
  optionalFlags?: string[];
  targetPatterns?: string[];
  /** Multiple-choice / sequence items for choose & order drills (#15, 24, 47, 64) */
  choices?: string[];
  correctChoiceIndex?: number;
  orderSteps?: string[]; // In correct order
  outputDisplay?: string[]; // Shown as prompt context for #15 etc.
  simulatedOutput: string[];
  hints: [string, string];
  explanation: string;
}

export const CMD_MODULES: CmdModuleGroup[] = [
  { id: 'cmd-mod-1', order: 1, lessonId: 'les-7-1', title: 'Connectivity with ping', subtitle: 'ICMP echo, loopback, counts & MTU checks', totalPoints: 150 },
  { id: 'cmd-mod-2', order: 2, lessonId: 'les-7-2', title: 'IP Configuration', subtitle: 'ipconfig, DHCP release/renew & getmac', totalPoints: 150 },
  { id: 'cmd-mod-3', order: 3, lessonId: 'les-7-3', title: 'DNS & Name Resolution', subtitle: 'nslookup, MX/NS records & DNS cache', totalPoints: 150 },
  { id: 'cmd-mod-4', order: 4, lessonId: 'les-7-4', title: 'Paths & Routing', subtitle: 'tracert, pathping & route table updates', totalPoints: 150 },
  { id: 'cmd-mod-5', order: 5, lessonId: 'les-7-5', title: 'Ports & Connections', subtitle: 'netstat, findstr, tasklist & Test-NetConnection', totalPoints: 150 },
  { id: 'cmd-mod-6', order: 6, lessonId: 'les-7-6', title: 'ARP & LAN', subtitle: 'arp cache, NetBIOS & network drive mapping', totalPoints: 150 },
  { id: 'cmd-mod-7', order: 7, lessonId: 'les-7-7', title: 'netsh & Configuration', subtitle: 'Static IP, Wi-Fi profiles & stack resets', totalPoints: 150 },
  { id: 'cmd-mod-8', order: 8, lessonId: 'les-7-8', title: 'Security & Remote Tools', subtitle: 'Firewall rules, curl, ssh & fault chains', totalPoints: 150 },
];

export const CMD_SCENARIOS: CmdScenario[] = [
  // ================= MODULE 1: CONNECTIVITY WITH PING =================
  {
    id: 'cmd-1', scenarioNumber: 1, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: "Check that your own PC's network stack works using the IPv4 loopback address.",
    expectedCommand: 'ping 127.0.0.1',
    baseCommands: ['ping'],
    targetPatterns: ['127.0.0.1', 'localhost'],
    simulatedOutput: [
      'Pinging 127.0.0.1 with 32 bytes of data:',
      'Reply from 127.0.0.1: bytes=32 time<1ms TTL=128',
      'Reply from 127.0.0.1: bytes=32 time<1ms TTL=128',
      'Packets: Sent = 4, Received = 4, Lost = 0 (0% loss).',
    ],
    hints: ['Use the ping command followed by the IPv4 loopback address.', 'Type: ping 127.0.0.1'],
    explanation: '127.0.0.1 tests your local TCP/IP stack without needing a working cable or router.',
  },
  {
    id: 'cmd-2', scenarioNumber: 2, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Test if the local router at 192.168.1.1 is reachable.',
    expectedCommand: 'ping 192.168.1.1',
    baseCommands: ['ping'],
    targetPatterns: ['192.168.1.1'],
    simulatedOutput: [
      'Pinging 192.168.1.1 with 32 bytes of data:',
      'Reply from 192.168.1.1: bytes=32 time=2ms TTL=64',
      'Reply from 192.168.1.1: bytes=32 time=1ms TTL=64',
      'Packets: Sent = 4, Received = 4, Lost = 0 (0% loss).',
    ],
    hints: ['Send ICMP echo requests to the default gateway address.', 'Type: ping 192.168.1.1'],
    explanation: 'A reply from 192.168.1.1 confirms physical cabling and local LAN reachability to your gateway.',
  },
  {
    id: 'cmd-3', scenarioNumber: 3, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Test raw internet connectivity by pinging Google Public DNS (8.8.8.8).',
    expectedCommand: 'ping 8.8.8.8',
    baseCommands: ['ping'],
    targetPatterns: ['8.8.8.8'],
    simulatedOutput: [
      'Pinging 8.8.8.8 with 32 bytes of data:',
      'Reply from 8.8.8.8: bytes=32 time=24ms TTL=117',
      'Reply from 8.8.8.8: bytes=32 time=23ms TTL=117',
      'Packets: Sent = 4, Received = 4, Lost = 0 (0% loss).',
    ],
    hints: ['Use ping with an external public IP to bypass DNS.', 'Type: ping 8.8.8.8'],
    explanation: 'Pinging 8.8.8.8 isolates WAN routing from DNS problems: if 8.8.8.8 replies, internet routing works.',
  },
  {
    id: 'cmd-4', scenarioNumber: 4, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Send exactly 10 echo packets to the host named server.',
    expectedCommand: 'ping -n 10 server',
    baseCommands: ['ping'],
    requiredFlags: ['-n 10', '/n 10'],
    targetPatterns: ['server'],
    simulatedOutput: [
      'Pinging server [192.168.1.20] with 32 bytes of data:',
      'Reply from 192.168.1.20: bytes=32 time=1ms TTL=64 (x10)',
      'Packets: Sent = 10, Received = 10, Lost = 0 (0% loss).',
    ],
    hints: ['Windows uses -n <count> (not Linux -c) to choose packet count.', 'Type: ping -n 10 server'],
    explanation: 'ping -n 10 sends 10 packets instead of the default 4, useful for measuring intermittent packet loss.',
  },
  {
    id: 'cmd-5', scenarioNumber: 5, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Ping the host server continuously until manually stopped (Ctrl+C).',
    expectedCommand: 'ping -t server',
    baseCommands: ['ping'],
    requiredFlags: ['-t', '/t'],
    targetPatterns: ['server'],
    simulatedOutput: [
      'Pinging server [192.168.1.20] with 32 bytes of data:',
      'Reply from 192.168.1.20: bytes=32 time=1ms TTL=64',
      'Reply from 192.168.1.20: bytes=32 time=2ms TTL=64',
      '^C Control-C pressed. Continuous monitoring stopped.',
    ],
    hints: ['Which Windows ping switch runs endlessly until Ctrl+C?', 'Type: ping -t server'],
    explanation: 'ping -t helps technicians watch a link live while swapping cables or rebooting a switch.',
  },
  {
    id: 'cmd-6', scenarioNumber: 6, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Send ping packets with a 1000-byte payload to server.',
    expectedCommand: 'ping -l 1000 server',
    baseCommands: ['ping'],
    requiredFlags: ['-l 1000', '/l 1000'],
    targetPatterns: ['server'],
    simulatedOutput: [
      'Pinging server [192.168.1.20] with 1000 bytes of data:',
      'Reply from 192.168.1.20: bytes=1000 time=3ms TTL=64',
      'Packets: Sent = 4, Received = 4, Lost = 0 (0% loss).',
    ],
    hints: ['Use the -l (length/size) switch followed by 1000.', 'Type: ping -l 1000 server'],
    explanation: 'Large payloads with -l expose framing or duplex errors that tiny 32-byte pings sometimes miss.',
  },
  {
    id: 'cmd-7', scenarioNumber: 7, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: "Test the standard 1500-byte Ethernet MTU to server with the Don't Fragment flag set (1472 data bytes).",
    expectedCommand: 'ping -f -l 1472 server',
    baseCommands: ['ping'],
    requiredFlags: ['-f', '/f', '-l 1472', '/l 1472'],
    targetPatterns: ['server'],
    simulatedOutput: [
      'Pinging server [192.168.1.20] with 1472 bytes of data:',
      'Reply from 192.168.1.20: bytes=1472 time=2ms TTL=64',
      '1472 bytes data + 20B IP + 8B ICMP = 1500B Ethernet MTU OK.',
    ],
    hints: ['Combine -f (do not fragment) with -l 1472.', 'Type: ping -f -l 1472 server'],
    explanation: '1472 + 28 bytes of IP/ICMP headers = 1500 MTU. If 1472 replies and 1473 fragments, path MTU is 1500.',
  },
  {
    id: 'cmd-8', scenarioNumber: 8, cmdModuleOrder: 1, lessonId: 'les-7-1',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Send 4 echo requests to server with a strict 500 ms timeout.',
    expectedCommand: 'ping -w 500 -n 4 server',
    baseCommands: ['ping'],
    requiredFlags: ['-w 500', '/w 500', '-n 4', '/n 4'],
    targetPatterns: ['server'],
    simulatedOutput: [
      'Pinging server [192.168.1.20] with 32 bytes of data:',
      'Reply from 192.168.1.20: bytes=32 time=18ms TTL=64',
      'Packets: Sent = 4, Received = 4, Lost = 0 (Timeout = 500ms).',
    ],
    hints: ['Use -w 500 for timeout (ms) and -n 4 for packet count.', 'Type: ping -w 500 -n 4 server'],
    explanation: '-w sets how many milliseconds Windows waits for each reply before reporting Request timed out.',
  },

  // ================= MODULE 2: IP CONFIGURATION =================
  {
    id: 'cmd-9', scenarioNumber: 9, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Show your basic IPv4 address, subnet mask, and default gateway.',
    expectedCommand: 'ipconfig',
    baseCommands: ['ipconfig'],
    simulatedOutput: [
      'Ethernet adapter Ethernet:',
      '   IPv4 Address. . . . . . . . . . . : 192.168.1.42',
      '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
      '   Default Gateway . . . . . . . . . : 192.168.1.1',
    ],
    hints: ['Use the standard Windows IP display command with no switches.', 'Type: ipconfig'],
    explanation: 'ipconfig quickly reveals whether your PC holds a valid LAN IP or a 169.254.x.x APIPA fallback address.',
  },
  {
    id: 'cmd-10', scenarioNumber: 10, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Show complete adapter details including MAC address, DHCP server, and DNS servers.',
    expectedCommand: 'ipconfig /all',
    baseCommands: ['ipconfig'],
    requiredFlags: ['/all', '-all'],
    simulatedOutput: [
      'Ethernet adapter Ethernet:',
      '   Physical Address. . . . . . . . . : 3C-52-82-4A-91-0B',
      '   DHCP Enabled. . . . . . . . . . . : Yes',
      '   IPv4 Address. . . . . . . . . . . : 192.168.1.42(Preferred)',
      '   DHCP Server . . . . . . . . . . . : 192.168.1.1',
      '   DNS Servers . . . . . . . . . . . : 8.8.8.8',
    ],
    hints: ['Add /all to ipconfig to reveal MAC, DHCP, and DNS.', 'Type: ipconfig /all'],
    explanation: 'ipconfig /all shows Physical (MAC) Address, DHCP lease timestamps, and active DNS servers.',
  },
  {
    id: 'cmd-11', scenarioNumber: 11, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: "Display this computer's network host name.",
    expectedCommand: 'hostname',
    baseCommands: ['hostname'],
    simulatedOutput: ['DORSU-LAB-PC14'],
    hints: ['A single one-word command prints the Windows machine name.', 'Type: hostname'],
    explanation: 'hostname confirms the device identity registered on local DNS/Active Directory or router DHCP leases.',
  },
  {
    id: 'cmd-12', scenarioNumber: 12, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Release the current DHCP IPv4 lease on your adapters (requires Administrator).',
    expectedCommand: 'ipconfig /release',
    baseCommands: ['ipconfig'],
    requiredFlags: ['/release', '-release'],
    simulatedOutput: [
      'Windows IP Configuration',
      'An address has not yet been associated with the network endpoint.',
      'DHCP lease released cleanly.',
    ],
    hints: ['Enable Run as Administrator first, then use ipconfig /release.', 'Type: ipconfig /release'],
    explanation: 'Releasing drops the current IP lease so the NIC can request a fresh address when troubleshooting stale subnets.',
  },
  {
    id: 'cmd-13', scenarioNumber: 13, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Request a fresh IPv4 lease from the DHCP server (requires Administrator).',
    expectedCommand: 'ipconfig /renew',
    baseCommands: ['ipconfig'],
    requiredFlags: ['/renew', '-renew'],
    simulatedOutput: [
      'Ethernet adapter Ethernet:',
      '   IPv4 Address. . . . . . . . . . . : 192.168.1.58',
      '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
      '   Default Gateway . . . . . . . . . : 192.168.1.1',
    ],
    hints: ['Run as Administrator, then run ipconfig with the renew switch.', 'Type: ipconfig /renew'],
    explanation: 'ipconfig /renew runs the DORA handshake (Discover, Offer, Request, Acknowledge) to acquire a new lease.',
  },
  {
    id: 'cmd-14', scenarioNumber: 14, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'List the hardware MAC address of every network adapter.',
    expectedCommand: 'getmac',
    baseCommands: ['getmac'],
    simulatedOutput: [
      'Physical Address    Transport Name',
      '=================== ================================================',
      '3C-52-82-4A-91-0B   \\Device\\Tcpip_{7A1B32E4-1290-4A2C-A9F1}',
      'A4-5E-60-C1-19-8D   Media disconnected',
    ],
    hints: ['Use the dedicated Windows command that starts with get...', 'Type: getmac'],
    explanation: 'getmac lists Layer 2 MAC addresses and shows whether each physical adapter is connected or Media disconnected.',
  },
  {
    id: 'cmd-15', scenarioNumber: 15, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'choose',
    prompt: 'Inspect the ipconfig output below and identify why this PC cannot reach the internet.',
    expectedCommand: 'Read ipconfig output',
    baseCommands: ['ipconfig'],
    outputDisplay: [
      'Ethernet adapter Ethernet:',
      '   Autoconfiguration IPv4 Address. . : 169.254.112.45',
      '   Subnet Mask . . . . . . . . . . . : 255.255.0.0',
      '   Default Gateway . . . . . . . . . : ',
    ],
    choices: [
      'PC received a 169.254.x.x APIPA address with no Default Gateway (DHCP failed).',
      'Subnet mask 255.255.0.0 blocked HTTPS traffic on port 443.',
      'The PC has a duplicate MAC address on Ethernet.',
      'DNS cache is full and needs nslookup /flush.',
    ],
    correctChoiceIndex: 0,
    simulatedOutput: [
      'Diagnosis verified: 169.254.x.x indicates DHCP failure -> APIPA fallback.',
    ],
    hints: ['Look at the 169.254.112.45 IPv4 address and blank Default Gateway.', '169.254.x.x means Automatic Private IP Addressing (DHCP server unreachable).'],
    explanation: 'Whenever a Windows host shows 169.254.x.x and an empty gateway, it could not contact any DHCP server.',
  },
  {
    id: 'cmd-16', scenarioNumber: 16, cmdModuleOrder: 2, lessonId: 'les-7-2',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Show IP configuration across all interfaces using the netsh utility.',
    expectedCommand: 'netsh interface ip show config',
    baseCommands: ['netsh'],
    requiredFlags: ['interface', 'ip', 'show', 'config'],
    simulatedOutput: [
      'Configuration for interface "Ethernet"',
      '    DHCP enabled:                         Yes',
      '    IP Address:                           192.168.1.58',
      '    Subnet Prefix:                        192.168.1.0/24 (mask 255.255.255.0)',
      '    Default Gateway:                      192.168.1.1',
    ],
    hints: ['Start with netsh interface ip show ...', 'Type: netsh interface ip show config'],
    explanation: 'netsh interface ip show config displays clean CIDR prefixes, metric weights, and statically vs DHCP-assigned DNS.',
  },

  // ================= MODULE 3: DNS & NAME RESOLUTION =================
  {
    id: 'cmd-17', scenarioNumber: 17, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Look up the IP address of example.com using DNS.',
    expectedCommand: 'nslookup example.com',
    baseCommands: ['nslookup'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'Server:  dns.dorsu.local',
      'Address:  192.168.1.1',
      'Name:    example.com',
      'Address:  93.184.216.34',
    ],
    hints: ['Use Windows Name Server Lookup (nslookup).', 'Type: nslookup example.com'],
    explanation: 'nslookup queries your configured DNS server and prints the resolved A/AAAA IP records.',
  },
  {
    id: 'cmd-18', scenarioNumber: 18, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'easy', points: 10, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'A website moved servers and still resolves to an old address. Flush the local DNS resolver cache (Admin).',
    expectedCommand: 'ipconfig /flushdns',
    baseCommands: ['ipconfig'],
    requiredFlags: ['/flushdns', '-flushdns'],
    simulatedOutput: [
      'Windows IP Configuration',
      'Successfully flushed the DNS Resolver Cache.',
    ],
    hints: ['Click Run as Administrator, then run ipconfig with the flush switch.', 'Type: ipconfig /flushdns'],
    explanation: 'ipconfig /flushdns clears cached domain-to-IP records so Windows fetches updated entries from DNS.',
  },
  {
    id: 'cmd-19', scenarioNumber: 19, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Display the domain names and TTL values currently stored in your PC DNS cache.',
    expectedCommand: 'ipconfig /displaydns',
    baseCommands: ['ipconfig'],
    requiredFlags: ['/displaydns', '-displaydns'],
    simulatedOutput: [
      'example.com',
      '----------------------------------------',
      'Record Name . . . . . : example.com',
      'Record Type . . . . . : 1 (A)',
      'Time To Live  . . . . : 1824',
      'A (Host) Record . . . : 93.184.216.34',
    ],
    hints: ['Use ipconfig with the displaydns switch.', 'Type: ipconfig /displaydns'],
    explanation: 'ipconfig /displaydns reveals cached entries and negative cache hits before flushing.',
  },
  {
    id: 'cmd-20', scenarioNumber: 20, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Query Google DNS (8.8.8.8) directly for example.com instead of using your default router DNS.',
    expectedCommand: 'nslookup example.com 8.8.8.8',
    baseCommands: ['nslookup'],
    targetPatterns: ['example.com', '8.8.8.8'],
    simulatedOutput: [
      'Server:  dns.google',
      'Address:  8.8.8.8',
      'Non-authoritative answer:',
      'Name:    example.com',
      'Address:  93.184.216.34',
    ],
    hints: ['Pass the target domain and then 8.8.8.8 as the second argument.', 'Type: nslookup example.com 8.8.8.8'],
    explanation: 'Testing against 8.8.8.8 confirms whether your local ISP DNS server is broken while external DNS still works.',
  },
  {
    id: 'cmd-21', scenarioNumber: 21, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Find the mail exchange (MX) servers for example.com.',
    expectedCommand: 'nslookup -type=mx example.com',
    baseCommands: ['nslookup'],
    requiredFlags: ['-type=mx', '/type=mx', '-querytype=mx'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'example.com   MX preference = 10, mail exchanger = mail.example.com',
    ],
    hints: ['Use nslookup with -type=mx.', 'Type: nslookup -type=mx example.com'],
    explanation: 'MX records tell email servers where to deliver messages for a domain.',
  },
  {
    id: 'cmd-22', scenarioNumber: 22, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Perform a reverse DNS lookup to find the hostname behind 8.8.8.8.',
    expectedCommand: 'nslookup 8.8.8.8',
    baseCommands: ['nslookup'],
    targetPatterns: ['8.8.8.8'],
    simulatedOutput: [
      'Name:    dns.google',
      'Address:  8.8.8.8',
    ],
    hints: ['Pass the IPv4 address directly to nslookup.', 'Type: nslookup 8.8.8.8'],
    explanation: 'Reverse PTR lookups translate an IP address back into its registered domain name.',
  },
  {
    id: 'cmd-23', scenarioNumber: 23, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Query the authoritative name servers (NS records) for example.com.',
    expectedCommand: 'nslookup -type=ns example.com',
    baseCommands: ['nslookup'],
    requiredFlags: ['-type=ns', '/type=ns', '-querytype=ns'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'example.com   nameserver = a.iana-servers.net',
      'example.com   nameserver = b.iana-servers.net',
    ],
    hints: ['Set -type=ns in nslookup.', 'Type: nslookup -type=ns example.com'],
    explanation: 'NS records identify which DNS servers hold authority over a domain zone.',
  },
  {
    id: 'cmd-24', scenarioNumber: 24, cmdModuleOrder: 3, lessonId: 'les-7-3',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'choose',
    prompt: 'A student can ping 8.8.8.8 and open sites by IP, but websites fail by domain name. Choose the correct fix sequence.',
    expectedCommand: 'ipconfig /flushdns -> test nslookup -> set working DNS (8.8.8.8)',
    baseCommands: ['ipconfig'],
    choices: [
      '1) Flush stale DNS cache (ipconfig /flushdns), 2) Test nslookup against 8.8.8.8, 3) Switch interface DNS server if ISP DNS fails.',
      '1) Run ipconfig /release, 2) Replace the Ethernet cable with Crossover, 3) Disable IPv4.',
      '1) Run arp -a, 2) Reinstall the Wi-Fi antenna, 3) Ping 127.0.0.1.',
      '1) Run hostname, 2) Add a static route to 10.0.0.0, 3) Turn off Firewall.',
    ],
    correctChoiceIndex: 0,
    simulatedOutput: [
      'DNS resolution restored: sites open normally by domain name.',
    ],
    hints: ['When IP ping works but names fail, the fault sits strictly at the DNS layer.', 'Flush local DNS cache first, verify external DNS with nslookup, then update DNS settings.'],
    explanation: 'Working IP connectivity + broken domain names always points to DNS caching or an unreachable DNS resolver.',
  },

  // ================= MODULE 4: PATHS & ROUTING =================
  {
    id: 'cmd-25', scenarioNumber: 25, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Trace every router hop between your PC and example.com.',
    expectedCommand: 'tracert example.com',
    baseCommands: ['tracert'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'Tracing route to example.com [93.184.216.34] over a maximum of 30 hops:',
      '  1    1 ms     1 ms     1 ms  192.168.1.1',
      '  2   12 ms    11 ms    12 ms  10.42.0.1',
      '  3   25 ms    24 ms    24 ms  93.184.216.34',
      'Trace complete.',
    ],
    hints: ['Windows spells trace route as tracert.', 'Type: tracert example.com'],
    explanation: 'tracert increments IP TTL values (1, 2, 3...) to reveal every router hop along the path.',
  },
  {
    id: 'cmd-26', scenarioNumber: 26, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: "Display the Windows PC's IPv4 and IPv6 routing table.",
    expectedCommand: 'route print',
    baseCommands: ['route'],
    requiredFlags: ['print'],
    simulatedOutput: [
      'IPv4 Route Table',
      'Network Destination        Netmask          Gateway       Interface  Metric',
      '          0.0.0.0          0.0.0.0      192.168.1.1    192.168.1.42     25',
      '      192.168.1.0    255.255.255.0         On-link     192.168.1.42    281',
    ],
    hints: ['Use the route command with the print subcommand.', 'Type: route print'],
    explanation: '0.0.0.0 / 0.0.0.0 is your default route pointing out via your Default Gateway.',
  },
  {
    id: 'cmd-27', scenarioNumber: 27, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'View the routing table using netstat instead of route.',
    expectedCommand: 'netstat -r',
    baseCommands: ['netstat'],
    requiredFlags: ['-r', '/r'],
    simulatedOutput: [
      'IPv4 Route Table',
      'Active Routes: Default Gateway 192.168.1.1 -> Interface 192.168.1.42 (Metric 25)',
    ],
    hints: ['Use netstat with the -r (routing) switch.', 'Type: netstat -r'],
    explanation: 'netstat -r prints the identical kernel routing table as route print.',
  },
  {
    id: 'cmd-28', scenarioNumber: 28, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Trace the route to example.com faster by skipping reverse DNS host lookups.',
    expectedCommand: 'tracert -d example.com',
    baseCommands: ['tracert'],
    requiredFlags: ['-d', '/d'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'Tracing route to example.com [93.184.216.34]:',
      '  1   <1 ms   192.168.1.1',
      '  2   11 ms   10.42.0.1',
      '  3   24 ms   93.184.216.34',
    ],
    hints: ['Add -d (do not resolve addresses to hostnames) to tracert.', 'Type: tracert -d example.com'],
    explanation: 'tracert -d prevents slow DNS delays at each hop when troubleshooting busy ISP routers.',
  },
  {
    id: 'cmd-29', scenarioNumber: 29, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Trace example.com while limiting the maximum number of hops to 15.',
    expectedCommand: 'tracert -h 15 example.com',
    baseCommands: ['tracert'],
    requiredFlags: ['-h 15', '/h 15'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'Tracing route to example.com over a maximum of 15 hops:',
      '  1    1 ms   192.168.1.1',
      '  2   12 ms   10.42.0.1',
      '  3   24 ms   93.184.216.34',
    ],
    hints: ['Use -h 15 to cap max hops.', 'Type: tracert -h 15 example.com'],
    explanation: 'Capping hops with -h stops endless looping traces quickly when a route stalls far upstream.',
  },
  {
    id: 'cmd-30', scenarioNumber: 30, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Run a combined traceroute + multi-packet loss analysis to example.com to see which hop drops packets.',
    expectedCommand: 'pathping example.com',
    baseCommands: ['pathping'],
    targetPatterns: ['example.com'],
    simulatedOutput: [
      'Tracing route to example.com [93.184.216.34]...',
      'Computing statistics for 75 seconds...',
      'Hop  RTT   Lost/Sent = Pct  Address',
      '  0                         192.168.1.42',
      '  1    1ms     0/ 100 =  0%  192.168.1.1',
      '  2   48ms    12/ 100 = 12%  10.42.0.1  <-- Loss detected here',
    ],
    hints: ['Windows combines ping + tracert into a single command called pathping.', 'Type: pathping example.com'],
    explanation: 'pathping sends 100 pings to every hop along the route to pinpoint exactly where congestion or packet loss starts.',
  },
  {
    id: 'cmd-31', scenarioNumber: 31, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'hard', points: 30, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Add a static route to network 10.10.0.0 with mask 255.255.255.0 via gateway 192.168.1.254 (Admin).',
    expectedCommand: 'route add 10.10.0.0 mask 255.255.255.0 192.168.1.254',
    baseCommands: ['route'],
    requiredFlags: ['add', '10.10.0.0', 'mask', '255.255.255.0'],
    targetPatterns: ['192.168.1.254'],
    simulatedOutput: [' OK! Static route added to 10.10.0.0/24 via 192.168.1.254.'],
    hints: ['Enable Run as Administrator. Format: route add <net> mask <mask> <gateway>', 'Type: route add 10.10.0.0 mask 255.255.255.0 192.168.1.254'],
    explanation: 'Static routes steer traffic for an internal subnet through a secondary lab or VPN router.',
  },
  {
    id: 'cmd-32', scenarioNumber: 32, cmdModuleOrder: 4, lessonId: 'les-7-4',
    difficulty: 'hard', points: 30, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Delete the static route for destination 10.10.0.0 (Admin).',
    expectedCommand: 'route delete 10.10.0.0',
    baseCommands: ['route'],
    requiredFlags: ['delete'],
    targetPatterns: ['10.10.0.0'],
    simulatedOutput: [' OK! Route to 10.10.0.0 deleted.'],
    hints: ['Run as Administrator and use route delete <network>.', 'Type: route delete 10.10.0.0'],
    explanation: 'route delete removes outdated static paths so traffic returns to the default gateway.',
  },

  // ================= MODULE 5: PORTS & CONNECTIONS =================
  {
    id: 'cmd-33', scenarioNumber: 33, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Display active network connections on this computer.',
    expectedCommand: 'netstat',
    baseCommands: ['netstat'],
    simulatedOutput: [
      'Active Connections',
      '  Proto  Local Address          Foreign Address        State',
      '  TCP    192.168.1.42:51420     93.184.216.34:443      ESTABLISHED',
    ],
    hints: ['Use the basic network statistics command.', 'Type: netstat'],
    explanation: 'Running netstat with no flags lists established TCP sockets and active sessions.',
  },
  {
    id: 'cmd-34', scenarioNumber: 34, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Show all listening ports and active connections using numerical addresses.',
    expectedCommand: 'netstat -an',
    baseCommands: ['netstat'],
    requiredFlags: ['-an', '-a -n', '-na'],
    simulatedOutput: [
      '  Proto  Local Address          Foreign Address        State',
      '  TCP    0.0.0.0:80             0.0.0.0:0              LISTENING',
      '  TCP    0.0.0.0:443            0.0.0.0:0              LISTENING',
      '  UDP    0.0.0.0:5353           *:*',
    ],
    hints: ['Combine -a (all listening + active) with -n (numeric).', 'Type: netstat -an'],
    explanation: '-a reveals servers waiting for incoming connections (LISTENING), while -n avoids slow DNS resolution.',
  },
  {
    id: 'cmd-35', scenarioNumber: 35, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Display active connections with raw numeric IP addresses and port numbers.',
    expectedCommand: 'netstat -n',
    baseCommands: ['netstat'],
    requiredFlags: ['-n', '/n'],
    simulatedOutput: [
      '  Proto  Local Address          Foreign Address        State',
      '  TCP    192.168.1.42:52010     8.8.8.8:443            ESTABLISHED',
    ],
    hints: ['Use netstat with the -n switch.', 'Type: netstat -n'],
    explanation: 'Numeric mode prints :443 instead of :https and numeric IPs for clear diagnostics.',
  },
  {
    id: 'cmd-36', scenarioNumber: 36, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Show all connections, numeric ports, and the owning Process ID (PID) for each socket.',
    expectedCommand: 'netstat -ano',
    baseCommands: ['netstat'],
    requiredFlags: ['-ano', '-a -n -o'],
    simulatedOutput: [
      '  Proto  Local Address          Foreign Address        State           PID',
      '  TCP    0.0.0.0:80             0.0.0.0:0              LISTENING       4120',
      '  TCP    192.168.1.42:51420     93.184.216.34:443      ESTABLISHED     8840',
    ],
    hints: ['Add -o (owning PID) to -an.', 'Type: netstat -ano'],
    explanation: 'netstat -ano identifies which Process ID holds a busy port like 80, 3000, or 443.',
  },
  {
    id: 'cmd-37', scenarioNumber: 37, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Filter netstat -ano output using findstr to locate whatever is using port 80.',
    expectedCommand: 'netstat -ano | findstr :80',
    baseCommands: ['netstat'],
    requiredFlags: ['-ano', '|', 'findstr', ':80'],
    simulatedOutput: [
      '  TCP    0.0.0.0:80             0.0.0.0:0              LISTENING       4120',
    ],
    hints: ['Pipe netstat -ano into findstr :80.', 'Type: netstat -ano | findstr :80'],
    explanation: 'Piping into findstr instantly isolates a single port from hundreds of lines.',
  },
  {
    id: 'cmd-38', scenarioNumber: 38, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Turn a Process ID (use 4120 or PID) into its executable program name using tasklist and findstr.',
    expectedCommand: 'tasklist | findstr 4120',
    baseCommands: ['tasklist'],
    requiredFlags: ['|', 'findstr'],
    simulatedOutput: [
      'httpd.exe                     4120 Services                   0     18,240 K',
    ],
    hints: ['Pipe tasklist into findstr with the PID number (e.g. 4120).', 'Type: tasklist | findstr 4120'],
    explanation: 'tasklist maps numeric PIDs from netstat -ano to actual Windows executables such as node.exe or httpd.exe.',
  },
  {
    id: 'cmd-39', scenarioNumber: 39, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Show per-protocol packet statistics for TCP, UDP, IP, and ICMP.',
    expectedCommand: 'netstat -s',
    baseCommands: ['netstat'],
    requiredFlags: ['-s', '/s'],
    simulatedOutput: [
      'IPv4 Statistics: Packets Received = 48120, Received Header Errors = 0',
      'TCP Statistics: Active Opens = 924, Segments Retransmitted = 3',
      'UDP Statistics: Datagrams Received = 12840, No Ports = 19',
    ],
    hints: ['Use netstat with the -s (statistics) switch.', 'Type: netstat -s'],
    explanation: 'High TCP retransmissions or UDP receive errors indicate congestion or failing NICs.',
  },
  {
    id: 'cmd-40', scenarioNumber: 40, cmdModuleOrder: 5, lessonId: 'les-7-5',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'powershell', kind: 'type',
    prompt: '[PowerShell Mode] Test whether HTTPS port 443 on server is reachable and open.',
    expectedCommand: 'Test-NetConnection server -Port 443',
    baseCommands: ['test-netconnection'],
    requiredFlags: ['-port 443'],
    targetPatterns: ['server'],
    simulatedOutput: [
      'ComputerName     : server',
      'RemoteAddress    : 192.168.1.20',
      'RemotePort       : 443',
      'TcpTestSucceeded : True',
    ],
    hints: ['In PowerShell, use Test-NetConnection <host> -Port <port>.', 'Type: Test-NetConnection server -Port 443'],
    explanation: 'Test-NetConnection performs a real TCP handshake on a chosen port, unlike ICMP ping which only tests layer-3 reachability.',
  },

  // ================= MODULE 6: ARP & LAN =================
  {
    id: 'cmd-41', scenarioNumber: 41, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Inspect the ARP table to see which MAC addresses map to IP addresses on your LAN.',
    expectedCommand: 'arp -a',
    baseCommands: ['arp'],
    requiredFlags: ['-a', '/a'],
    simulatedOutput: [
      'Interface: 192.168.1.42 --- 0x6',
      '  Internet Address      Physical Address      Type',
      '  192.168.1.1           00-1a-2b-3c-4d-5e     dynamic',
      '  192.168.1.20          d4-3d-7e-11-90-22     dynamic',
    ],
    hints: ['Use arp with the -a flag.', 'Type: arp -a'],
    explanation: 'arp -a lists all recently resolved Layer 3 IP -> Layer 2 MAC pairs on the local broadcast domain.',
  },
  {
    id: 'cmd-42', scenarioNumber: 42, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'View the local NetBIOS name table registered by this Windows computer.',
    expectedCommand: 'nbtstat -n',
    baseCommands: ['nbtstat'],
    requiredFlags: ['-n', '/n'],
    simulatedOutput: [
      'Node IpAddress: [192.168.1.42] Scope Id: []',
      'NetBIOS Local Name Table',
      '   DORSU-LAB-PC14 <00>  UNIQUE      Registered',
      '   WORKGROUP      <00>  GROUP       Registered',
    ],
    hints: ['Use nbtstat with the -n switch.', 'Type: nbtstat -n'],
    explanation: 'nbtstat -n shows local SMB/NetBIOS computer and workgroup names active on the LAN.',
  },
  {
    id: 'cmd-43', scenarioNumber: 43, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'List shared computers visible on the local Windows workgroup/domain.',
    expectedCommand: 'net view',
    baseCommands: ['net'],
    requiredFlags: ['view'],
    simulatedOutput: [
      'Server Name            Remark',
      '--------------------------------------------------',
      '\\\\DORSU-LAB-PC14       Student Workstation',
      '\\\\FILE-SERVER          Department File Shares',
    ],
    hints: ['Use the net command with view.', 'Type: net view'],
    explanation: 'net view discovers local SMB file servers announcing themselves on the workgroup.',
  },
  {
    id: 'cmd-44', scenarioNumber: 44, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Add a static ARP entry mapping 192.168.1.50 to MAC aa-bb-cc-dd-ee-ff (Admin).',
    expectedCommand: 'arp -s 192.168.1.50 aa-bb-cc-dd-ee-ff',
    baseCommands: ['arp'],
    requiredFlags: ['-s', '192.168.1.50'],
    targetPatterns: ['aa-bb-cc-dd-ee-ff', 'aa:bb:cc:dd:ee:ff'],
    simulatedOutput: ['Static ARP entry added: 192.168.1.50 -> aa-bb-cc-dd-ee-ff.'],
    hints: ['Run as Administrator, then run arp -s <ip> <mac>.', 'Type: arp -s 192.168.1.50 aa-bb-cc-dd-ee-ff'],
    explanation: 'Static ARP entries lock an IP-to-MAC mapping to prevent ARP spoofing for critical printers or gateways.',
  },
  {
    id: 'cmd-45', scenarioNumber: 45, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Delete the ARP entry for 192.168.1.50 (Admin).',
    expectedCommand: 'arp -d 192.168.1.50',
    baseCommands: ['arp'],
    requiredFlags: ['-d'],
    targetPatterns: ['192.168.1.50'],
    simulatedOutput: ['ARP cache entry for 192.168.1.50 cleared.'],
    hints: ['Run as Administrator and use arp -d <ip>.', 'Type: arp -d 192.168.1.50'],
    explanation: 'Clearing stale ARP entries forces the host to re-discover updated hardware after swapping a NIC or router.',
  },
  {
    id: 'cmd-46', scenarioNumber: 46, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Query the NetBIOS name table of remote host 192.168.1.20.',
    expectedCommand: 'nbtstat -A 192.168.1.20',
    baseCommands: ['nbtstat'],
    requiredFlags: ['-a'],
    targetPatterns: ['192.168.1.20'],
    simulatedOutput: [
      'NetBIOS Remote Machine Name Table',
      '   FILE-SERVER    <00>  UNIQUE      Registered',
      '   MAC Address = D4-3D-7E-11-90-22',
    ],
    hints: ['Use nbtstat -A followed by the remote IP.', 'Type: nbtstat -A 192.168.1.20'],
    explanation: 'nbtstat -A queries a remote LAN host by IP to learn its Windows computer name and workgroup.',
  },
  {
    id: 'cmd-47', scenarioNumber: 47, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'order',
    prompt: 'Two lab PCs may share the same IP (duplicate IP conflict). Put these checks in diagnostic order.',
    expectedCommand: 'ipconfig /all -> arp -a -> ping target -> check MAC conflict',
    baseCommands: ['arp'],
    orderSteps: [
      'Run ipconfig /all on your PC to confirm its assigned IP and own MAC address',
      'Run arp -a to inspect which MAC address currently answers for that IP',
      'Ping the conflicting IP while checking if the ARP MAC fluctuates or differs',
      'Release/renew or reassign a unique static IP on the conflicting host',
    ],
    simulatedOutput: [
      'Order verified: Conflict isolated to MAC mismatch on 192.168.1.55.',
    ],
    hints: ['Start by checking your own IP & MAC, then compare with the LAN ARP table.', 'Order: ipconfig /all -> arp -a -> ping test -> fix conflict.'],
    explanation: 'Comparing ipconfig /all with arp -a proves whether another NIC is claiming your IP address.',
  },
  {
    id: 'cmd-48', scenarioNumber: 48, cmdModuleOrder: 6, lessonId: 'les-7-6',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Map drive letter Z: to the shared folder \\\\server\\share.',
    expectedCommand: 'net use Z: \\\\server\\share',
    baseCommands: ['net'],
    requiredFlags: ['use', 'z:'],
    targetPatterns: ['\\\\server\\share'],
    simulatedOutput: ['The command completed successfully. Drive Z: mapped to \\\\server\\share.'],
    hints: ['Format: net use Z: \\\\server\\share', 'Type: net use Z: \\\\server\\share'],
    explanation: 'net use mounts SMB network shares as Windows drive letters in lab scripts and logon policies.',
  },

  // ================= MODULE 7: NETSH & CONFIGURATION =================
  {
    id: 'cmd-49', scenarioNumber: 49, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'List all network interfaces and their Admin/Connect status.',
    expectedCommand: 'netsh interface show interface',
    baseCommands: ['netsh'],
    requiredFlags: ['interface', 'show', 'interface'],
    simulatedOutput: [
      'Admin State    State          Type             Interface Name',
      '-------------------------------------------------------------------------',
      'Enabled        Connected      Dedicated        Ethernet',
      'Enabled        Disconnected   Dedicated        Wi-Fi',
    ],
    hints: ['Use netsh interface show interface.', 'Type: netsh interface show interface'],
    explanation: 'Quickly verifies if an adapter is administratively Disabled or physically Disconnected.',
  },
  {
    id: 'cmd-50', scenarioNumber: 50, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'List all saved Wi-Fi profiles stored on this computer.',
    expectedCommand: 'netsh wlan show profiles',
    baseCommands: ['netsh'],
    requiredFlags: ['wlan', 'show', 'profiles'],
    simulatedOutput: [
      'User profiles',
      '-------------',
      '    All User Profile     : DOrSU-Campus-WiFi',
      '    All User Profile     : Lab-Workshop-5G',
    ],
    hints: ['Use netsh wlan show ...', 'Type: netsh wlan show profiles'],
    explanation: 'Lists every saved SSID profile before deleting old credentials or exporting settings.',
  },
  {
    id: 'cmd-51', scenarioNumber: 51, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Inspect current Wi-Fi signal percentage, radio type, channel, and SSID.',
    expectedCommand: 'netsh wlan show interfaces',
    baseCommands: ['netsh'],
    requiredFlags: ['wlan', 'show', 'interfaces'],
    simulatedOutput: [
      '    Name                   : Wi-Fi',
      '    SSID                   : DOrSU-Campus-WiFi',
      '    Radio type             : 802.11ax',
      '    Channel                : 36',
      '    Signal                 : 88%',
    ],
    hints: ['Use netsh wlan show interfaces.', 'Type: netsh wlan show interfaces'],
    explanation: 'Shows exact signal quality, Wi-Fi 5/6 PHY standard, transmit speed, and channel for RF troubleshooting.',
  },
  {
    id: 'cmd-52', scenarioNumber: 52, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Assign static IP 192.168.1.50, mask 255.255.255.0, gateway 192.168.1.1 on "Ethernet" (Admin).',
    expectedCommand: 'netsh interface ip set address "Ethernet" static 192.168.1.50 255.255.255.0 192.168.1.1',
    baseCommands: ['netsh'],
    requiredFlags: ['interface', 'ip', 'set', 'address', 'ethernet', 'static'],
    targetPatterns: ['192.168.1.50', '255.255.255.0', '192.168.1.1'],
    simulatedOutput: ['Static IP 192.168.1.50/24 configured on Ethernet.'],
    hints: ['Run as Administrator: netsh interface ip set address "Ethernet" static <ip> <mask> <gw>', 'Type: netsh interface ip set address "Ethernet" static 192.168.1.50 255.255.255.0 192.168.1.1'],
    explanation: 'Automates static workstation/server addressing directly from scripts without opening Control Panel.',
  },
  {
    id: 'cmd-53', scenarioNumber: 53, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Switch the "Ethernet" adapter back to automatic DHCP addressing (Admin).',
    expectedCommand: 'netsh interface ip set address "Ethernet" dhcp',
    baseCommands: ['netsh'],
    requiredFlags: ['interface', 'ip', 'set', 'address', 'ethernet', 'dhcp'],
    simulatedOutput: ['Ethernet interface switched to DHCP mode.'],
    hints: ['Run as Administrator and change static to dhcp.', 'Type: netsh interface ip set address "Ethernet" dhcp'],
    explanation: 'Restores automatic DHCP IP assignment after manual testing.',
  },
  {
    id: 'cmd-54', scenarioNumber: 54, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Configure primary static DNS server 8.8.8.8 on "Ethernet" (Admin).',
    expectedCommand: 'netsh interface ip set dns "Ethernet" static 8.8.8.8',
    baseCommands: ['netsh'],
    requiredFlags: ['interface', 'ip', 'set', 'dns', 'ethernet', 'static'],
    targetPatterns: ['8.8.8.8'],
    simulatedOutput: ['DNS server set to 8.8.8.8 on Ethernet.'],
    hints: ['Run as Administrator: netsh interface ip set dns "Ethernet" static 8.8.8.8', 'Type: netsh interface ip set dns "Ethernet" static 8.8.8.8'],
    explanation: 'Replaces slow or misconfigured DHCP-provided DNS with a reliable resolver.',
  },
  {
    id: 'cmd-55', scenarioNumber: 55, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'hard', points: 30, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'TCP/IP settings on this PC are corrupted. Reset the Windows IP stack (Admin).',
    expectedCommand: 'netsh int ip reset',
    baseCommands: ['netsh'],
    requiredFlags: ['ip', 'reset'],
    simulatedOutput: [
      'Resetting Global, OK!',
      'Resetting Interface, OK!',
      'Restart the computer to complete this action.',
    ],
    hints: ['Run as Administrator: netsh int ip reset (or netsh interface ip reset).', 'Type: netsh int ip reset'],
    explanation: 'Overwrites corrupted TCP/IP registry keys back to clean defaults.',
  },
  {
    id: 'cmd-56', scenarioNumber: 56, cmdModuleOrder: 7, lessonId: 'les-7-7',
    difficulty: 'hard', points: 30, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Ping works, but all browsers and apps fail to open sockets. Reset the Winsock catalog (Admin).',
    expectedCommand: 'netsh winsock reset',
    baseCommands: ['netsh'],
    requiredFlags: ['winsock', 'reset'],
    simulatedOutput: [
      'Sucessfully reset the Winsock Catalog.',
      'You must restart the computer in order to complete the reset.',
    ],
    hints: ['Run as Administrator and reset winsock using netsh.', 'Type: netsh winsock reset'],
    explanation: 'Repairs damaged LSP/Winsock socket layers left behind by broken VPNs or malware.',
  },

  // ================= MODULE 8: SECURITY & REMOTE TOOLS =================
  {
    id: 'cmd-57', scenarioNumber: 57, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Check whether Windows Defender Firewall is enabled across Domain, Private, and Public profiles.',
    expectedCommand: 'netsh advfirewall show allprofiles',
    baseCommands: ['netsh'],
    requiredFlags: ['advfirewall', 'show', 'allprofiles'],
    simulatedOutput: [
      'Domain Profile Settings: State ON',
      'Private Profile Settings: State ON',
      'Public Profile Settings: State ON',
    ],
    hints: ['Use netsh advfirewall show allprofiles.', 'Type: netsh advfirewall show allprofiles'],
    explanation: 'Verifies whether firewall protection is active before assuming a firewall is blocking traffic.',
  },
  {
    id: 'cmd-58', scenarioNumber: 58, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'List local user accounts configured on this Windows host.',
    expectedCommand: 'net user',
    baseCommands: ['net'],
    requiredFlags: ['user'],
    simulatedOutput: [
      'User accounts for \\\\DORSU-LAB-PC14',
      'Administrator            Guest                    Student',
    ],
    hints: ['Use net followed by user.', 'Type: net user'],
    explanation: 'Helps spot unauthorized local accounts during security audits.',
  },
  {
    id: 'cmd-59', scenarioNumber: 59, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'easy', points: 10, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Fetch only the HTTP response headers of https://example.com using curl.',
    expectedCommand: 'curl -I https://example.com',
    baseCommands: ['curl'],
    requiredFlags: ['-i'],
    targetPatterns: ['https://example.com', 'example.com'],
    simulatedOutput: [
      'HTTP/2 200 OK',
      'content-type: text/html; charset=UTF-8',
      'cache-control: max-age=604800',
    ],
    hints: ['Pass -I (head request) to curl before the URL.', 'Type: curl -I https://example.com'],
    explanation: 'curl -I tests TLS, DNS, HTTP status codes (200/301/404/502) and caching headers right from CMD.',
  },
  {
    id: 'cmd-60', scenarioNumber: 60, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'medium', points: 20, needsAdmin: false, shellMode: 'cmd', kind: 'type',
    prompt: 'Open an encrypted remote shell session as user to host 192.168.1.10.',
    expectedCommand: 'ssh user@192.168.1.10',
    baseCommands: ['ssh'],
    targetPatterns: ['user@192.168.1.10'],
    simulatedOutput: [
      'user@192.168.1.10 password: ********',
      'Welcome to NetWise Lab Server (OpenSSH).',
    ],
    hints: ['Windows 10/11 includes OpenSSH: ssh <user>@<ip>.', 'Type: ssh user@192.168.1.10'],
    explanation: 'SSH encrypts remote login and commands, replacing insecure plaintext Telnet.',
  },
  {
    id: 'cmd-61', scenarioNumber: 61, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Add a firewall rule named "Block Telnet" to block inbound TCP port 23 (Admin).',
    expectedCommand: 'netsh advfirewall firewall add rule name="Block Telnet" dir=in action=block protocol=TCP localport=23',
    baseCommands: ['netsh'],
    requiredFlags: ['advfirewall', 'firewall', 'add', 'rule', 'dir=in', 'action=block', 'protocol=tcp', 'localport=23'],
    simulatedOutput: ['Ok. Firewall rule "Block Telnet" added (inbound TCP port 23 blocked).'],
    hints: ['Run as Administrator. Include name="Block Telnet" dir=in action=block protocol=TCP localport=23.', 'Type: netsh advfirewall firewall add rule name="Block Telnet" dir=in action=block protocol=TCP localport=23'],
    explanation: 'Blocking inbound TCP/23 closes legacy Telnet exposure.',
  },
  {
    id: 'cmd-62', scenarioNumber: 62, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'medium', points: 20, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Reveal the saved Wi-Fi password for profile name="X" in clear text (Admin).',
    expectedCommand: 'netsh wlan show profile name="X" key=clear',
    baseCommands: ['netsh'],
    requiredFlags: ['wlan', 'show', 'profile', 'key=clear'],
    targetPatterns: ['name="x"', 'name=x'],
    simulatedOutput: [
      'Security settings:',
      '    Authentication         : WPA2-Personal',
      '    Key Content            : DOrSU-Net-2026!',
    ],
    hints: ['Run as Administrator and add key=clear.', 'Type: netsh wlan show profile name="X" key=clear'],
    explanation: 'IT admins use key=clear on owned devices to recover forgotten Wi-Fi passphrases.',
  },
  {
    id: 'cmd-63', scenarioNumber: 63, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'hard', points: 30, needsAdmin: true, shellMode: 'cmd', kind: 'type',
    prompt: 'Start a built-in Windows packet capture trace without third-party tools (Admin).',
    expectedCommand: 'netsh trace start capture=yes',
    baseCommands: ['netsh'],
    requiredFlags: ['trace', 'start', 'capture=yes'],
    simulatedOutput: [
      'Trace configuration: Status: Running, Capture: Enabled',
      'Output file: %LOCALAPPDATA%\\Temp\\NetTraces\\NetTrace.etl',
    ],
    hints: ['Run as Administrator: netsh trace start capture=yes', 'Type: netsh trace start capture=yes'],
    explanation: 'netsh trace captures live packets to an ETL trace file on clean Windows hosts with zero extra installs.',
  },
  {
    id: 'cmd-64', scenarioNumber: 64, cmdModuleOrder: 8, lessonId: 'les-7-8',
    difficulty: 'hard', points: 30, needsAdmin: false, shellMode: 'cmd', kind: 'order',
    prompt: 'Boss Challenge: A user reports "No internet". Put the 4 CMD checks into systematic bottom-up troubleshooting order.',
    expectedCommand: 'ipconfig -> ping gateway -> ping 8.8.8.8 -> nslookup',
    baseCommands: ['ipconfig', 'ping', 'nslookup'],
    orderSteps: [
      'ipconfig /all — verify valid IPv4 address, mask, gateway & DNS',
      'ping 192.168.1.1 — verify local LAN reachability to default gateway',
      'ping 8.8.8.8 — verify WAN internet routing beyond the router',
      'nslookup example.com — verify DNS domain-to-IP name resolution',
    ],
    simulatedOutput: [
      'Full systematic troubleshooting chain verified! Fault isolated cleanly.',
    ],
    hints: ['Test locally first (own IP -> gateway), then external IP, then DNS name resolution.', 'Order: ipconfig -> ping gateway -> ping 8.8.8.8 -> nslookup'],
    explanation: 'Working step-by-step from local NIC -> gateway -> WAN IP -> DNS isolates any outage in under 60 seconds.',
  },
];

export interface CmdEvalResult {
  score: number;
  maxPoints: number;
  pct: number; // 0..100
  passed: boolean;
  needsAdminBlocked?: boolean;
  breakdown: {
    commandMatch: number; // out of 50
    flagsMatch: number;   // out of 30
    targetMatch: number;  // out of 20
  };
  feedback: string;
  outputLines: string[];
}

const KNOWN_COMMANDS = new Set([
  'ping', 'ipconfig', 'getmac', 'hostname', 'nslookup', 'tracert', 'pathping',
  'route', 'netstat', 'tasklist', 'findstr', 'arp', 'nbtstat', 'net', 'netsh',
  'curl', 'ssh', 'test-netconnection',
]);

export function evaluateTypedCmdScenario(
  scenario: CmdScenario,
  rawInput: string,
  isAdmin: boolean
): CmdEvalResult {
  const trimmed = rawInput.trim().replace(/\s+/g, ' ');
  const lower = trimmed.toLowerCase();

  if (!trimmed) {
    return {
      score: 0,
      maxPoints: scenario.points,
      pct: 0,
      passed: false,
      breakdown: { commandMatch: 0, flagsMatch: 0, targetMatch: 0 },
      feedback: 'Type a Command Prompt command first.',
      outputLines: [],
    };
  }

  const firstToken = lower.split(' ')[0];
  if (!KNOWN_COMMANDS.has(firstToken)) {
    return {
      score: 0,
      maxPoints: scenario.points,
      pct: 0,
      passed: false,
      breakdown: { commandMatch: 0, flagsMatch: 0, targetMatch: 0 },
      feedback: `'${firstToken}' is not recognized as an internal or external command, operable program or batch file.`,
      outputLines: [`'${firstToken}' is not recognized as an internal or external command, operable program or batch file.`],
    };
  }

  const cmdMatches = scenario.baseCommands.some((c) => firstToken === c.toLowerCase());
  if (!cmdMatches) {
    return {
      score: 0,
      maxPoints: scenario.points,
      pct: 0,
      passed: false,
      breakdown: { commandMatch: 0, flagsMatch: 0, targetMatch: 0 },
      feedback: `Command '${firstToken}' ran, but this scenario expects ${scenario.baseCommands[0]}.`,
      outputLines: [`Expected ${scenario.expectedCommand}`],
    };
  }

  if (scenario.needsAdmin && !isAdmin) {
    return {
      score: 0,
      maxPoints: scenario.points,
      pct: 0,
      passed: false,
      needsAdminBlocked: true,
      breakdown: { commandMatch: 50, flagsMatch: 0, targetMatch: 0 },
      feedback: 'The requested operation requires elevation. Click "Run as Administrator" above the terminal and try again.',
      outputLines: ['The requested operation requires elevation (Run as administrator).'],
    };
  }

  // Evaluate 50% command + 30% flags/subcommands + 20% target
  const commandMatch = 50;

  let flagsMatch = 30;
  if (scenario.requiredFlags && scenario.requiredFlags.length > 0) {
    const norm = lower.replace(/\/([a-z])/g, '-$1');
    // For alternatives like -an / -a -n / -na or -type=mx / /type=mx
    const allFlags = scenario.requiredFlags;
    // Check if scenario uses pure aliases (only true when none are multi-part like ['interface','ip','show','config'])
    const isAliasList =
      scenario.scenarioNumber === 10 ||
      scenario.scenarioNumber === 12 ||
      scenario.scenarioNumber === 13 ||
      scenario.scenarioNumber === 18 ||
      scenario.scenarioNumber === 19 ||
      scenario.scenarioNumber === 21 ||
      scenario.scenarioNumber === 23 ||
      scenario.scenarioNumber === 27 ||
      scenario.scenarioNumber === 28 ||
      scenario.scenarioNumber === 34 ||
      scenario.scenarioNumber === 35 ||
      scenario.scenarioNumber === 36 ||
      scenario.scenarioNumber === 39 ||
      scenario.scenarioNumber === 41 ||
      scenario.scenarioNumber === 42 ||
      scenario.scenarioNumber === 46;

    if (isAliasList) {
      const hitAny = allFlags.some((f) => {
        const nf = f.toLowerCase().replace(/\/([a-z])/g, '-$1');
        return norm.includes(nf) || lower.includes(f.toLowerCase());
      });
      flagsMatch = hitAny ? 30 : 0;
    } else if (scenario.scenarioNumber === 4 || scenario.scenarioNumber === 5 || scenario.scenarioNumber === 6 || scenario.scenarioNumber === 29 || scenario.scenarioNumber === 40) {
      // Paired alias options (-n 10 OR /n 10)
      const hitAny = allFlags.some((f) => lower.includes(f.toLowerCase()));
      flagsMatch = hitAny ? 30 : 0;
    } else if (scenario.scenarioNumber === 7 || scenario.scenarioNumber === 8) {
      // Needs both switch pairs (-f and -l 1472, or -w 500 and -n 4)
      const pair1 = allFlags.slice(0, 2).some((f) => lower.includes(f.toLowerCase()));
      const pair2 = allFlags.slice(2, 4).some((f) => lower.includes(f.toLowerCase()));
      flagsMatch = pair1 && pair2 ? 30 : pair1 || pair2 ? 15 : 0;
    } else {
      // Required tokens (all must appear)
      const matchedCount = allFlags.filter((f) => lower.includes(f.toLowerCase())).length;
      flagsMatch = Math.round((matchedCount / allFlags.length) * 30);
    }
  }

  let targetMatch = 20;
  if (scenario.targetPatterns && scenario.targetPatterns.length > 0) {
    if (scenario.scenarioNumber === 20) {
      // Needs BOTH domain and 8.8.8.8
      const hasDom = lower.includes('example.com');
      const hasDns = lower.includes('8.8.8.8');
      targetMatch = hasDom && hasDns ? 20 : hasDom || hasDns ? 10 : 0;
    } else if (scenario.scenarioNumber === 31) {
      targetMatch = lower.includes('192.168.1.254') ? 20 : 0;
    } else if (scenario.scenarioNumber === 52) {
      const count = scenario.targetPatterns.filter((t) => lower.includes(t.toLowerCase())).length;
      targetMatch = Math.round((count / scenario.targetPatterns.length) * 20);
    } else {
      const hit = scenario.targetPatterns.some((t) => lower.includes(t.toLowerCase()));
      targetMatch = hit ? 20 : 0;
    }
  }

  // Also check if scenario #9 ('ipconfig') mistakenly got /all when plain ipconfig was expected (still helpful feedback)
  const pct = commandMatch + flagsMatch + targetMatch;
  const passed = pct === 100;
  const earned = Math.round((pct / 100) * scenario.points);

  let feedback = '';
  if (passed) {
    feedback = `Verified! ${scenario.explanation}`;
  } else if (flagsMatch < 30 && targetMatch === 20) {
    feedback = `Close (${pct}% partial credit): command & target matched, check your switches/options. Expected: ${scenario.expectedCommand}`;
  } else if (targetMatch < 20) {
    feedback = `Close (${pct}% partial credit): check the target IP/hostname/parameter. Expected: ${scenario.expectedCommand}`;
  } else {
    feedback = `Partial match (${pct}%). Expected: ${scenario.expectedCommand}`;
  }

  return {
    score: earned,
    maxPoints: scenario.points,
    pct,
    passed,
    breakdown: { commandMatch, flagsMatch, targetMatch },
    feedback,
    outputLines: passed ? scenario.simulatedOutput : [`Partial output (${pct}%): verify full syntax -> ${scenario.expectedCommand}`],
  };
}
