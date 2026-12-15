import type { Lesson, LessonStudyGuide, Module } from '../types';

function makeLabLesson(
  moduleId: string,
  order: number,
  code: string,
  title: string,
  goal: string,
  durationMin: number,
  visualType: Lesson['learnScreens'][0]['visualType'],
  screens: Lesson['learnScreens'],
  tryActivity: Lesson['tryActivity'],
  recapPoints: [string, string, string],
  studyGuide: LessonStudyGuide,
  quizCount: number,
  wiringChallengeId?: string
): Lesson {
  return {
    id: `les-${code.replace('.', '-')}`,
    moduleId,
    order,
    code,
    title,
    goal,
    durationMin,
    learnScreens: screens.map((s) => ({ ...s, visualType: s.visualType || visualType })),
    videoTitle: `${code} Practical Walkthrough: ${title}`,
    youtubeUrl: 'https://www.youtube.com/watch?v=EkP8l3S8i0U',
    videoDuration: '4:20',
    transcript: studyGuide.overview + ' ' + studyGuide.walkthroughSteps.join(' '),
    tryActivity,
    recapPoints,
    quizCount,
    wiringChallengeId,
    studyGuide,
  };
}

export const MODULE_7: Module = {
  id: 'mod-7',
  order: 7,
  title: 'Windows CMD Networking Lab',
  subtitle: '64 real Command Prompt & PowerShell troubleshooting scenarios',
  description:
    'Master Windows Command Prompt tools step-by-step: ping, ipconfig, nslookup, tracert, route, netstat, arp, netsh, firewall rules, curl, and SSH.',
  estimatedHours: '3.5 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLabLesson(
      'mod-7', 1, '7.1', 'Connectivity with ping',
      'Test TCP/IP stack health, local gateway reachability, payload sizes, timeouts, and Ethernet 1500-byte MTU using ping switches.',
      12, 'cli-tools',
      [
        {
          title: 'What ICMP Echo & ping Reveal',
          body: 'ping sends ICMP Echo Request packets and measures round-trip time (ms) and TTL. Testing 127.0.0.1 verifies your OS TCP/IP stack locally; testing 192.168.1.1 checks the gateway; testing 8.8.8.8 checks internet routing without DNS.',
          visualType: 'cli-tools',
          keyTerms: [
            { term: '127.0.0.1 (Loopback)', definition: 'Verifies local NIC software stack even without a physical cable.' },
            { term: 'ICMP Timeout (-w)', definition: 'Sets milliseconds to wait per reply before reporting Request timed out.' },
          ],
        },
        {
          title: 'Essential ping Switches & MTU (-n, -t, -l, -f)',
          body: 'Windows ping defaults to 4 packets of 32 bytes. Add -n 10 to send 10 packets, -t for continuous monitoring until Ctrl+C, -l 1000 for larger payloads, and -f -l 1472 to test a full 1500-byte Ethernet MTU (1472 + 28 header bytes).',
          visualType: 'bandwidth-latency',
          keyTerms: [
            { term: 'ping -f -l 1472', definition: 'Tests 1500B path MTU cleanly without IP fragmentation.' },
            { term: 'ping -t', definition: 'Runs continuously while you inspect or swap cables.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open the CMD Prompt Lab and solve Scenarios #1–#8 (Module 1: Connectivity with ping).', challengeId: 'cmd-mod-1' },
      [
        'Test 127.0.0.1 -> 192.168.1.1 -> 8.8.8.8 before blaming DNS or websites.',
        'Windows ping accepts switches before or after the host (ping -n 10 server).',
        '1472 data bytes + 28 bytes of IP/ICMP headers equals the standard 1500-byte Ethernet MTU.',
      ],
      {
        overview: 'ICMP ping is your first-line tool for proving whether packets leave your PC, reach your gateway, and cross the internet cleanly.',
        sections: [
          {
            heading: 'Four Targets Every Technician Checks',
            paragraphs: [
              'Testing in isolation saves guesswork. Always start on your own machine before checking switches, routers, or remote DNS servers.',
            ],
            bulletPoints: [
              'ping 127.0.0.1 — checks OS TCP/IP drivers locally.',
              'ping 192.168.1.1 — checks cable/Wi-Fi and local gateway router.',
              'ping 8.8.8.8 — confirms internet IP routing works even if DNS fails.',
            ],
          },
          {
            heading: 'Windows ping Option Order',
            paragraphs: [
              'Unlike Linux (-c), Windows uses -n <count>. Options can appear before or after the destination hostname.',
            ],
            bulletPoints: [
              'ping -n 10 server — send 10 packets to measure packet loss.',
              'ping -t server — continuous ping until Ctrl+C.',
              'ping -f -l 1472 server — set Don’t Fragment bit to verify 1500B MTU.',
            ],
          },
        ],
        comparisonTable: {
          title: 'Windows ping Switch Quick Reference',
          headers: ['Switch', 'Purpose', 'Example'],
          rows: [
            ['-n <count>', 'Send exact number of echo packets', 'ping -n 10 server'],
            ['-t', 'Ping continuously until Ctrl+C', 'ping -t 192.168.1.1'],
            ['-l <size>', 'Set payload size in bytes', 'ping -l 1000 server'],
            ['-f', "Set Don't Fragment flag (IPv4)", 'ping -f -l 1472 server'],
            ['-w <ms>', 'Timeout in milliseconds', 'ping -w 500 -n 4 server'],
          ],
        },
        walkthroughTitle: 'Practice Scenarios #1–#8',
        walkthroughSteps: [
          'Open Simulation -> CMD Prompt Lab -> select Module 1: Connectivity with ping.',
          'Complete #1 through #8 (earn 150 base XP with 50/30/20 syntax grading).',
        ],
        commonMistakes: [
          'Using Linux -c 10 instead of Windows -n 10.',
          'Sending 1500 bytes with -l 1500 instead of 1472 (forgetting the 28-byte IP+ICMP header).',
        ],
      },
      6, 'cmd-mod-1'
    ),

    makeLabLesson(
      'mod-7', 2, '7.2', 'IP Configuration & DHCP Leases',
      'Inspect IPv4 settings, MAC addresses, and DHCP server details; release/renew leases and spot APIPA 169.254.x.x failures.',
      12, 'ip-dhcp-subnet',
      [
        {
          title: 'ipconfig, ipconfig /all, and getmac',
          body: 'ipconfig prints IPv4, Subnet Mask, and Default Gateway. Adding /all adds Physical (MAC) Address, DHCP Server IP, lease timers, and DNS Servers. hostname prints the Windows machine name, while getmac lists MAC addresses across every adapter.',
          visualType: 'ip-dhcp-subnet',
          keyTerms: [
            { term: 'ipconfig /all', definition: 'Displays full NIC details including MAC, DHCP server, and DNS.' },
            { term: '169.254.x.x (APIPA)', definition: 'Fallback address assigned when no DHCP server responded.' },
          ],
        },
        {
          title: 'Admin Elevation for DHCP Release & Renew',
          body: 'ipconfig /release drops a broken or stale lease, and ipconfig /renew requests a new IP via DHCP DORA. Both require an Administrator Command Prompt ("The requested operation requires elevation" appears otherwise).',
          visualType: 'ip-addressing',
          keyTerms: [
            { term: 'Run as Administrator', definition: 'Elevated CMD prompt required by Windows for changing IP/DHCP/DNS/route state.' },
            { term: 'netsh interface ip show config', definition: 'Prints CIDR prefix and metric weights across all interfaces.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open the CMD Prompt Lab and complete Scenarios #9–#16 (Module 2: IP Configuration).', challengeId: 'cmd-mod-2' },
      [
        'ipconfig shows IP/Mask/Gateway; ipconfig /all adds MAC, DHCP, and DNS.',
        'Seeing 169.254.x.x with an empty gateway proves DHCP failed.',
        'ipconfig /release and /renew require Administrator elevation.',
      ],
      {
        overview: 'Before testing remote servers, verify that your workstation actually received a valid IPv4 address, subnet mask, gateway, and DNS from DHCP.',
        sections: [
          {
            heading: 'Reading ipconfig & Spotting 169.254.x.x',
            paragraphs: [
              'If Windows fails to reach any DHCP server on boot, it assigns an APIPA address (169.254.0.1–169.254.255.254) with mask 255.255.0.0 and no Default Gateway.',
            ],
            bulletPoints: [
              'ipconfig — quick IP, mask, and gateway summary.',
              'ipconfig /all — full MAC, DHCP server, lease expiration, and DNS list.',
              'hostname & getmac — confirm computer name and hardware NIC addresses.',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #9–#16',
        walkthroughSteps: [
          'Open CMD Prompt Lab -> Module 2: IP Configuration.',
          'Toggle "Run as Administrator" on Scenarios #12 (release) and #13 (renew).',
          'Solve Diagnostic Scenario #15 to spot the APIPA 169.254.x.x fault.',
        ],
        commonMistakes: [
          'Running ipconfig /release or /renew in a non-elevated prompt.',
          'Forgetting the forward slash in /all, /release, or /renew.',
        ],
      },
      6, 'cmd-mod-2'
    ),

    makeLabLesson(
      'mod-7', 3, '7.3', 'DNS Lookup & Cache Troubleshooting',
      'Resolve domains with nslookup, inspect MX and NS records, test external resolvers like 8.8.8.8, and flush local DNS caches.',
      12, 'dns-lookup',
      [
        {
          title: 'How nslookup Queries Domain Records',
          body: 'nslookup example.com queries your default DNS server for A/AAAA IP records. Add 8.8.8.8 as a second argument to bypass a broken router DNS, pass an IP for reverse lookup, or set -type=mx / -type=ns for mail and authoritative servers.',
          visualType: 'dns-lookup',
          keyTerms: [
            { term: 'nslookup -type=mx', definition: 'Queries mail exchange servers responsible for email delivery.' },
            { term: 'nslookup -type=ns', definition: 'Lists authoritative name servers for a domain.' },
          ],
        },
        {
          title: 'Viewing & Flushing the Local DNS Cache',
          body: 'Windows caches past lookups for faster browsing. Use ipconfig /displaydns to inspect cached records and ipconfig /flushdns (as Administrator) whenever a site moved to a new IP or shows stale entries.',
          visualType: 'protocols-suite',
          keyTerms: [
            { term: 'ipconfig /displaydns', definition: 'Lists all domain entries and TTLs cached locally.' },
            { term: 'ipconfig /flushdns', definition: 'Clears stale DNS cache entries (requires Admin).' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open CMD Prompt Lab and solve Scenarios #17–#24 (Module 3: DNS & Name Resolution).', challengeId: 'cmd-mod-3' },
      [
        'If ping 8.8.8.8 passes but websites fail by name, isolate the fault with nslookup.',
        'Use ipconfig /flushdns (Admin) to purge stale cached DNS entries.',
        'Query nslookup <domain> 8.8.8.8 to verify whether your ISP resolver is down.',
      ],
      {
        overview: 'DNS translates human-friendly names into routable IP addresses. When users say "the internet is down" while chat or IP ping still works, DNS is usually the culprit.',
        sections: [
          {
            heading: 'Diagnostic Workflow When Names Fail',
            paragraphs: [
              'Always flush stale local entries first, then test nslookup against both your default gateway and public resolver 8.8.8.8.',
            ],
            bulletPoints: [
              'ipconfig /displaydns -> inspect cached TTLs.',
              'ipconfig /flushdns -> clear stale local records (Admin).',
              'nslookup example.com 8.8.8.8 -> test directly against Google DNS.',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #17–#24',
        walkthroughSteps: [
          'Complete #17–#23 in the CMD terminal (remember Admin on #18).',
          'Answer Scenario #24 choosing the proper DNS outage fix order.',
        ],
        commonMistakes: [
          'Running ipconfig /flushdns without Administrator mode.',
          'Typing MX/NS queries without -type=mx or -type=ns.',
        ],
      },
      6, 'cmd-mod-3'
    ),

    makeLabLesson(
      'mod-7', 4, '7.4', 'Paths & Routing Tables',
      'Trace hop-by-hop paths with tracert and pathping, inspect PC routing tables, and add or remove static IPv4 routes.',
      12, 'internet-path',
      [
        {
          title: 'Hop Tracing with tracert & pathping',
          body: 'tracert discovers every router along the path by incrementing TTL from 1 upward. Add -d to skip slow DNS reverse lookups or -h 15 to limit max hops. pathping runs longer to measure exact packet loss percentage per router hop.',
          visualType: 'internet-path',
          keyTerms: [
            { term: 'tracert -d', definition: 'Traces hops faster without resolving router IPs into hostnames.' },
            { term: 'pathping', definition: 'Combines traceroute with 100-packet loss statistics per hop.' },
          ],
        },
        {
          title: 'Routing Tables & Static Routes',
          body: 'Both route print and netstat -r show active interfaces and your 0.0.0.0 default route. Elevated Admin prompts can steer a subnet to another gateway using route add <net> mask <mask> <gw> and remove it with route delete <net>.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'route print / netstat -r', definition: 'Displays the Windows IPv4 and IPv6 routing table.' },
            { term: 'route add / delete', definition: 'Modifies static routes (requires Administrator).' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open CMD Prompt Lab and solve Scenarios #25–#32 (Module 4: Paths & Routing).', challengeId: 'cmd-mod-4' },
      [
        'tracert -d speeds up hop diagnosis by skipping reverse DNS lookups.',
        'pathping pinpoints exactly which upstream router drops packets.',
        'route add and route delete modify static paths and require Administrator elevation.',
      ],
      {
        overview: 'Routing diagnostics tell you not only whether a path breaks, but exactly which hop or static route misdirected your packets.',
        sections: [
          {
            heading: 'Reading route print & Managing Static Routes',
            paragraphs: [
              'The 0.0.0.0 network destination with mask 0.0.0.0 is your default gateway for internet traffic. More specific subnets like 10.10.0.0 mask 255.255.255.0 override the default route.',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #25–#32',
        walkthroughSteps: [
          'Run tracert, route print, netstat -r, and pathping (#25–#30).',
          'Enable Run as Administrator to add and delete the 10.10.0.0/24 static route (#31–#32).',
        ],
        commonMistakes: [
          'Forgetting the keyword mask between destination network and subnet mask in route add.',
          'Running route add or delete without Administrator mode.',
        ],
      },
      6, 'cmd-mod-4'
    ),

    makeLabLesson(
      'mod-7', 5, '7.5', 'Ports, Sockets & Process Mapping',
      'Inspect active connections and listening ports with netstat, map PIDs with tasklist | findstr, and test TCP ports in PowerShell.',
      12, 'mac-ports',
      [
        {
          title: 'netstat Flags (-a, -n, -o, -s) & Piping',
          body: 'netstat -an displays all listening and active ports numerically. Adding -o reveals the owning Process ID (PID). Piping netstat -ano | findstr :80 pinpoints what service holds port 80, and tasklist | findstr <PID> names the executable.',
          visualType: 'mac-ports',
          keyTerms: [
            { term: 'netstat -ano', definition: 'Lists all sockets (-a), numeric IPs/ports (-n), and owning PID (-o).' },
            { term: 'tasklist | findstr', definition: 'Matches a numeric Process ID to its running program name.' },
          ],
        },
        {
          title: 'TCP Port Testing with PowerShell',
          body: 'ICMP ping only tests Layer 3 reachability—firewalls often block ping while leaving HTTPS port 443 open (or vice versa). PowerShell Test-NetConnection <host> -Port 443 tests a real TCP handshake.',
          visualType: 'protocols-suite',
          keyTerms: [
            { term: 'Test-NetConnection -Port 443', definition: 'PowerShell cmdlet verifying whether a specific TCP port accepts connections.' },
            { term: 'findstr', definition: 'Windows built-in text filter used after a pipe (|).' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open CMD Prompt Lab and solve Scenarios #33–#40 (Module 5: Ports & Connections).', challengeId: 'cmd-mod-5' },
      [
        'netstat -ano | findstr :80 finds which PID holds port 80.',
        'tasklist | findstr <PID> turns the PID into its executable name.',
        'Scenario #40 switches to PowerShell for Test-NetConnection server -Port 443.',
      ],
      {
        overview: 'Application connectivity depends on open TCP/UDP ports. netstat and PowerShell Test-NetConnection bridge the gap between network reachability and service health.',
        sections: [
          {
            heading: 'Two-Step Port Conflict Diagnosis',
            paragraphs: [
              'When a web server fails to start because a port is busy, pair netstat -ano with tasklist to find the conflicting process.',
            ],
            bulletPoints: [
              'Step 1: netstat -ano | findstr :80 -> read the trailing PID.',
              'Step 2: tasklist | findstr <PID> -> see which program owns that PID.',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #33–#40',
        walkthroughSteps: [
          'Practice netstat -an, -n, -ano, piping into findstr, and tasklist (#33–#39).',
          'Use the built-in PowerShell prompt on Scenario #40: Test-NetConnection server -Port 443.',
        ],
        commonMistakes: [
          'Trying to run Linux grep instead of Windows findstr.',
          'Leaving out -Port 443 in Test-NetConnection.',
        ],
      },
      6, 'cmd-mod-5'
    ),

    makeLabLesson(
      'mod-7', 6, '7.6', 'ARP Cache, NetBIOS & Shared Drives',
      'Inspect IP-to-MAC mappings with arp -a, diagnose duplicate IP conflicts, inspect NetBIOS tables, and map SMB shares.',
      12, 'switch-mac-table',
      [
        {
          title: 'Layer 2 ARP Tables & Duplicate IP Detection',
          body: 'arp -a reveals the MAC address answering for each LAN IP. Comparing ipconfig /all (your own MAC) against arp -a proves whether two hosts accidentally share the same IP address.',
          visualType: 'switch-mac-table',
          keyTerms: [
            { term: 'arp -a', definition: 'Displays dynamic and static IPv4-to-MAC entries cached by Windows.' },
            { term: 'arp -s / arp -d', definition: 'Adds static ARP bindings or clears entries (requires Admin).' },
          ],
        },
        {
          title: 'nbtstat, net view & net use',
          body: 'nbtstat -n and nbtstat -A <ip> inspect local and remote NetBIOS names. net view lists shared hosts on the LAN, while net use Z: \\\\server\\share maps a shared folder to a Windows drive letter.',
          visualType: 'client-server-p2p',
          keyTerms: [
            { term: 'nbtstat -A <ip>', definition: 'Queries NetBIOS machine name and MAC of a remote host.' },
            { term: 'net use', definition: 'Connects a Windows drive letter to a UNC network share.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open CMD Prompt Lab and solve Scenarios #41–#48 (Module 6: ARP & LAN).', challengeId: 'cmd-mod-6' },
      [
        'arp -a translates local IPs into hardware MAC addresses.',
        'Combining ipconfig /all with arp -a spots duplicate IP conflicts quickly.',
        'arp -s and arp -d require Administrator elevation.',
      ],
      {
        overview: 'On a local LAN, Ethernet frames move by MAC address, not IP. ARP and NetBIOS tools let you verify exactly which physical NIC owns an address.',
        sections: [
          {
            heading: 'Isolating Duplicate IP Conflicts',
            paragraphs: [
              'If two PCs fight over 192.168.1.50, check ipconfig /all for your own MAC, then check arp -a on a neighbor PC to see which MAC responds.',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #41–#48',
        walkthroughSteps: [
          'Practice arp -a, nbtstat -n, net view, and static ARP entries (#41–#46).',
          'Order the duplicate-IP troubleshooting chain (#47) and map Z: with net use (#48).',
        ],
        commonMistakes: [
          'Using lowercase -a instead of uppercase -A for remote host nbtstat queries.',
          'Running arp -s or arp -d without Administrator privileges.',
        ],
      },
      6, 'cmd-mod-6'
    ),

    makeLabLesson(
      'mod-7', 7, '7.7', 'netsh & Windows Adapter Configuration',
      'Inspect interfaces and Wi-Fi profiles with netsh, script static IP/DNS settings, and repair broken TCP/IP or Winsock stacks.',
      12, 'wifi-bands',
      [
        {
          title: 'Inspecting Interfaces & Wi-Fi with netsh',
          body: 'netsh interface show interface lists Connected/Disconnected NICs. netsh wlan show profiles and netsh wlan show interfaces inspect saved SSIDs, radio PHY (802.11ax), channel, and signal percentage.',
          visualType: 'wifi-bands',
          keyTerms: [
            { term: 'netsh wlan show interfaces', definition: 'Displays connected SSID, signal strength %, radio standard, and channel.' },
            { term: 'netsh interface show interface', definition: 'Checks whether wired or wireless adapters are Enabled and Connected.' },
          ],
        },
        {
          title: 'Scripting Static IP, DNS & Stack Resets',
          body: 'With Administrator elevation, netsh interface ip set address/dns assigns static IPs or restores DHCP cleanly. When browsers fail despite healthy ping replies, netsh int ip reset and netsh winsock reset repair corrupted registry socket layers.',
          visualType: 'cli-tools',
          keyTerms: [
            { term: 'netsh int ip reset', definition: 'Rewrites corrupted TCP/IP stack configuration.' },
            { term: 'netsh winsock reset', definition: 'Resets Windows Socket API catalog after broken VPNs or proxy hooks.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open CMD Prompt Lab and solve Scenarios #49–#56 (Module 7: netsh & Configuration).', challengeId: 'cmd-mod-7' },
      [
        'netsh wlan show interfaces checks live Wi-Fi signal strength and radio standard.',
        'Setting IPs, DNS, and resetting TCP/IP or Winsock always require Administrator mode.',
        'netsh winsock reset fixes socket failures where ping works but browsers do not.',
      ],
      {
        overview: 'netsh gives technicians scriptable control over Ethernet IPs, DNS, Wi-Fi profiles, and low-level Windows network stack recovery.',
        sections: [
          {
            heading: 'When to Reset TCP/IP vs Winsock',
            paragraphs: [
              'If all IP traffic fails or IPv4 stays blank, reset the IP stack (netsh int ip reset). If ping works by IP yet apps and browsers cannot open web sockets, run netsh winsock reset.',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #49–#56',
        walkthroughSteps: [
          'Inspect interfaces & Wi-Fi (#49–#51).',
          'Enable Run as Administrator for #52–#56 (static IP, DHCP switch, DNS, IP reset, Winsock reset).',
        ],
        commonMistakes: [
          'Forgetting quotes around "Ethernet" or running netsh configuration changes without Admin elevation.',
        ],
      },
      6, 'cmd-mod-7'
    ),

    makeLabLesson(
      'mod-7', 8, '7.8', 'Firewall Rules, Remote Tools & Boss Chain',
      'Audit Defender Firewall profiles, inspect HTTP headers with curl, connect via OpenSSH, start netsh traces, and master the "No Internet" chain.',
      14, 'device-defense',
      [
        {
          title: 'Security Audits, curl Headers & OpenSSH',
          body: 'netsh advfirewall show allprofiles verifies firewall state; net user audits local accounts; curl -I inspects HTTPS headers; ssh user@192.168.1.10 opens encrypted remote administration right inside Windows CMD.',
          visualType: 'device-defense',
          keyTerms: [
            { term: 'netsh advfirewall', definition: 'Inspects and configures Windows Defender Firewall rules.' },
            { term: 'curl -I', definition: 'Sends an HTTP HEAD request to verify TLS and status codes.' },
          ],
        },
        {
          title: 'Built-In Packet Capture & Full Diagnostic Chain',
          body: 'In Admin prompts, netsh advfirewall firewall add rule blocks risky ports like Telnet (TCP 23), netsh wlan show profile key=clear reveals saved Wi-Fi keys, and netsh trace start capture=yes captures live traffic. Finish with Scenario #64 ordering the complete "No internet" diagnostic chain.',
          visualType: 'encryption-https',
          keyTerms: [
            { term: 'netsh trace start capture=yes', definition: 'Starts built-in packet capture without external tools.' },
            { term: 'Diagnostic Chain (#64)', definition: 'ipconfig -> ping gateway -> ping 8.8.8.8 -> nslookup.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Open CMD Prompt Lab and solve Scenarios #57–#64 (Module 8: Security & Remote Tools).', challengeId: 'cmd-mod-8' },
      [
        'curl -I and ssh run natively inside modern Windows 10/11 Command Prompt.',
        'Firewall rules, key=clear, and netsh trace capture require Administrator elevation.',
        'Follow ipconfig -> ping gateway -> ping 8.8.8.8 -> nslookup on every outage.',
      ],
      {
        overview: 'Modern Windows includes security auditing, curl, OpenSSH, and built-in packet tracing right in Command Prompt.',
        sections: [
          {
            heading: 'Mastering the Full Outage Isolation Method',
            paragraphs: [
              'Start inside the host (ipconfig), step to the local gateway (ping 192.168.1.1), test WAN routing (ping 8.8.8.8), and finally confirm domain resolution (nslookup).',
            ],
          },
        ],
        walkthroughTitle: 'Practice Scenarios #57–#64',
        walkthroughSteps: [
          'Check firewall profiles, net user, curl -I, and ssh (#57–#60).',
          'Run Admin security commands (#61–#63), then order the Boss Troubleshooting Chain (#64).',
        ],
        commonMistakes: [
          'Using lowercase dir=in incorrectly or missing quotes around rule names with spaces.',
        ],
      },
      6, 'cmd-mod-8'
    ),
  ],
};

export const MODULE_8: Module = {
  id: 'mod-8',
  order: 8,
  title: '2D Topology & Fault Finding Labs',
  subtitle: '5 interactive Packet-Tracer levels covering W1–W20 scenarios',
  description:
    'Hands-on 2D network design and repair labs from basic copper & console cabling up through multi-subnet routing, DMZ firewalls, fiber/serial WAN links, and hidden fault repair.',
  estimatedHours: '3.0 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLabLesson(
      'mod-8', 1, '8.1', 'Level 1: Cable Basics (W1–W4)',
      'Select Straight-Through, Crossover, and Rollover Console cables correctly across PCs, Switches, Modems, and Router Console ports.',
      12, 'cables-utp-fiber',
      [
        {
          title: 'Classic Ethernet & Console Cabling Rules',
          body: 'Use Straight-Through UTP when linking unlike Ethernet devices (PC -> Switch, Switch -> Router, Modem -> Router WAN). Use Crossover UTP between like Ethernet devices (PC <-> PC, Switch <-> Switch, Router <-> Router). Use Rollover Console from PC RS-232 to Router Console.',
          visualType: 'cables-utp-fiber',
          keyTerms: [
            { term: 'Straight-Through UTP', definition: 'Unlike Ethernet pairs (PC to Switch, Router to Switch, Modem to Router WAN).' },
            { term: 'Crossover UTP', definition: 'Like-to-like Ethernet pairs (PC to PC, Switch to Switch, Router to Router).' },
          ],
        },
        {
          title: 'Link Lights & Router Console Access',
          body: 'A green port light confirms physical Layer 1 carrier sync; red marks a mismatched cable type or fault. Rollover console cables carry RS-232 serial terminal frames for initial router setup.',
          visualType: 'rj45-t568b',
          keyTerms: [
            { term: 'Rollover Console', definition: 'Links workstation serial RS-232 port to Router Console for CLI configuration.' },
            { term: 'Red Link Light', definition: 'Indicates cable mismatch, shutdown interface, or physical fault.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Launch Level 1 Scenarios W1–W4 inside the 2D Simulation Canvas.', challengeId: 'w1' },
      [
        'Straight-Through links PC to Switch and Modem LAN to Router WAN.',
        'Crossover directly links two PCs without a switch in classic training mode.',
        'Rollover Console connects PC RS-232 to Router Console for out-of-band setup.',
      ],
      {
        overview: 'Level 1 builds core muscle memory for matching every port pair with the exact physical medium (W1–W4, 40 XP each).',
        sections: [
          {
            heading: 'When to Pick Each Cable',
            paragraphs: [
              'Even though modern Gigabit NICs include Auto-MDIX, IT fundamentals exams and classic Packet Tracer labs expect exact Straight-Through vs Crossover knowledge.',
            ],
          },
        ],
        walkthroughTitle: 'Complete W1–W4 in 2D Simulation',
        walkthroughSteps: [
          'Open Simulation -> choose W1, W2, W3, and W4 in the lab selector.',
          'Earn 40 XP per completed topology (total 160 XP for Level 1).',
        ],
        commonMistakes: [
          'Using Straight-Through instead of Crossover in W2 (PC-to-PC).',
          'Plugging Straight-Through UTP into the Router Console port in W3.',
        ],
      },
      6, 'w1'
    ),

    makeLabLesson(
      'mod-8', 2, '8.2', 'Level 2: Building a LAN (W5–W8)',
      'Build 4-host Star topologies, cascade switches with uplinks, wire network printers on port 9100, and secure wireless Access Points.',
      14, 'topologies-1',
      [
        {
          title: 'Star Topologies & Switch-to-Switch Uplinks',
          body: 'Each PC connects to an access switch port using Straight-Through UTP. When expanding capacity across two switches (W6), link SW0 Fa0/24 to SW1 Fa0/24 with a Crossover UTP uplink.',
          visualType: 'topologies-1',
          keyTerms: [
            { term: 'Star Topology', definition: 'All hosts connect radially to a central switch with zero shared collision domain.' },
            { term: 'Switch Uplink', definition: 'High-port connection (e.g. Fa0/24) cascading two LAN switches together.' },
          ],
        },
        {
          title: 'Adding Shared Printers & Wireless Access Points',
          body: 'Network printers connect like workstations via Straight-Through UTP on the same subnet (W7). Wireless APs bridge Wi-Fi laptops into the wired switch LAN when configured with WPA2 security (W8).',
          visualType: 'ap-mesh',
          keyTerms: [
            { term: 'TCP Port 9100', definition: 'Standard RAW network printing port used by office LAN printers.' },
            { term: 'SSID & WPA2', definition: 'Broadcast network name and AES encryption key securing wireless clients.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Launch Level 2 Scenarios W5–W8 inside the 2D Simulation Canvas.', challengeId: 'w5' },
      [
        'Every PC, printer, and AP plugs into a switch port via Straight-Through UTP.',
        'Joining two switches directly requires Crossover UTP between uplink ports in classic mode.',
        'Always configure WPA2 AES (8+ chars) when adding a wireless AP.',
      ],
      {
        overview: 'Level 2 scales from single links to full office LAN topologies with cascaded switches, network printers, and Wi-Fi access points (W5–W8, 60 XP each).',
        sections: [
          {
            heading: 'Designing Clean Access-Layer LANs',
            paragraphs: [
              'Reserve consecutive low switch ports (Fa0/1–Fa0/4) for endpoints and port Fa0/24 for switch/router uplinks.',
            ],
          },
        ],
        walkthroughTitle: 'Complete W5–W8 in 2D Simulation',
        walkthroughSteps: [
          'Open W5 through W8 inside the Simulation tab.',
          'Wire Star LAN (W5), Switch Uplink (W6), Printer LAN (W7), and AP WPA2 setup (W8).',
        ],
        commonMistakes: [
          'Using Straight-Through between SW0 and SW1 in W6.',
          'Leaving Wi-Fi open or using weak passwords under 8 chars in W8.',
        ],
      },
      6, 'w5'
    ),

    makeLabLesson(
      'mod-8', 3, '8.3', 'Level 3: Routers, Subnets & DMZ (W9–W12)',
      'Connect multiple LAN subnets through one router, add a shared Server Farm (.3.0/24), and isolate public servers inside a Firewall DMZ.',
      16, 'router-gateway',
      [
        {
          title: 'Routing Between Subnets (.1.0/24 & .2.0/24)',
          body: 'Switches isolate collision domains, while Routers separate broadcast domains and IP subnets. R1 Gi0/0 serves 192.168.1.1/24 (LAN A) and Gi0/1 serves 192.168.2.1/24 (LAN B). Hosts point their Default Gateway at their local router interface.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Default Gateway', definition: 'Router interface IP that forwards packets bound for external subnets.' },
            { term: 'Server Farm Subnet', definition: 'Dedicated router interface (.3.0/24) hosting shared application servers.' },
          ],
        },
        {
          title: 'DMZ Firewall Zones (Inside / DMZ / Outside)',
          body: 'A Demilitarized Zone (DMZ) hosts public servers like WEB0 (172.16.1.10) on its own firewall interface so internet traffic never enters the private Inside LAN directly.',
          visualType: 'firewall-bridge',
          keyTerms: [
            { term: 'DMZ Zone', definition: 'Segmented perimeter zone allowing public HTTP access while shielding internal workstations.' },
            { term: 'Inside Interface', definition: 'Trusted private LAN interface behind the firewall.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Launch Level 3 Scenarios W9–W12 inside the 2D Simulation Canvas.', challengeId: 'w9' },
      [
        'Every router Ethernet port anchors its own separate IP subnet.',
        'PCs on LAN A use 192.168.1.1 as gateway; PCs on LAN B use 192.168.2.1.',
        'Place public web servers in a Firewall DMZ zone so external attackers cannot reach Inside LAN hosts.',
      ],
      {
        overview: 'Level 3 transitions from flat Layer 2 switching to Layer 3 inter-VLAN/inter-subnet routing, server subnets, and 3-zone DMZ security (W9–W12, 80 XP each).',
        sections: [
          {
            heading: 'Why DMZs Protect Internal Campuses',
            paragraphs: [
              'If a public web server inside the main LAN were compromised, attackers could scan nearby workstations. Putting WEB0 in a dedicated DMZ blocks inbound connections from DMZ to Inside.',
            ],
          },
        ],
        walkthroughTitle: 'Complete W9–W12 in 2D Simulation',
        walkthroughSteps: [
          'Wire Dual-LAN Router R1 (W9–W10), add Server Switch SW2 (W11), and isolate WEB0 on FW0 DMZ (W12).',
        ],
        commonMistakes: [
          'Setting the same default gateway on both LAN A and LAN B.',
          'Plugging FW0 Outside to ISP0 with Straight-Through instead of Crossover in W12.',
        ],
      },
      6, 'w9'
    ),

    makeLabLesson(
      'mod-8', 4, '8.4', 'Level 4: WAN Links, Fiber & Guest VLANs (W13–W16)',
      'Connect edge routers to ISPs with NAT, link branch offices via Serial WAN cables, span campus buildings with Fiber, and separate Guest vs Staff VLANs.',
      16, 'wan-internet',
      [
        {
          title: 'ISP Uplinks, Serial WAN & Campus Fiber',
          body: 'WAN routers connect to ISP gateways using Crossover UTP (W13) or DCE/DTE Serial WAN cables (W14). Long 300 m+ building-to-building links between switch SFP ports require Fiber Optic cables (W15) instead of copper UTP.',
          visualType: 'wan-internet',
          keyTerms: [
            { term: 'Serial WAN Cable', definition: 'Links router Se0/0/0 DCE (clock rate 64000) to remote router Se0/0/0 DTE.' },
            { term: 'SFP Fiber Optic', definition: 'Connects building switches beyond the 100 m copper Ethernet limit.' },
          ],
        },
        {
          title: 'VLAN Segmentation for Guest vs Staff Wi-Fi',
          body: 'Trunks carry both VLAN 10 (Staff 192.168.10.0/24) and VLAN 20 (Guest 192.168.20.0/24) across SW0 to Router-on-a-Stick R1 so guests access the ISP without touching internal staff PCs.',
          visualType: 'special-networks',
          keyTerms: [
            { term: '802.1Q Trunk', definition: 'Single link carrying tagged traffic for multiple VLANs between switch, AP, and router.' },
            { term: 'Guest Isolation', definition: 'Blocks VLAN 20 wireless guests from accessing Staff VLAN 10 resources.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Launch Level 4 Scenarios W13–W16 inside the 2D Simulation Canvas.', challengeId: 'w13' },
      [
        'Copper Ethernet stops at 100 m; cross-building links use SFP Fiber Optic.',
        'Serial WAN links pair a DCE router (clock rate) with a DTE router.',
        'VLAN trunks keep Guest Wi-Fi separate from Staff LAN resources.',
      ],
      {
        overview: 'Level 4 covers real enterprise connectivity: ISP NAT edges, branch Serial WANs, fiber trunks, and multi-VLAN wireless isolation (W13–W16, 100 XP each).',
        sections: [
          {
            heading: 'Matching WAN Media to Distance & Role',
            paragraphs: [
              'Choose Fiber Optic for switch SFP ports between buildings, Serial WAN for router Se0/0/0 links, and Crossover for direct Ethernet router-to-ISP peers.',
            ],
          },
        ],
        walkthroughTitle: 'Complete W13–W16 in 2D Simulation',
        walkthroughSteps: [
          'Wire Edge NAT (W13), Serial Branch WAN (W14), Fiber Building Link (W15), and Staff/Guest VLANs (W16).',
        ],
        commonMistakes: [
          'Forgetting to switch the Cables tray to Serial WAN in W14 or Fiber Optic in W15.',
        ],
      },
      6, 'w13'
    ),

    makeLabLesson(
      'mod-8', 5, '8.5', 'Level 5: Fault Finding & Boss Repair (W17–W20)',
      'Diagnose red link lights, wrong cable media, unplugged ports, IP/gateway conflicts, and a multi-fault Boss topology using systematic Layer 1–3 checks.',
      16, 'error-routing',
      [
        {
          title: 'Visual Fault Signals & Layer-by-Layer Repair',
          body: 'Work bottom-up from Layer 1 to Layer 3: first inspect red/off link lights and remove mismatched wires (e.g. Console in a Switch port, Fiber in Copper, or Straight-Through between Switches). Next verify Subnet Masks, Default Gateways, and conflict-free DHCP pools.',
          visualType: 'error-routing',
          keyTerms: [
            { term: 'Layer 1 Fault', definition: 'Unplugged wire or mismatched cable media (red dashed fault line).' },
            { term: 'Boss Topology (W20)', definition: 'Combines 3 simultaneous cabling/interface faults across LAN A, LAN B, and ISP.' },
          ],
        },
      ],
      { kind: 'simulation', prompt: 'Launch Level 5 Fault Finding W17–W20 inside the 2D Simulation Canvas.', challengeId: 'w17' },
      [
        'Always remove red faulty wires before placing the replacement link.',
        'Keep DHCP Start IP above the gateway (.1) so workstations never get a duplicate gateway IP.',
        'Follow Layer 1 (cables/ports) -> Layer 2 (switches/VLANs) -> Layer 3 (IP/gateway/route).',
      ],
      {
        overview: 'Level 5 tests true field troubleshooting skill: broken topologies with hidden wrong cables, dead links, IP conflicts, and the 3-fault Boss topology (W17–W20, 120 XP each).',
        sections: [
          {
            heading: 'Systematic 3-Layer Repair Checklist',
            paragraphs: [
              'Click any red dashed wire on the canvas to remove it, select the right cable from the tray, and validate IP/DHCP pools before clicking Check.',
            ],
          },
        ],
        walkthroughTitle: 'Complete W17–W20 in 2D Simulation',
        walkthroughSteps: [
          'Repair the switch uplink cable in W17, restore dead PC ports in W18, fix R1 uplink & DHCP conflict in W19, and clear all 3 faults in W20.',
          'Clearing W17–W20 unlocks the Troubleshooter badge!',
        ],
        commonMistakes: [
          'Adding a new good cable without clicking to remove the red faulty cable first.',
          'Leaving DHCP Start IP at 192.168.1.1 (conflicts with the router gateway).',
        ],
      },
      6, 'w17'
    ),
  ],
};
