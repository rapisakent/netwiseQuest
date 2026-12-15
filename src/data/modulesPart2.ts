import type { Lesson, Module } from '../types';

function makeLesson(
  moduleId: string,
  order: number,
  code: string,
  title: string,
  goal: string,
  durationMin: number,
  visualType: Lesson['learnScreens'][0]['visualType'],
  screens: Lesson['learnScreens'],
  videoTitle: string,
  youtubeUrl: string,
  videoDuration: string,
  transcript: string,
  tryActivity: Lesson['tryActivity'],
  recapPoints: [string, string, string],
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
    videoTitle,
    youtubeUrl,
    videoDuration,
    transcript,
    tryActivity,
    recapPoints,
    quizCount,
    wiringChallengeId,
  };
}

export const MODULE_4: Module = {
  id: 'mod-4',
  order: 4,
  title: 'Internet Connectivity',
  subtitle: 'ISPs, Wi-Fi, IP config, DNS, NAT, tools & router lab',
  description: 'Trace how home and campus connections reach the internet, configure IP and Wi-Fi settings, and diagnose connectivity.',
  estimatedHours: '2.5 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLesson(
      'mod-4', 1, '4.1', 'How the Internet Works',
      'Trace the full path data takes from your device through ISPs and backbones to a website.',
      10, 'internet-path',
      [
        {
          title: 'From Your Screen to Your Local Router',
          body: 'When you type a website URL, your browser builds an HTTP request and sends it over Wi-Fi or Ethernet to your local router. The router checks that the destination IP is outside your room and forwards it to your ISP.',
          visualType: 'internet-path',
          keyTerms: [
            { term: 'Edge Router', definition: 'Your local gateway handing outbound traffic off to your ISP.' },
            { term: 'Last Mile', definition: 'The fiber, cable, or wireless link connecting your home to the nearest ISP hub.' },
          ],
        },
        {
          title: 'ISPs and Tier-1 Backbones',
          body: 'Your local ISP routes traffic through regional fiber networks and Internet Exchange Points (IXPs). Tier-1 backbone carriers link cities and continents via armored subsea fiber cables.',
          visualType: 'wan-internet',
          keyTerms: [
            { term: 'IXP', definition: 'Internet Exchange Point where different ISPs hand traffic directly to each other.' },
            { term: 'Backbone Router', definition: 'High-speed core router choosing fastest paths across regional fiber.' },
          ],
        },
        {
          title: 'Server Reply Back to You',
          body: 'The distant web server receives your packets, builds the page response, and sends packets back along internet routes to your public IP. Your router delivers the finished page right to your browser tab.',
          visualType: 'internet-path',
          keyTerms: [
            { term: 'Round Trip', definition: 'The complete journey of a request to a server and the reply back to you.' },
            { term: 'Peering', definition: 'Agreement between ISPs to exchange customer traffic smoothly.' },
          ],
        },
      ],
      'How the Internet Works Step by Step', 'https://www.youtube.com/watch?v=x3c1ih2NJEg', '2:50',
      'Every website visit travels from your device to your local router, across your ISP’s last-mile fiber, through peering exchange points and undersea backbones, and back again in milliseconds.',
      {
        kind: 'label',
        prompt: 'Follow the packet path from a DOrSU laptop to an educational website.',
        visualType: 'internet-path',
        items: [
          { id: 'iw1', label: '1. Local Router', detail: 'Receives request from your laptop and sends it to the ISP.' },
          { id: 'iw2', label: '2. ISP & IXP', detail: 'Regional fiber and exchange points route toward the destination ASN.' },
          { id: 'iw3', label: '3. Web Server', detail: 'Processes the request and sends HTML/video packets back.' },
        ],
      },
      [
        'Traffic leaves your local router over the ISP last-mile connection.',
        'ISPs, exchange points (IXPs), and subsea fiber backbones carry packets globally.',
        'Web servers reply back to your public IP and router within milliseconds.',
      ],
      10
    ),
    makeLesson(
      'mod-4', 2, '4.2', 'Connection Types',
      'Compare DSL, cable, fiber, satellite, mobile data, and fixed wireless broadband options.',
      11, 'connection-types',
      [
        {
          title: 'Wired Broadband: DSL, Cable & Fiber',
          body: 'DSL runs over old telephone copper lines and slows down far from the exchange. Cable broadband uses coaxial TV lines, while Fiber (FTTH) uses glass strands for symmetrical gigabit speeds and the lowest latency.',
          visualType: 'connection-types',
          keyTerms: [
            { term: 'Fiber (FTTH)', definition: 'Fiber to the Home—fastest, lowest-latency broadband using laser light.' },
            { term: 'DSL / Cable', definition: 'Legacy copper phone (DSL) or coaxial TV (Cable) internet connections.' },
          ],
        },
        {
          title: 'Wireless Broadband: Mobile & Fixed Wireless',
          body: 'Mobile data (4G LTE / 5G) uses cellular towers so phones stay online while traveling. Fixed wireless uses outdoor directional dish antennas aimed at a nearby tower—helpful in rural towns without fiber.',
          visualType: 'connection-types',
          keyTerms: [
            { term: '4G / 5G Mobile', definition: 'Cellular tower broadband designed for smartphones and portable hotspots.' },
            { term: 'Fixed Wireless', definition: 'Point-to-point outdoor antenna link delivering internet to a building without street fiber.' },
          ],
        },
        {
          title: 'Satellite Internet',
          body: 'Satellite broadband beams internet from space to an outdoor dish—reaching remote islands and mountain barangays where no fiber or cell tower exists. Low-earth orbit satellites cut latency sharply compared to high-altitude dishes.',
          visualType: 'connection-types',
          keyTerms: [
            { term: 'Satellite Internet', definition: 'Broadband via orbital satellites for remote areas lacking fiber or cellular towers.' },
            { term: 'Rain Fade', definition: 'Heavy tropical storms briefly weakening high-frequency satellite or wireless links.' },
          ],
        },
      ],
      'Comparing Internet Connection Types', 'https://www.youtube.com/watch?v=Mad4kQ5835Y', '2:45',
      'Fiber leads in speed and low latency, followed by coaxial cable and older copper DSL. Where cables cannot reach, mobile 4G/5G, fixed wireless antennas, and orbital satellite dishes keep rural communities connected.',
      {
        kind: 'match',
        prompt: 'Match each internet connection type to its best fit.',
        pairs: [
          { id: 'ct1', left: 'Fiber Optic (FTTH)', right: 'Fastest speed and lowest latency via glass light pulses' },
          { id: 'ct2', left: 'Satellite Dish', right: 'Reaches remote mountains/islands with zero fiber or cell towers' },
          { id: 'ct3', left: '4G / 5G Mobile Data', right: 'Portable cellular coverage while commuting' },
          { id: 'ct4', left: 'DSL', right: 'Uses existing copper telephone lines' },
        ],
      },
      [
        'Fiber optic delivers the fastest speeds and lowest latency of wired options.',
        'Mobile 4G/5G and fixed wireless use radio towers for mobile or rural access.',
        'Satellite reaches remote regions without ground fiber, though storms can affect signals.',
      ],
      10
    ),
    makeLesson(
      'mod-4', 3, '4.3', 'Wi-Fi',
      'Compare 2.4 GHz vs. 5 GHz bands, configure SSIDs and non-overlapping channels, and optimize placement.',
      11, 'wifi-bands',
      [
        {
          title: 'Wi-Fi Standards and 2.4 GHz vs. 5 GHz',
          body: 'Modern Wi-Fi standards (Wi-Fi 5 / 802.11ac and Wi-Fi 6 / 802.11ax) operate mainly on two radio bands. 2.4 GHz travels farther through concrete walls, while 5 GHz offers much faster speeds with far less crowding over shorter range.',
          visualType: 'wifi-bands',
          keyTerms: [
            { term: '2.4 GHz Band', definition: 'Longer range through walls, slower speeds, more crowded (Bluetooth/microwaves).' },
            { term: '5 GHz Band', definition: 'Much faster speeds and cleaner channels, but shorter range through concrete walls.' },
          ],
        },
        {
          title: 'SSID and Channels',
          body: 'An SSID is the human-readable Wi-Fi network name you select on your phone. On 2.4 GHz, only channels 1, 6, and 11 do not overlap—picking one of these three prevents neighbor interference.',
          visualType: 'wifi-bands',
          keyTerms: [
            { term: 'SSID', definition: 'Service Set Identifier—the public name broadcast by a Wi-Fi network.' },
            { term: 'Channels 1, 6, 11', definition: 'The three non-overlapping 2.4 GHz Wi-Fi channels that avoid co-channel interference.' },
          ],
        },
        {
          title: 'Signal Placement Tips',
          body: 'Place your router out in the open, elevated off the floor, and away from metal cabinets, fish tanks, or microwave ovens. Central placement covers every room evenly.',
          visualType: 'wlan-wifi',
          keyTerms: [
            { term: 'Dead Zone', definition: 'Area blocked by thick concrete or distance where Wi-Fi drops out.' },
            { term: 'dBm Signal', definition: 'Wi-Fi strength reading: -45 dBm is very strong; -80 dBm is weak.' },
          ],
        },
      ],
      'Wi-Fi Bands, Channels & Signal Tips', 'https://www.youtube.com/watch?v=u1_K2L8oKQc', '2:40',
      '2.4 GHz reaches farther through walls using non-overlapping channels 1, 6, and 11. 5 GHz delivers higher speed nearby with less crowding. Keep routers elevated and away from metal or concrete blocks.',
      {
        kind: 'match',
        prompt: 'Match each Wi-Fi setting to its best practice.',
        pairs: [
          { id: 'wf1', left: '2.4 GHz Band', right: 'Better wall penetration and wider coverage' },
          { id: 'wf2', left: '5 GHz Band', right: 'Faster throughput in the same room with less congestion' },
          { id: 'wf3', left: 'Channels 1, 6, or 11', right: 'Non-overlapping choices on 2.4 GHz' },
        ],
      },
      [
        'Use 2.4 GHz for range through walls and 5 GHz for high speed nearby.',
        'SSID names the Wi-Fi network; stick to channels 1, 6, or 11 on 2.4 GHz.',
        'Mount routers centrally and off the floor away from metal and microwaves.',
      ],
      10
    ),
    makeLesson(
      'mod-4', 4, '4.4', 'IP Configuration',
      'Configure and compare DHCP vs. Static IP, subnet masks, and default gateways.',
      12, 'ip-dhcp-subnet',
      [
        {
          title: 'DHCP vs. Static IP',
          body: 'Most phones and student laptops use DHCP so the router automatically assigns an IP address when they connect. Servers and printers use a Static IP typed manually so their address never shifts.',
          visualType: 'ip-dhcp-subnet',
          keyTerms: [
            { term: 'DHCP', definition: 'Dynamic Host Configuration Protocol—auto-assigns IP, mask, gateway, and DNS.' },
            { term: 'Static IP', definition: 'Manually fixed IP address ideal for servers, printers, and router interfaces.' },
          ],
        },
        {
          title: 'Subnet Mask',
          body: 'A subnet mask such as 255.255.255.0 (/24) splits an IP address into the network portion and the host portion. Matching subnet masks let devices know who is in the same local room.',
          visualType: 'ip-dhcp-subnet',
          keyTerms: [
            { term: 'Subnet Mask', definition: '32-bit mask (like 255.255.255.0) separating network ID from host ID.' },
            { term: 'APIPA (169.254.x.x)', definition: 'Self-assigned fallback IP showing DHCP failed to respond.' },
          ],
        },
        {
          title: 'Default Gateway',
          body: 'The Default Gateway is the router’s LAN IP address (often 192.168.1.1). If your PC has a valid IP and subnet mask but a missing or wrong gateway, you can ping local lab PCs but cannot reach the internet.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Default Gateway', definition: 'Router IP address that forwards packets out of the local subnet.' },
            { term: 'DHCP Lease', definition: 'Temporary time window during which a client may keep its assigned IP.' },
          ],
        },
      ],
      'DHCP, Static IP, Subnet Mask & Gateway', 'https://www.youtube.com/watch?v=Suy97oD5N0g', '2:50',
      'DHCP automatically hands devices an IP, subnet mask, default gateway, and DNS server. Static IPs keep servers fixed at one address. If DHCP fails, Windows falls back to 169.254.x.x without internet.',
      {
        kind: 'match',
        prompt: 'Match each IP configuration setting to its purpose.',
        pairs: [
          { id: 'ic1', left: 'DHCP', right: 'Automatically leases IP settings to laptops and phones' },
          { id: 'ic2', left: '255.255.255.0', right: 'Subnet mask identifying local network vs host bits' },
          { id: 'ic3', left: '192.168.1.1 (Default Gateway)', right: 'Router IP used to reach external websites' },
          { id: 'ic4', left: '169.254.x.x', right: 'Indicates the client could not reach a DHCP server' },
        ],
      },
      [
        'DHCP auto-assigns IP settings to clients; Static IPs keep servers at fixed addresses.',
        'The subnet mask divides the IP into network and host portions.',
        'The Default Gateway is your router’s LAN IP for reaching outside networks.',
      ],
      10
    ),
    makeLesson(
      'mod-4', 5, '4.5', 'DNS',
      'Explain how DNS resolves human domain names into IP addresses step by step.',
      10, 'dns-lookup',
      [
        {
          title: 'The Internet’s Phonebook',
          body: 'Humans remember names like dorsu.edu.ph easily, while routers only understand numeric IP addresses. The Domain Name System (DNS) translates domain names into exact IP addresses behind the scenes.',
          visualType: 'dns-lookup',
          keyTerms: [
            { term: 'DNS', definition: 'Domain Name System translating domain names into numeric IP addresses.' },
            { term: 'Domain Name', definition: 'Readable website name such as dorsu.edu.ph or example.com.' },
          ],
        },
        {
          title: 'How a DNS Lookup Works',
          body: 'First your browser checks its local DNS cache. If not found, it asks a DNS Resolver (like your ISP or 8.8.8.8 / 1.1.1.1), which queries Root, TLD (.ph / .edu), and Authoritative name servers to return the IP.',
          visualType: 'dns-lookup',
          keyTerms: [
            { term: 'DNS Resolver', definition: 'Server that tracks down the IP address for a domain on your behalf.' },
            { term: 'A Record', definition: 'DNS entry mapping a domain name to an IPv4 address.' },
          ],
        },
        {
          title: 'Spotting DNS Failures',
          body: 'If you can ping 8.8.8.8 by IP number, yet browsers show "DNS_PROBE_FINISHED" or cannot open websites by name, your internet line works—only your DNS server setting is broken.',
          visualType: 'cli-tools',
          keyTerms: [
            { term: 'DNS Cache', definition: 'Temporary memory storing recent domain-to-IP answers for faster loading.' },
            { term: 'Public DNS', definition: 'Fast public resolvers like 1.1.1.1 (Cloudflare) or 8.8.8.8 (Google).' },
          ],
        },
      ],
      'How DNS Works', 'https://www.youtube.com/watch?v=mpQZVYPuDGU', '2:40',
      'DNS converts domain names like dorsu.edu.ph into numeric IP addresses. If your browser fails on website names while ping 8.8.8.8 succeeds, changing or fixing your DNS resolver solves it immediately.',
      {
        kind: 'label',
        prompt: 'Trace the DNS lookup sequence when you type dorsu.edu.ph.',
        visualType: 'dns-lookup',
        items: [
          { id: 'dns1', label: '1. Browser Cache', detail: 'Checks if you visited dorsu.edu.ph recently.' },
          { id: 'dns2', label: '2. DNS Resolver (8.8.8.8)', detail: 'Queries Root and .ph TLD servers if not cached.' },
          { id: 'dns3', label: '3. Authoritative IP Reply', detail: 'Returns the exact IPv4/IPv6 address so your browser connects.' },
        ],
      },
      [
        'DNS translates human domain names into machine-routable IP addresses.',
        'Lookups flow from local cache to DNS resolver, Root/TLD, and Authoritative servers.',
        'If ping by IP works but domain names fail, the DNS setting is at fault.',
      ],
      10
    ),
    makeLesson(
      'mod-4', 6, '4.6', 'NAT and Port Forwarding',
      'Explain how NAT lets an entire LAN share one public IP and when port forwarding is used.',
      11, 'nat-port-forward',
      [
        {
          title: 'Why We Need NAT',
          body: 'Most homes and schools only receive one public IPv4 address from their ISP, yet dozens of phones and PCs go online simultaneously. Network Address Translation (NAT) lets all private LAN devices share that single public IP.',
          visualType: 'nat-port-forward',
          keyTerms: [
            { term: 'NAT', definition: 'Network Address Translation rewriting private LAN IPs into one public IP.' },
            { term: 'PAT (Port Overload)', definition: 'Tracking each device session using unique temporary source port numbers.' },
          ],
        },
        {
          title: 'How NAT Tracks Replies',
          body: 'When PC-1 (192.168.1.10) opens a web page, the router swaps the source IP to its public ISP IP and notes the session port in a NAT table. When the website replies, the router matches that port back to PC-1.',
          visualType: 'nat-port-forward',
          keyTerms: [
            { term: 'NAT Table', definition: 'Router memory mapping internal private IP:port pairs to public port sessions.' },
            { term: 'Inbound Block', definition: 'NAT drops unsolicited external traffic by default, adding basic protection.' },
          ],
        },
        {
          title: 'Port Forwarding Basics',
          body: 'If you host a local game server or CCTV camera inside your LAN, outsiders cannot reach its private IP directly. Port forwarding tells the router to forward incoming traffic on a chosen port (like 25565) straight to that specific internal host.',
          visualType: 'nat-port-forward',
          keyTerms: [
            { term: 'Port Forwarding', definition: 'Router rule directing incoming WAN traffic on a specific port to one internal LAN IP.' },
            { term: 'Security Caution', definition: 'Only forward ports you truly need and keep the target service patched.' },
          ],
        },
      ],
      'NAT & Port Forwarding Explained', 'https://www.youtube.com/watch?v=FTUV0t6JaDA', '2:45',
      'NAT lets every device on your private 192.168.1.x LAN share one ISP public IP address by tracking session ports. Port forwarding opens one specific port so outsiders can reach an internal server.',
      {
        kind: 'match',
        prompt: 'Match each NAT concept to its function.',
        pairs: [
          { id: 'nat1', left: 'NAT', right: 'Lets 30 private LAN devices share 1 public ISP IP' },
          { id: 'nat2', left: 'NAT Table', right: 'Maps outgoing internal ports so replies return to the right PC' },
          { id: 'nat3', left: 'Port Forwarding', right: 'Routes incoming WAN requests on a specific port to an internal server' },
        ],
      },
      [
        'NAT translates private LAN IPs into one shared public ISP IP.',
        'Routers track unique port numbers in a NAT table to return replies to the right host.',
        'Port forwarding maps a specific external port to one internal server IP.',
      ],
      10
    ),
    makeLesson(
      'mod-4', 7, '4.7', 'Troubleshooting Tools',
      'Use ping, ipconfig, tracert, and nslookup to isolate network and DNS faults.',
      12, 'cli-tools',
      [
        {
          title: 'Checking Local Config with ipconfig',
          body: 'Always start troubleshooting on your own computer. Running ipconfig (or ipconfig /all) displays your IPv4 address, subnet mask, default gateway, and DNS servers. Seeing 169.254.x.x means DHCP failed.',
          visualType: 'cli-tools',
          keyTerms: [
            { term: 'ipconfig', definition: 'Windows CLI tool showing local IPv4, subnet mask, gateway, and DNS settings.' },
            { term: 'ipconfig /renew', definition: 'Requests a fresh IP lease from the DHCP server.' },
          ],
        },
        {
          title: 'Testing Reachability with ping',
          body: 'ping sends small ICMP echo packets to test whether a host is reachable and measures latency in ms. Ping your loopback (127.0.0.1), then your gateway (192.168.1.1), then an external IP (8.8.8.8) to pinpoint where traffic stops.',
          visualType: 'cli-tools',
          keyTerms: [
            { term: 'ping', definition: 'Tests round-trip reachability and packet loss using ICMP echo messages.' },
            { term: '127.0.0.1', definition: 'Local loopback address testing your own computer’s TCP/IP software stack.' },
          ],
        },
        {
          title: 'Path & Name Checks: tracert & nslookup',
          body: 'tracert (traceroute) lists every router hop between you and a destination so you see where packets slow down or drop. nslookup queries your DNS server directly to confirm domain-to-IP resolution.',
          visualType: 'cli-tools',
          keyTerms: [
            { term: 'tracert', definition: 'Displays every router hop along the path to a destination server.' },
            { term: 'nslookup', definition: 'Queries DNS servers directly to verify domain name resolution.' },
          ],
        },
      ],
      'ping, ipconfig, tracert & nslookup', 'https://www.youtube.com/watch?v=vJV-GBZ6PeM', '2:55',
      'Troubleshoot in order: run ipconfig to check your IP and gateway, ping 127.0.0.1 and your router, run tracert to find broken hops along the internet path, and use nslookup to test DNS.',
      {
        kind: 'match',
        prompt: 'Match each troubleshooting command to the problem it diagnoses.',
        pairs: [
          { id: 'tl1', left: 'ipconfig', right: 'View local IP address, subnet mask, and default gateway' },
          { id: 'tl2', left: 'ping 192.168.1.1', right: 'Test reachability and latency to the gateway router' },
          { id: 'tl3', left: 'tracert', right: 'Reveal which router hop along the path is dropping packets' },
          { id: 'tl4', left: 'nslookup', right: 'Test whether DNS is converting domain names to IPs' },
        ],
      },
      [
        'ipconfig reveals your local IP, subnet mask, gateway, and DHCP status.',
        'ping tests reachability and latency step by step from loopback to gateway to internet.',
        'tracert maps router hops while nslookup verifies DNS resolution.',
      ],
      10,
      'cmd-mod-1'
    ),
    makeLesson(
      'mod-4', 8, '4.8', 'Router Setup Lab',
      'Wire a home/campus router and configure its SSID, WPA2/WPA3 password, and DHCP pool.',
      15, 'wifi-bands',
      [
        {
          title: 'Router Admin Checklist',
          body: 'Before opening Wi-Fi to students or family, configure three essentials: change the default admin credentials, set a clear SSID name with strong WPA2/WPA3 encryption, and verify the DHCP pool range.',
          visualType: 'wifi-bands',
          keyTerms: [
            { term: 'WPA2 / WPA3 PSK', definition: 'Strong pre-shared key encryption protecting wireless traffic (min 8+ chars).' },
            { term: 'DHCP Pool', definition: 'Range of local IPs (such as 192.168.1.100–200) handed automatically to guests.' },
          ],
        },
        {
          title: 'Avoiding Pool Conflicts',
          body: 'Keep the router’s own IP (192.168.1.1) and any static server/printer IPs outside the automatic DHCP pool so two devices never receive duplicate addresses.',
          visualType: 'ip-dhcp-subnet',
          keyTerms: [
            { term: 'IP Conflict', definition: 'Error caused when two devices try to use the exact same IPv4 address.' },
            { term: 'Default Admin Login', definition: 'Factory password that must always be changed during initial setup.' },
          ],
        },
        {
          title: 'Launch the Router Setup Simulation',
          body: 'Watch the brief walkthrough, then enter the 4.8 Router Setup Lab on the Try screen to wire the router and configure its SSID, Wi-Fi password, and DHCP settings.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Router Portal', definition: 'Browser admin page (commonly http://192.168.1.1) used to configure LAN/Wi-Fi.' },
            { term: 'Apply & Save', definition: 'Saving wireless and DHCP settings so clients receive valid leases.' },
          ],
        },
      ],
      'Configuring Router SSID, Password & DHCP', 'https://www.youtube.com/watch?v=Suy97oD5N0g', '2:35',
      'Log into the router’s LAN gateway IP, set a clean SSID, enable WPA2/WPA3 with a strong passphrase, and turn on a DHCP range that avoids static server IPs.',
      {
        kind: 'simulation',
        prompt: 'Open the 4.8 Router Setup Lab in Simulation to connect the Modem, Router, and Laptop and configure SSID, password, and DHCP.',
        challengeId: 'lab-4-8',
      },
      [
        'Always replace default router admin passwords during initial setup.',
        'Set a clear SSID with WPA2 or WPA3 encryption and a strong passphrase.',
        'Configure a DHCP pool range that leaves room for the gateway and static devices.',
      ],
      10,
      'lab-4-8'
    ),
  ],
};

export const MODULE_5: Module = {
  id: 'mod-5',
  order: 5,
  title: 'Data Communication',
  subtitle: 'Signals, switching, OSI & TCP/IP models, TCP vs UDP',
  description: 'Master how messages travel across media, how layered OSI and TCP/IP models encapsulate data, and how errors and routes are handled.',
  estimatedHours: '3.5 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLesson(
      'mod-5', 1, '5.1', 'Communication Model',
      'Identify the five elements of data communication and compare simplex, half-duplex, and full-duplex.',
      10, 'comm-duplex',
      [
        {
          title: 'Five Elements of Communication',
          body: 'Every data exchange involves five components: a Sender, a Receiver, a Message (the data), a Transmission Medium (cable or airwaves), and a Protocol (agreed rules).',
          visualType: 'comm-duplex',
          keyTerms: [
            { term: 'Sender & Receiver', definition: 'The source device creating the message and the target device accepting it.' },
            { term: 'Transmission Medium', definition: 'The physical cable or wireless channel carrying the signal.' },
          ],
        },
        {
          title: 'Simplex vs. Half-Duplex',
          body: 'Simplex sends data in one direction only, like a radio broadcast or TV monitor. Half-duplex allows two-way traffic, but only one side talks at a time—just like walkie-talkies.',
          visualType: 'comm-duplex',
          keyTerms: [
            { term: 'Simplex', definition: 'One-way communication only (example: keyboard to PC or FM broadcast).' },
            { term: 'Half-Duplex', definition: 'Two-way communication taking turns one direction at a time (walkie-talkie).' },
          ],
        },
        {
          title: 'Full-Duplex Communication',
          body: 'Full-duplex lets both ends send and receive simultaneously without waiting. Modern switched Ethernet and telephone calls operate in full-duplex for maximum responsiveness.',
          visualType: 'comm-duplex',
          keyTerms: [
            { term: 'Full-Duplex', definition: 'Simultaneous two-way communication (modern switched Ethernet, phone calls).' },
            { term: 'Turn-Taking', definition: 'Waiting for the channel to clear in half-duplex links.' },
          ],
        },
      ],
      'Data Communication & Duplex Modes', 'https://www.youtube.com/watch?v=3QhU9jd03a0', '2:30',
      'Every communication needs a sender, receiver, message, medium, and protocol. Simplex flows one way, half-duplex alternates turns like walkie-talkies, and full-duplex sends both ways at once.',
      {
        kind: 'match',
        prompt: 'Match each real-world example to its duplex mode.',
        pairs: [
          { id: 'dp1', left: 'Broadcast FM Radio / Keyboard', right: 'Simplex (One-way)' },
          { id: 'dp2', left: 'Walkie-Talkie ("Over!")', right: 'Half-Duplex (Alternating)' },
          { id: 'dp3', left: 'Switched Gigabit Ethernet / Phone Call', right: 'Full-Duplex (Simultaneous)' },
        ],
      },
      [
        'Communication requires five parts: sender, receiver, message, medium, and protocol.',
        'Simplex is one-way; half-duplex takes turns two ways.',
        'Full-duplex allows simultaneous sending and receiving with no collisions.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 2, '5.2', 'Transmission Media',
      'Compare guided (wired) and unguided (wireless) transmission media and signal types.',
      10, 'transmission-media',
      [
        {
          title: 'Guided Media (Cables)',
          body: 'Guided media confine signals inside a physical path: electrical voltage in twisted-pair or coaxial copper, and light pulses inside optical fiber. Guided links offer steady speed and resist outside eavesdropping.',
          visualType: 'transmission-media',
          keyTerms: [
            { term: 'Guided Media', definition: 'Physical cables (UTP, Coax, Fiber) steering signals along a fixed track.' },
            { term: 'Optical Pulse', definition: 'On/off flashes of laser or LED light inside fiber strands.' },
          ],
        },
        {
          title: 'Unguided Media (Wireless)',
          body: 'Unguided media radiate electromagnetic waves through open air without wires—including Wi-Fi radio, cellular 5G, microwave dishes, and infrared remote controls.',
          visualType: 'transmission-media',
          keyTerms: [
            { term: 'Unguided Media', definition: 'Wireless waves traveling through air or vacuum without physical cables.' },
            { term: 'Line of Sight', definition: 'Clear unobstructed path required by high-frequency microwave and infrared beams.' },
          ],
        },
        {
          title: 'Signal Distortion Over Distance',
          body: 'Every medium weakens signals with distance (attenuation) and faces noise. Copper suffers electromagnetic interference, wireless hits walls and rain, while glass fiber resists electrical noise best.',
          visualType: 'cables-utp-fiber',
          keyTerms: [
            { term: 'Noise / EMI', definition: 'Unwanted electrical interference from motors or power lines corrupting copper.' },
            { term: 'Attenuation', definition: 'Loss of signal strength as distance increases.' },
          ],
        },
      ],
      'Guided vs Unguided Transmission Media', 'https://www.youtube.com/watch?v=_NX99ad2FBo', '2:30',
      'Guided media like UTP, coax, and fiber keep signals inside cables. Unguided media send radio, microwave, or infrared waves through the air for mobility.',
      {
        kind: 'match',
        prompt: 'Classify each medium as Guided or Unguided.',
        pairs: [
          { id: 'tm1', left: 'Cat6 Twisted Pair & Fiber Optic', right: 'Guided Media' },
          { id: 'tm2', left: 'Wi-Fi Radio & Microwave Links', right: 'Unguided Media' },
          { id: 'tm3', left: 'Immune to electrical noise from power lines', right: 'Fiber Optic (Guided)' },
        ],
      },
      [
        'Guided media steer signals inside copper or glass fiber cables.',
        'Unguided media transmit radio, microwave, or infrared waves through open air.',
        'All media face attenuation, while fiber resists electrical noise best.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 3, '5.3', 'Performance',
      'Define bandwidth, throughput, latency, jitter, and packet loss and see how each affects apps.',
      10, 'perf-jitter',
      [
        {
          title: 'Capacity vs. Speed: Bandwidth & Throughput',
          body: 'Bandwidth is the theoretical ceiling of a link (e.g., 100 Mbps), while throughput is the real payload speed you actually receive after protocol headers and shared traffic.',
          visualType: 'perf-jitter',
          keyTerms: [
            { term: 'Bandwidth', definition: 'Maximum bit-rate capacity of a network path.' },
            { term: 'Throughput', definition: 'Actual measured amount of usable data delivered per second.' },
          ],
        },
        {
          title: 'Latency and Jitter',
          body: 'Latency is total travel delay in milliseconds. Jitter is the uneven variation in delay between consecutive packets—high jitter causes choppy robotic audio on Zoom or Discord even when bandwidth is high.',
          visualType: 'perf-jitter',
          keyTerms: [
            { term: 'Latency', definition: 'Time taken for a packet to travel from sender to receiver (ms).' },
            { term: 'Jitter', definition: 'Inconsistent arrival timing between packets causing stuttering voice/video.' },
          ],
        },
        {
          title: 'Packet Loss',
          body: 'Packet loss occurs when overloaded routers or noisy Wi-Fi drop packets before they arrive. Even 2–3% packet loss causes frozen video frames and dropped characters in calls.',
          visualType: 'perf-jitter',
          keyTerms: [
            { term: 'Packet Loss', definition: 'Percentage of sent packets that fail to reach the destination.' },
            { term: 'QoS', definition: 'Quality of Service rules prioritizing voice/video packets over bulk downloads.' },
          ],
        },
      ],
      'Bandwidth, Latency, Jitter & Packet Loss', 'https://www.youtube.com/watch?v=r5s0u-7Q-E4', '2:35',
      'High bandwidth does not guarantee smooth calls on its own. Low latency keeps delay short, low jitter keeps packet timing steady so voices do not stutter, and zero packet loss prevents freezes.',
      {
        kind: 'match',
        prompt: 'Match each symptom to the performance metric causing it.',
        pairs: [
          { id: 'pf1', left: 'Voice sounds robotic because packet arrival times jump up and down', right: 'High Jitter' },
          { id: 'pf2', left: 'Packets dropped due to noisy Wi-Fi or overloaded router', right: 'Packet Loss' },
          { id: 'pf3', left: 'Noticeable 300 ms pause before someone hears you speak', right: 'High Latency' },
        ],
      },
      [
        'Bandwidth is link ceiling; throughput is actual measured delivery rate.',
        'Latency is travel delay; jitter is variation in arrival delay between packets.',
        'Packet loss drops frames and disrupts real-time calls and downloads.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 4, '5.4', 'Switching',
      'Compare circuit switching and packet switching and explain why the Internet uses packet switching.',
      10, 'circuit-packet',
      [
        {
          title: 'Circuit Switching',
          body: 'Old landline telephone networks used circuit switching: before speaking, switches reserved a dedicated physical path exclusively for your two phones. Even during silence, nobody else could share that reserved line.',
          visualType: 'circuit-packet',
          keyTerms: [
            { term: 'Circuit Switching', definition: 'Reserves one dedicated end-to-end physical path for the whole call.' },
            { term: 'Idle Waste', definition: 'Reserved capacity sitting unused whenever neither person is speaking.' },
          ],
        },
        {
          title: 'Packet Switching',
          body: 'Modern data networks use packet switching. Messages are sliced into small packets with destination addresses; routers interleave packets from thousands of users across shared lines and can reroute around failed cables.',
          visualType: 'circuit-packet',
          keyTerms: [
            { term: 'Packet Switching', definition: 'Chopping data into addressed packets that share links dynamically.' },
            { term: 'Dynamic Rerouting', definition: 'Packets automatically taking alternate paths if one router goes down.' },
          ],
        },
        {
          title: 'Why the Internet Runs on Packets',
          body: 'Packet switching packs links efficiently without wasting idle bandwidth and survives damaged routes gracefully—making it ideal for web traffic, email, and streaming.',
          visualType: 'circuit-packet',
          keyTerms: [
            { term: 'Multiplexing', definition: 'Sharing one physical wire smoothly among many independent packet streams.' },
            { term: 'Fault Tolerance', definition: 'Keeping traffic moving around broken links using alternate routes.' },
          ],
        },
      ],
      'Circuit Switching vs Packet Switching', 'https://www.youtube.com/watch?v=3QhU9jd03a0', '2:30',
      'Circuit switching locks one dedicated line for a whole call, wasting space during pauses. Packet switching slices data into addressed packets that share lines fairly and route around failures.',
      {
        kind: 'match',
        prompt: 'Match each trait to Circuit Switching or Packet Switching.',
        pairs: [
          { id: 'cs1', left: 'Reserves a dedicated physical path for one call only', right: 'Circuit Switching' },
          { id: 'cs2', left: 'Breaks data into chunks that share links and reroute around outages', right: 'Packet Switching' },
          { id: 'cs3', left: 'Powers the global Internet and campus LANs', right: 'Packet Switching' },
        ],
      },
      [
        'Circuit switching dedicates a fixed path for the entire session.',
        'Packet switching splits data into small addressed packets sharing links efficiently.',
        'Packet switching powers the Internet because it scales and reroutes around failures.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 5, '5.5', 'OSI Model I',
      'Explain the top four layers of the OSI model (Layers 7 to 4: Application, Presentation, Session, Transport).',
      11, 'osi-upper',
      [
        {
          title: 'Why Layer Models Exist',
          body: 'Networking is complex, so engineers split it into 7 logical layers in the OSI reference model. Each layer has one focused job and serves the layer directly above it.',
          visualType: 'osi-upper',
          keyTerms: [
            { term: 'OSI Model', definition: '7-layer conceptual framework organizing network communication functions.' },
            { term: 'Upper Layers (7–5)', definition: 'Software-facing layers handling user apps, formatting, and sessions.' },
          ],
        },
        {
          title: 'Layers 7, 6, and 5',
          body: 'Layer 7 (Application) provides network interfaces for apps via HTTP, DNS, or SMTP. Layer 6 (Presentation) handles encryption (TLS) and formats like JPEG/UTF-8. Layer 5 (Session) opens, maintains, and closes conversations.',
          visualType: 'osi-upper',
          keyTerms: [
            { term: 'L7 Application', definition: 'Protocols directly supporting user software (HTTP, DNS, FTP, SMTP).' },
            { term: 'L6 Presentation', definition: 'Data translation, compression, and TLS encryption/decryption.' },
            { term: 'L5 Session', definition: 'Establishes, synchronizes, and tears down communication sessions.' },
          ],
        },
        {
          title: 'Layer 4: Transport',
          body: 'Layer 4 (Transport) slices messages into segments and delivers them reliably (TCP) or rapidly (UDP) to the right port number on the destination host.',
          visualType: 'osi-upper',
          keyTerms: [
            { term: 'L4 Transport', definition: 'Handles end-to-end delivery, ports, TCP reliability, and UDP speed.' },
            { term: 'Segment', definition: 'Data unit created at Layer 4 containing TCP or UDP port headers.' },
          ],
        },
      ],
      'OSI Model Upper Layers (7 to 4)', 'https://www.youtube.com/watch?v=vv4y_uOneC0', '2:50',
      'Layers 7 to 4 sit close to your software: Application provides HTTP and DNS, Presentation encrypts and formats data, Session tracks open connections, and Transport splits data into TCP/UDP segments.',
      {
        kind: 'match',
        prompt: 'Match OSI Layers 7 to 4 to their primary job.',
        pairs: [
          { id: 'ou1', left: 'Layer 7 · Application', right: 'User-facing protocols like HTTP, DNS, and FTP' },
          { id: 'ou2', left: 'Layer 6 · Presentation', right: 'Data formatting, compression, and TLS encryption' },
          { id: 'ou3', left: 'Layer 5 · Session', right: 'Starts, maintains, and ends active dialogs' },
          { id: 'ou4', left: 'Layer 4 · Transport', right: 'Port addressing and TCP/UDP segmentation' },
        ],
      },
      [
        'Application (L7) serves apps; Presentation (L6) formats and encrypts data.',
        'Session (L5) opens, manages, and closes communication sessions.',
        'Transport (L4) handles ports and end-to-end reliability via TCP or UDP.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 6, '5.6', 'OSI Model II',
      'Explain the bottom three layers of the OSI model (Layers 3 to 1: Network, Data Link, Physical).',
      11, 'osi-lower',
      [
        {
          title: 'Layer 3: Network',
          body: 'Layer 3 (Network) handles logical IP addresses (like 192.168.1.10) and routing across multiple networks. Routers work at Layer 3 to forward packets toward distant destinations.',
          visualType: 'osi-lower',
          keyTerms: [
            { term: 'L3 Network', definition: 'Logical IP addressing and packet routing across different networks.' },
            { term: 'Packet', definition: 'Data unit at Layer 3 carrying source and destination IP addresses.' },
          ],
        },
        {
          title: 'Layer 2: Data Link',
          body: 'Layer 2 (Data Link) wraps packets into frames with source and destination MAC addresses and checks for bit errors. Ethernet switches and Wi-Fi access points operate here within a local LAN.',
          visualType: 'osi-lower',
          keyTerms: [
            { term: 'L2 Data Link', definition: 'Local LAN frame delivery using physical MAC addresses and error checks.' },
            { term: 'Frame', definition: 'Layer 2 data unit carrying MAC headers and a trailer checksum (FCS).' },
          ],
        },
        {
          title: 'Layer 1: Physical',
          body: 'Layer 1 (Physical) turns frames into raw electrical voltages on copper wires, light pulses in fiber, or radio waves in the air. Cables, connectors, repeaters, and hubs live at Layer 1.',
          visualType: 'osi-lower',
          keyTerms: [
            { term: 'L1 Physical', definition: 'Transmits raw bits (0s and 1s) over copper, fiber, or radio media.' },
            { term: 'Bit Stream', definition: 'Raw physical 1s and 0s crossing the wire or air.' },
          ],
        },
      ],
      'OSI Model Lower Layers (3 to 1)', 'https://www.youtube.com/watch?v=vv4y_uOneC0', '2:45',
      'Layers 3 to 1 move data across hardware: Network (L3) routes IP packets, Data Link (L2) switches MAC frames locally, and Physical (L1) sends raw bits as electricity, light, or radio.',
      {
        kind: 'match',
        prompt: 'Match OSI Layers 3 to 1 to their devices and data units.',
        pairs: [
          { id: 'ol1', left: 'Layer 3 · Network', right: 'Routers, IP addresses, and Packets' },
          { id: 'ol2', left: 'Layer 2 · Data Link', right: 'Switches, MAC addresses, and Frames' },
          { id: 'ol3', left: 'Layer 1 · Physical', right: 'Cables, RJ45 plugs, Hubs, and raw Bits' },
        ],
      },
      [
        'Network (L3) handles IP addresses and routing with routers.',
        'Data Link (L2) delivers frames locally using MAC addresses and switches.',
        'Physical (L1) transmits raw bits over cables, connectors, light, or radio.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 7, '5.7', 'TCP/IP Model',
      'Describe the four layers of the TCP/IP model and map them to the 7-layer OSI model.',
      10, 'tcpip-mapping',
      [
        {
          title: 'The Practical Four-Layer Model',
          body: 'While OSI has 7 teaching layers, the real Internet runs on the compact 4-layer TCP/IP model: Application, Transport, Internet, and Network Access (Link).',
          visualType: 'tcpip-mapping',
          keyTerms: [
            { term: 'TCP/IP Model', definition: 'Practical 4-layer protocol suite powering the modern Internet.' },
            { term: 'Protocol Stack', definition: 'Layered set of protocols working together from app down to wire.' },
          ],
        },
        {
          title: 'Mapping TCP/IP to OSI',
          body: 'TCP/IP Application combines OSI Layers 7, 6, and 5. TCP/IP Transport matches OSI Layer 4. TCP/IP Internet matches OSI Layer 3 (IP). TCP/IP Network Access combines OSI Layers 2 and 1.',
          visualType: 'tcpip-mapping',
          keyTerms: [
            { term: 'TCP/IP Application', definition: 'Combines OSI Application, Presentation, and Session (HTTP, DNS, TLS).' },
            { term: 'TCP/IP Internet', definition: 'Matches OSI Network layer (IPv4, IPv6, ICMP routing).' },
            { term: 'TCP/IP Network Access', definition: 'Combines OSI Data Link and Physical (Ethernet, Wi-Fi, MAC, cables).' },
          ],
        },
      ],
      'TCP/IP vs OSI Model Mapping', 'https://www.youtube.com/watch?v=OTwp3xtd4dg', '2:30',
      'TCP/IP condenses OSI’s 7 layers into 4 real-world layers: Application (L7–5), Transport (L4), Internet (L3), and Network Access (L2–1).',
      {
        kind: 'match',
        prompt: 'Map each TCP/IP layer to its matching OSI layers.',
        pairs: [
          { id: 'tm1', left: 'TCP/IP Application', right: 'OSI Layers 7, 6, and 5' },
          { id: 'tm2', left: 'TCP/IP Transport', right: 'OSI Layer 4 (Transport)' },
          { id: 'tm3', left: 'TCP/IP Internet', right: 'OSI Layer 3 (Network)' },
          { id: 'tm4', left: 'TCP/IP Network Access', right: 'OSI Layers 2 and 1' },
        ],
      },
      [
        'TCP/IP has four layers: Application, Transport, Internet, and Network Access.',
        'TCP/IP Application merges OSI Layers 7–5; Network Access merges OSI Layers 2–1.',
        'Transport maps to Layer 4 and Internet maps directly to Layer 3.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 8, '5.8', 'Encapsulation',
      'Trace how user data becomes segments, packets, frames, and bits during encapsulation.',
      11, 'encapsulation',
      [
        {
          title: 'Wrapping Data Like Nested Envelopes',
          body: 'When you send a message, each layer wraps a header around the data coming from above—a process called encapsulation. At the destination, each layer unwraps its matching header in reverse (decapsulation).',
          visualType: 'encapsulation',
          keyTerms: [
            { term: 'Encapsulation', definition: 'Adding a protocol header (and trailer at L2) as data moves down the stack.' },
            { term: 'Decapsulation', definition: 'Stripping headers off layer by layer at the receiving host.' },
          ],
        },
        {
          title: 'Protocol Data Units (PDUs)',
          body: 'Each layer names its wrapped unit differently: Layer 7 produces Data; Layer 4 adds port headers to make a Segment; Layer 3 adds IP addresses to make a Packet; Layer 2 adds MAC addresses and a trailer to make a Frame; Layer 1 sends Bits.',
          visualType: 'encapsulation',
          keyTerms: [
            { term: 'Segment (L4)', definition: 'Data + TCP/UDP port header.' },
            { term: 'Packet (L3)', definition: 'Segment + IP source and destination header.' },
            { term: 'Frame (L2)', definition: 'Packet + MAC header + error-check trailer.' },
          ],
        },
      ],
      'Data Encapsulation: Segments, Packets, Frames, Bits', 'https://www.youtube.com/watch?v=0s9f2M3N7Y8', '2:40',
      'As data moves down the stack, each layer wraps its own label: Data becomes a Segment at Transport, a Packet at Network, a Frame at Data Link, and raw Bits on the Physical wire.',
      {
        kind: 'match',
        prompt: 'Match each layer to its PDU (Protocol Data Unit) name.',
        pairs: [
          { id: 'en1', left: 'Layer 4 · Transport', right: 'Segment' },
          { id: 'en2', left: 'Layer 3 · Network', right: 'Packet' },
          { id: 'en3', left: 'Layer 2 · Data Link', right: 'Frame' },
          { id: 'en4', left: 'Layer 1 · Physical', right: 'Bits' },
        ],
      },
      [
        'Encapsulation wraps headers onto data step by step down the network stack.',
        'PDU order from top to bottom: Data -> Segment -> Packet -> Frame -> Bits.',
        'The receiving device performs decapsulation from bottom back up to the app.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 9, '5.9', 'TCP vs UDP',
      'Compare TCP reliability and 3-way handshake against UDP speed and real-world app uses.',
      11, 'tcp-udp',
      [
        {
          title: 'TCP: Reliable Delivery & 3-Way Handshake',
          body: 'TCP opens a connection with a 3-way handshake (SYN, SYN-ACK, ACK). It numbers every segment, checks acknowledgments, and resends lost data—making TCP essential for web pages, file downloads, and bank transfers.',
          visualType: 'tcp-udp',
          keyTerms: [
            { term: 'TCP', definition: 'Connection-oriented protocol guaranteeing ordered, error-free delivery.' },
            { term: '3-Way Handshake', definition: 'SYN -> SYN-ACK -> ACK sequence establishing a reliable TCP session.' },
          ],
        },
        {
          title: 'UDP: Fast & Lightweight',
          body: 'UDP skips handshakes and retransmission checks—it fires datagrams immediately with tiny headers. If one tiny audio frame drops during a live call or online game, re-sending an old frame late would only freeze the live stream.',
          visualType: 'tcp-udp',
          keyTerms: [
            { term: 'UDP', definition: 'Connectionless, low-overhead transport protocol prioritizing speed over retries.' },
            { term: 'Datagram', definition: 'Lightweight Transport unit sent by UDP without session setup.' },
          ],
        },
      ],
      'TCP vs UDP & 3-Way Handshake', 'https://www.youtube.com/watch?v=uwoD5YsGACg', '2:45',
      'TCP runs a SYN/SYN-ACK/ACK handshake and resends any missing segment—ideal for HTTPS, email, and file transfers. UDP sends fast datagrams without waiting for retries—ideal for live video, gaming, and DNS.',
      {
        kind: 'match',
        prompt: 'Choose TCP or UDP for each application.',
        pairs: [
          { id: 'tu1', left: 'Downloading a PDF exam or banking via HTTPS', right: 'TCP (Reliable, Ordered)' },
          { id: 'tu2', left: 'Live voice call or fast online multiplayer game', right: 'UDP (Low Latency)' },
          { id: 'tu3', left: 'Uses SYN -> SYN-ACK -> ACK setup', right: 'TCP Handshake' },
        ],
      },
      [
        'TCP uses a 3-way handshake (SYN, SYN-ACK, ACK) and retransmits lost segments.',
        'UDP sends fast datagrams with minimal overhead and no handshake.',
        'Use TCP for web/files/email; use UDP for live calls, streaming, gaming, and DNS queries.',
      ],
      8
    ),
    makeLesson(
      'mod-5', 10, '5.10', 'Errors and Routing',
      'Explain error detection checksums and trace how routers forward a packet hop by hop.',
      11, 'error-routing',
      [
        {
          title: 'Detecting Corrupted Bits',
          body: 'Electrical spikes can flip a 0 into a 1 inside a wire. Data Link frames end with a Frame Check Sequence (FCS/CRC) calculation—if the receiver’s math does not match the trailer, the corrupted frame is discarded.',
          visualType: 'error-routing',
          keyTerms: [
            { term: 'CRC / FCS', definition: 'Mathematical checksum appended to a frame to catch bit corruption in transit.' },
            { term: 'Retransmission', definition: 'Asking the sender (via TCP) to resend any packet lost or dropped.' },
          ],
        },
        {
          title: 'Hop-by-Hop Packet Routing',
          body: 'Inside a LAN, MAC addresses stay constant from PC to router. Across the internet, every router strips the old Data Link frame, reads the unchanging destination IP, looks up the next hop in its routing table, and wraps a fresh frame for the next wire.',
          visualType: 'error-routing',
          keyTerms: [
            { term: 'Next Hop', definition: 'The immediate neighboring router along the best path to the destination IP.' },
            { term: 'TTL (Time to Live)', definition: 'Hop counter decremented by each router so lost packets never loop forever.' },
          ],
        },
      ],
      'Error Detection & Hop-by-Hop Routing', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:40',
      'Checksums like CRC catch corrupted bits at Layer 2 so bad frames are dropped cleanly. Meanwhile, routers forward IP packets hop by hop—keeping destination IPs unchanged while rewriting MAC frames at every hop.',
      {
        kind: 'label',
        prompt: 'Inspect what changes and what stays fixed as a packet hops across routers.',
        visualType: 'error-routing',
        items: [
          { id: 'er1', label: 'IP Addresses', detail: 'Source and Destination IP stay fixed end-to-end (unless NAT translates at edge).' },
          { id: 'er2', label: 'MAC Addresses', detail: 'Rewritten at every router hop for the next physical cable link.' },
          { id: 'er3', label: 'FCS Checksum & TTL', detail: 'Checks frame integrity at each hop and prevents infinite routing loops.' },
        ],
      },
      [
        'Error detection (CRC/FCS) catches corrupted frames before bad data reaches apps.',
        'Destination IPs remain fixed end-to-end while MAC headers change at every hop.',
        'TTL prevents packets from looping endlessly if a route misbehaves.',
      ],
      8
    ),
  ],
};

export const MODULE_6: Module = {
  id: 'mod-6',
  order: 6,
  title: 'Digital Safety',
  subtitle: 'Privacy, passwords, phishing, safe Wi-Fi & Philippine cyber laws',
  description: 'Protect your personal accounts, devices, and campus data while practicing ethical netiquette and knowing Philippine cyber laws.',
  estimatedHours: '3.0 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLesson(
      'mod-6', 1, '6.1', 'Digital Footprint and Privacy',
      'Manage your active and passive digital footprint and tighten social media privacy settings.',
      9, 'digital-footprint',
      [
        {
          title: 'Active vs. Passive Digital Footprint',
          body: 'Every post, photo, and comment you share forms your active digital footprint. Even when you only browse, websites log your IP address, cookies, location, and search history as a passive footprint.',
          visualType: 'digital-footprint',
          keyTerms: [
            { term: 'Digital Footprint', definition: 'The permanent trail of posts, logs, and metadata you leave online.' },
            { term: 'Metadata', definition: 'Hidden details attached to files or photos, such as GPS coordinates and time.' },
          ],
        },
        {
          title: 'Protecting Personal Privacy',
          body: 'Never post your Student ID card, home address, class schedule, or live GPS location publicly. Audit app permissions and set social profiles to Friends Only so strangers and scammers cannot harvest your identity.',
          visualType: 'digital-footprint',
          keyTerms: [
            { term: 'Oversharing', definition: 'Publishing sensitive IDs, birthdates, or locations scammers use for impersonation.' },
            { term: 'Least Privilege Permissions', definition: 'Granting mobile apps only the camera, mic, or location access they truly need.' },
          ],
        },
      ],
      'Managing Your Digital Footprint & Privacy', 'https://www.youtube.com/watch?v=OBg2YYV3Bts', '2:25',
      'Everything you post or browse leaves a digital footprint. Keep sensitive IDs and live locations private, trim unused app permissions, and lock down social privacy settings.',
      {
        kind: 'match',
        prompt: 'Classify each item as Active Footprint, Passive Footprint, or Safe Habit.',
        pairs: [
          { id: 'df1', left: 'Uploading a public status and photo', right: 'Active Digital Footprint' },
          { id: 'df2', left: 'Websites logging IP address and tracking cookies', right: 'Passive Digital Footprint' },
          { id: 'df3', left: 'Hiding birth year, ID photo, and live GPS location', right: 'Safe Privacy Habit' },
        ],
      },
      [
        'Active footprints come from posts; passive footprints come from logs and trackers.',
        'Once uploaded online, photos and messages can be screenshotted permanently.',
        'Review social privacy settings and app permissions regularly.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 2, '6.2', 'Passwords and 2FA',
      'Create strong unique passphrases, use password managers, and enable Two-Factor Authentication.',
      10, 'passwords-2fa',
      [
        {
          title: 'Building Unbreakable Passphrases',
          body: 'Short passwords like "password123" or your birthday are cracked in seconds. Use long passphrases of 12+ characters mixing unrelated words, symbols, and numbers—and never reuse the same password across sites.',
          visualType: 'passwords-2fa',
          keyTerms: [
            { term: 'Passphrase', definition: 'A long memorable sequence (12+ chars) like "MatiBay!Sunrise#2026".' },
            { term: 'Credential Stuffing', definition: 'Hackers testing passwords leaked from one site on your email or bank.' },
          ],
        },
        {
          title: 'Password Managers & 2FA',
          body: 'A password manager stores unique random passwords for every site behind one strong master password. Always turn on Two-Factor Authentication (2FA) using an authenticator app or hardware key so a stolen password alone cannot log in.',
          visualType: 'passwords-2fa',
          keyTerms: [
            { term: 'Password Manager', definition: 'Encrypted vault creating and auto-filling unique passwords per website.' },
            { term: '2FA (Two-Factor Auth)', definition: 'Requiring a second proof (authenticator code or key) beyond your password.' },
          ],
        },
      ],
      'Strong Passwords & Two-Factor Authentication', 'https://www.youtube.com/watch?v=hW212v86b4w', '2:35',
      'Length beats complexity: use 12+ character unique passphrases managed inside a password vault, and protect email and banking accounts with authenticator-app 2FA.',
      {
        kind: 'match',
        prompt: 'Match each security habit to why it protects you.',
        pairs: [
          { id: 'pw1', left: 'Unique password per account', right: 'Stops one data breach from unlocking all your other logins' },
          { id: 'pw2', left: 'Authenticator App 2FA', right: 'Blocks logins even if a hacker guesses your password' },
          { id: 'pw3', left: '14-character Passphrase', right: 'Takes centuries for automated brute-force tools to guess' },
        ],
      },
      [
        'Use long unique passphrases (12+ characters) for every important account.',
        'Store unique logins safely in a reputable password manager.',
        'Enable 2FA (preferring authenticator apps over SMS) on email, portals, and e-wallets.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 3, '6.3', 'Malware',
      'Differentiate viruses, worms, ransomware, and spyware and recognize how infections spread.',
      10, 'malware-types',
      [
        {
          title: 'Viruses vs. Worms',
          body: 'A virus attaches itself to a file or program and waits for a user to open it before spreading. A worm self-replicates automatically across network links without needing anyone to click a file.',
          visualType: 'malware-types',
          keyTerms: [
            { term: 'Virus', definition: 'Malicious code attached to a file that spreads when opened or executed.' },
            { term: 'Worm', definition: 'Self-spreading malware exploiting network flaws without user clicks.' },
          ],
        },
        {
          title: 'Ransomware, Trojans & Spyware',
          body: 'Ransomware encrypts your thesis and files and demands payment for the unlock key. Trojans disguise themselves as free cracked games or PDF tools, while spyware silently steals keystrokes and passwords.',
          visualType: 'malware-types',
          keyTerms: [
            { term: 'Ransomware', definition: 'Malware that locks/encrypts all your files and demands ransom money.' },
            { term: 'Trojan / Spyware', definition: 'Fake useful software hiding secret spy tools or remote backdoors.' },
          ],
        },
      ],
      'Viruses, Worms, Ransomware & Spyware', 'https://www.youtube.com/watch?v=n8mbzU0X2nQ', '2:40',
      'Viruses ride inside files, worms jump across networks automatically, Trojans hide inside fake downloads, spyware steals passwords quietly, and ransomware locks your files until you restore from clean backups.',
      {
        kind: 'match',
        prompt: 'Match each malware type to its behavior.',
        pairs: [
          { id: 'mw1', left: 'Ransomware', right: 'Encrypts your files and demands payment to unlock them' },
          { id: 'mw2', left: 'Worm', right: 'Spreads across network computers automatically with no click' },
          { id: 'mw3', left: 'Trojan', right: 'Disguises itself as a free game or cracked software installer' },
          { id: 'mw4', left: 'Spyware', right: 'Secretly records keystrokes and steals saved logins' },
        ],
      },
      [
        'Viruses need host files and user action; worms spread automatically over networks.',
        'Trojans hide inside tempting downloads while spyware steals credentials silently.',
        'Ransomware encrypts files—offline backups are your strongest defense.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 4, '6.4', 'Phishing and Social Engineering',
      'Spot fake emails, SMS e-wallet scams, and social engineering traps before clicking.',
      11, 'phishing-spot',
      [
        {
          title: 'How Social Engineering Works',
          body: 'Instead of hacking computers, attackers hack human emotions—using fake urgency, fear ("account locked!"), or greed ("you won ₱50,000!") to rush you into clicking a trap link or sharing an OTP.',
          visualType: 'phishing-spot',
          keyTerms: [
            { term: 'Phishing', definition: 'Fake emails, texts, or login pages impersonating trusted brands to steal logins or OTPs.' },
            { term: 'Smishing', definition: 'Phishing delivered via SMS text messages (e.g., fake GCash/bank alerts).' },
          ],
        },
        {
          title: 'Four Red Flags to Check',
          body: 'Always inspect: (1) weird sender email or random 11-digit mobile number, (2) urgent 1-hour threats, (3) misspelled lookalike domains like "d0rsu-login.top", and (4) any request asking for your password or 6-digit OTP.',
          visualType: 'phishing-spot',
          keyTerms: [
            { term: 'Lookalike Domain', definition: 'Fake web address mimicking a real brand (e.g. gcash-verify-ph.top).' },
            { term: 'Never Share OTP', definition: 'Banks, schools, and e-wallets never ask you to read back an OTP code.' },
          ],
        },
      ],
      'Spotting Phishing & Philippine SMS Scams', 'https://www.youtube.com/watch?v=XBkzBrXlle0', '2:45',
      'Phishing attacks use urgency and lookalike domains to steal your password or 6-digit OTP. Pause before clicking, inspect the real domain name, and open official apps directly instead of SMS links.',
      {
        kind: 'label',
        prompt: 'Inspect the three phishing red flags in this scam SMS.',
        visualType: 'phishing-spot',
        items: [
          { id: 'ph1', label: 'Random Sender (+63912...)', detail: 'Official banks and DOrSU portals do not send verification links from personal SIM numbers.' },
          { id: 'ph2', label: 'Artificial Panic ("1 hour!")', detail: 'Urgent threats rush victims into skipping verification checks.' },
          { id: 'ph3', label: 'Fake HTTP Lookalike URL', detail: 'http://gcash-verify-ph.top lacks HTTPS and uses a deceptive .top domain.' },
        ],
      },
      [
        'Phishing uses fake urgency or rewards to trick you into giving up logins or OTPs.',
        'Check sender addresses, spelling, and the real domain before clicking.',
        'Never enter passwords or OTPs through links inside unsolicited texts or emails.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 5, '6.5', 'Safe Wi-Fi',
      'Identify public Wi-Fi risks and secure a home or campus Wi-Fi network with WPA2/WPA3.',
      10, 'safe-wifi',
      [
        {
          title: 'Risks on Public Wi-Fi',
          body: 'Free open Wi-Fi at cafes, malls, or airports lets attackers create "Evil Twin" hotspots with matching names or sniff unencrypted traffic. Avoid logging into banking apps over open public Wi-Fi unless using HTTPS and a trusted VPN.',
          visualType: 'safe-wifi',
          keyTerms: [
            { term: 'Evil Twin', definition: 'Fake Wi-Fi hotspot set up by an attacker using the same name as a real cafe.' },
            { term: 'Man-in-the-Middle', definition: 'Attacker intercepting traffic between your phone and an unsecured hotspot.' },
          ],
        },
        {
          title: 'Securing Your Home Wi-Fi',
          body: 'Use WPA2-AES or WPA3 encryption with a strong passphrase, turn off WPS (Wi-Fi Protected Setup), and change the router’s default admin password. Create a separate Guest Wi-Fi for visitors.',
          visualType: 'safe-wifi',
          keyTerms: [
            { term: 'WPA2 / WPA3', definition: 'Strong wireless encryption standards protecting home and campus Wi-Fi.' },
            { term: 'Disable WPS', definition: 'Turning off PIN-based setup prevents quick brute-force Wi-Fi attacks.' },
          ],
        },
      ],
      'Public Wi-Fi Risks & Router Hardening', 'https://www.youtube.com/watch?v=12eL4xN6kO0', '2:30',
      'Open public Wi-Fi exposes users to Evil Twin hotspots and traffic snooping. On your home router, enable WPA2 or WPA3, disable WPS, change default admin logins, and isolate guests.',
      {
        kind: 'match',
        prompt: 'Match each Wi-Fi defense step to the threat it blocks.',
        pairs: [
          { id: 'sw1', left: 'WPA2-AES or WPA3 encryption', right: 'Prevents neighbors from sniffing your home wireless traffic' },
          { id: 'sw2', left: 'Turn off auto-connect & use VPN on cafe Wi-Fi', right: 'Protects against Evil Twin rogue hotspots' },
          { id: 'sw3', left: 'Change default router admin password', right: 'Stops outsiders on the network from hijacking DNS settings' },
        ],
      },
      [
        'Avoid sensitive banking or unencrypted logins on open public Wi-Fi.',
        'Secure home Wi-Fi using WPA2-AES or WPA3 and a strong passphrase.',
        'Change default router admin credentials, disable WPS, and isolate guest devices.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 6, '6.6', 'Protecting Your Device',
      'Maintain host firewalls, antivirus tools, timely OS updates, and 3-2-1 backups.',
      10, 'device-defense',
      [
        {
          title: 'Firewalls, Antivirus & Software Updates',
          body: 'Keep your device’s built-in firewall and antivirus active to block suspicious ports and malware downloads. Install OS and browser updates promptly because patches close known security holes hackers actively exploit.',
          visualType: 'device-defense',
          keyTerms: [
            { term: 'Security Patch', definition: 'Vendor update fixing newly discovered software vulnerabilities.' },
            { term: 'Host Firewall', definition: 'Software filter on Windows/macOS blocking unwanted inbound connections.' },
          ],
        },
        {
          title: 'The 3-2-1 Backup Rule',
          body: 'Ransomware, spills, and stolen laptops happen without warning. Follow the 3-2-1 rule: keep 3 copies of important thesis/school files, on 2 different storage media (such as laptop + external USB drive), with 1 copy stored off-site or in the cloud.',
          visualType: 'device-defense',
          keyTerms: [
            { term: '3-2-1 Backup', definition: '3 copies, 2 different media types, 1 off-site/cloud backup.' },
            { term: 'Offline Backup', definition: 'Disconnected drive that ransomware on an infected PC cannot reach.' },
          ],
        },
      ],
      'Firewalls, Updates & 3-2-1 Backups', 'https://www.youtube.com/watch?v=inWWhr5tnEA', '2:30',
      'Layer your device defense: enable your host firewall and antivirus, install security patches right away, and keep 3-2-1 backups so hardware failure or ransomware never costs your coursework.',
      {
        kind: 'match',
        prompt: 'Match each defense layer to its purpose.',
        pairs: [
          { id: 'dd1', left: 'OS & Browser Updates', right: 'Close known security flaws before attackers exploit them' },
          { id: 'dd2', left: '3-2-1 Backup Rule', right: 'Protects thesis files against ransomware or drive failure' },
          { id: 'dd3', left: 'Host Firewall & Antivirus', right: 'Blocks unsolicited inbound ports and scans bad downloads' },
        ],
      },
      [
        'Turn on built-in firewall and antivirus protection on all personal devices.',
        'Apply OS, browser, and app security patches promptly.',
        'Back up important files using the 3-2-1 rule (3 copies, 2 media, 1 off-site).',
      ],
      8
    ),
    makeLesson(
      'mod-6', 7, '6.7', 'Encryption, HTTPS, and VPN',
      'Explain what encryption, HTTPS padlock, and VPNs protect—and when to use each.',
      10, 'encryption-https',
      [
        {
          title: 'Encryption Turns Plaintext into Ciphertext',
          body: 'Encryption scrambles readable data using a secret mathematical key so anyone intercepting packets mid-wire sees only unreadable gibberish. Only the holder of the matching decryption key can read the original message.',
          visualType: 'encryption-https',
          keyTerms: [
            { term: 'Encryption', definition: 'Scrambling readable plaintext into unreadable ciphertext using a key.' },
            { term: 'TLS', definition: 'Transport Layer Security protocol encrypting HTTPS web traffic.' },
          ],
        },
        {
          title: 'HTTPS vs. VPN',
          body: 'HTTPS encrypts the connection between your browser and a single website so passwords and grades stay private. A VPN encrypts ALL traffic leaving your device across an untrusted Wi-Fi network until it reaches the VPN server.',
          visualType: 'encryption-https',
          keyTerms: [
            { term: 'HTTPS', definition: 'Encrypted web protocol protecting data between browser and website.' },
            { term: 'VPN Limitation', definition: 'A VPN hides traffic from local Wi-Fi snoopers, not from phishing tricks or malware.' },
          ],
        },
      ],
      'Encryption, HTTPS & VPNs', 'https://www.youtube.com/watch?v=_wQTROCE7pM', '2:35',
      'Encryption keeps data unreadable to eavesdroppers. HTTPS protects individual websites with TLS, while a VPN wraps all your device traffic inside an encrypted tunnel on untrusted networks.',
      {
        kind: 'match',
        prompt: 'Choose the right protection tool for each situation.',
        pairs: [
          { id: 'eh1', left: 'Entering your password on a university web portal', right: 'HTTPS (TLS Encryption)' },
          { id: 'eh2', left: 'Protecting all apps while on cafe or airport Wi-Fi', right: 'Trusted VPN Tunnel' },
          { id: 'eh3', left: 'Does NOT protect you if you willingly type an OTP on a scam site', right: 'Phishing (Requires vigilance)' },
        ],
      },
      [
        'Encryption scrambles plaintext into ciphertext so eavesdroppers cannot read it.',
        'HTTPS secures traffic between your browser and a specific website.',
        'VPNs encrypt all device traffic on public Wi-Fi, though they cannot block phishing or malware.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 8, '6.8', 'Safe Browsing and Shopping',
      'Verify trustworthy websites, safe online payment habits, and official app stores.',
      10, 'safe-browsing',
      [
        {
          title: 'Verifying Websites Before Paying',
          body: 'Before entering card or e-wallet details, verify the exact URL spelling, look for HTTPS, and avoid clicking sponsored scam ads or random social-media pop-ups offering unbelievable 90% discounts.',
          visualType: 'safe-browsing',
          keyTerms: [
            { term: 'Domain Verification', definition: 'Checking the exact domain name before trusting a store or login page.' },
            { term: 'HTTPS Note', definition: 'A padlock only means the connection is encrypted—scam sites can have padlocks too!' },
          ],
        },
        {
          title: 'Safe Payments & Official App Stores',
          body: 'Use trusted payment gateways, virtual cards, or Cash on Delivery for unfamiliar sellers, and never send direct bank transfers to strangers outside a platform’s escrow protection. Install apps only from Google Play or Apple App Store—avoid random APK links.',
          visualType: 'safe-browsing',
          keyTerms: [
            { term: 'Sideloading Risk', definition: 'Installing unverified .apk files from chat links often installs banking trojans.' },
            { term: 'Platform Escrow', definition: 'Holding buyer payment safely until the real item arrives.' },
          ],
        },
      ],
      'Safe Online Shopping & App Safety', 'https://www.youtube.com/watch?v=XBkzBrXlle0', '2:25',
      'A padlock alone does not prove a shop is honest—verify the exact domain, keep payments inside official platform checkout, and never sideload random APK files from chat messages.',
      {
        kind: 'match',
        prompt: 'Match each shopping/browsing habit to Safe or Risky.',
        pairs: [
          { id: 'sb1', left: 'Installing an e-wallet update from a random .apk link in SMS', right: 'High Risk (Trojan Malware)' },
          { id: 'sb2', left: 'Checking exact store domain + paying through official escrow', right: 'Safe Habit' },
          { id: 'sb3', left: 'Assuming any site with an HTTPS padlock must be trustworthy', right: 'False Myth (Scammers also use HTTPS)' },
        ],
      },
      [
        'HTTPS encrypts the wire, but you must still verify the exact domain is authentic.',
        'Never send outside direct transfers or install random APK files from messages.',
        'Stick to official app stores and protected checkout channels.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 9, '6.9', 'Netiquette and Cyberbullying',
      'Practice respectful online communication and follow safe steps when facing cyberbullying.',
      9, 'netiquette',
      [
        {
          title: 'Core Rules of Netiquette',
          body: 'Netiquette means good manners online: remember there is a real human behind every screen, verify facts before forwarding rumors, respect classmates’ privacy before posting photos, and disagree constructively in group chats.',
          visualType: 'netiquette',
          keyTerms: [
            { term: 'Netiquette', definition: 'Respectful, ethical conduct in digital classrooms, chats, and social media.' },
            { term: 'Consent', definition: 'Asking permission before recording or sharing photos of classmates.' },
          ],
        },
        {
          title: 'Handling Cyberbullying',
          body: 'If you or a friend face online harassment, do NOT retaliate in anger. Instead: (1) Save screenshots with timestamps and URLs as evidence, (2) Block and mute the offender, (3) Report the account to the platform, and (4) Tell a trusted adult, guidance counselor, or school official.',
          visualType: 'netiquette',
          keyTerms: [
            { term: 'Evidence Preservation', definition: 'Taking screenshots showing dates, handles, and messages before blocking.' },
            { term: 'Block & Report', definition: 'Cutting off contact and notifying platform moderators and school authorities.' },
          ],
        },
      ],
      'Netiquette & Responding to Cyberbullying', 'https://www.youtube.com/watch?v=OBg2YYV3Bts', '2:20',
      'Good netiquette respects real people, privacy, and truth online. If cyberbullying happens, stay calm, screenshot evidence with timestamps, block the sender, report to the platform, and seek help from school or family.',
      {
        kind: 'label',
        prompt: 'Review the 4-step safe response to cyberbullying.',
        visualType: 'netiquette',
        items: [
          { id: 'nq1', label: '1. Save Evidence', detail: 'Capture clear screenshots with timestamps, usernames, and URLs.' },
          { id: 'nq2', label: '2. Do Not Retaliate', detail: 'Refusing to argue back avoids escalating the situation.' },
          { id: 'nq3', label: '3. Block & Report', detail: 'Use platform tools to block the account and flag abusive posts.' },
          { id: 'nq4', label: '4. Seek Support', detail: 'Inform parents, DOrSU Guidance Office, or authorities if threats occur.' },
        ],
      },
      [
        'Treat people online with respect and ask consent before sharing photos.',
        'Fact-check before forwarding news or group-chat claims.',
        'Against cyberbullying: screenshot evidence, do not retaliate, block/report, and get help.',
      ],
      8
    ),
    makeLesson(
      'mod-6', 10, '6.10', 'Laws and Reporting',
      'Understand the Data Privacy Act (RA 10173), Cybercrime Prevention Act (RA 10175), and where to report.',
      11, 'ph-cyber-laws',
      [
        {
          title: 'Data Privacy Act of 2012 (RA 10173)',
          body: 'Republic Act 10173 protects personal information collected by schools, apps, and companies in the Philippines. Organizations must collect data fairly with consent, guard it securely, and let you access or correct your records—enforced by the National Privacy Commission (NPC).',
          visualType: 'ph-cyber-laws',
          keyTerms: [
            { term: 'RA 10173', definition: 'Philippine Data Privacy Act of 2012 protecting personal data rights.' },
            { term: 'NPC', definition: 'National Privacy Commission—agency enforcing RA 10173 data privacy rights.' },
          ],
        },
        {
          title: 'Cybercrime Prevention Act of 2012 (RA 10175)',
          body: 'Republic Act 10175 criminalizes illegal computer access (hacking), phishing/computer-related fraud, identity theft, cybersex, and online libel. Crimes committed using a computer carry stiffer penalties under this law.',
          visualType: 'ph-cyber-laws',
          keyTerms: [
            { term: 'RA 10175', definition: 'Philippine Cybercrime Prevention Act criminalizing hacking, identity theft, and cyber fraud.' },
            { term: 'Identity Theft', definition: 'Illegally acquiring or using another person’s identity or credentials online.' },
          ],
        },
        {
          title: 'Where to Report Cyber Incidents in the Philippines',
          body: 'Preserve all screenshots, transaction receipts, and URLs, then report promptly to PNP Anti-Cybercrime Group (PNP-ACG), NBI Cybercrime Division (NBI-CCD), DICT-CICC (1326 hotline), or the National Privacy Commission for data leaks.',
          visualType: 'ph-cyber-laws',
          keyTerms: [
            { term: 'PNP-ACG / NBI-CCD', definition: 'Law enforcement units investigating hacking, scams, and cyber harassment.' },
            { term: 'CICC Hotline 1326', definition: 'Inter-agency Cybercrime Investigation and Coordinating Center reporting hotline.' },
          ],
        },
      ],
      'Philippine Cyber Laws: RA 10173 & RA 10175', 'https://www.youtube.com/watch?v=OBg2YYV3Bts', '2:45',
      'In the Philippines, RA 10173 (Data Privacy Act) protects your personal data under the National Privacy Commission, while RA 10175 (Cybercrime Prevention Act) penalizes hacking, phishing, and identity theft. Report incidents with saved evidence to PNP-ACG, NBI-CCD, or Hotline 1326.',
      {
        kind: 'match',
        prompt: 'Match each Philippine law or agency to its responsibility.',
        pairs: [
          { id: 'law1', left: 'RA 10173 (Data Privacy Act)', right: 'Protects personal student/customer data and requires consent' },
          { id: 'law2', left: 'RA 10175 (Cybercrime Act)', right: 'Criminalizes hacking, phishing fraud, and identity theft' },
          { id: 'law3', left: 'PNP-ACG / NBI-CCD / 1326', right: 'Official Philippine agencies for reporting cybercrimes' },
        ],
      },
      [
        'RA 10173 safeguards personal information and is enforced by the NPC.',
        'RA 10175 penalizes hacking, identity theft, phishing fraud, and cyber offenses.',
        'Save evidence and report cyber incidents to PNP-ACG, NBI-CCD, or Hotline 1326.',
      ],
      8
    ),
  ],
};
