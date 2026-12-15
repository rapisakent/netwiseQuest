import type { LessonStudyGuide } from '../types';

export const STUDY_GUIDES_MOD_4_TO_6: Record<string, LessonStudyGuide> = {
  'les-4-1': {
    overview:
      'Every website request travels through multiple layers of infrastructure—local Wi-Fi or Ethernet, your edge router, ISP last-mile fiber, peering exchange points (IXPs), and global backbones—in a fraction of a second.',
    sections: [
      {
        heading: 'From Your Room to Your ISP',
        paragraphs: [
          'When you open a web link, your browser checks if the server IP belongs to your local LAN. Since a public website lives outside your room, your OS sends packets to your Default Gateway (your local router).',
          'Your router runs NAT and passes packets over your ISP’s last-mile fiber, cable, or tower link to your ISP’s aggregation routers.',
        ],
      },
      {
        heading: 'IXPs and Global Fiber Backbones',
        paragraphs: [
          'Local ISPs meet other providers inside Internet Exchange Points (IXPs)—high-speed switching halls where Philippine telcos exchange domestic traffic cleanly without sending packets all the way abroad.',
          'International websites travel across armored submarine fiber-optic cables linking Luzon and Mindanao to hubs in Singapore, Hong Kong, Japan, and North America.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Internet Packet Journey',
      headers: ['Hop', 'Device / Network', 'Role'],
      rows: [
        ['1', 'Your Device -> Edge Router', 'Leaves local LAN via Default Gateway'],
        ['2', 'Last Mile -> Local ISP', 'Carries data from home/school to telco PoP'],
        ['3', 'IXP / Tier-1 Backbone', 'Direct peering & undersea fiber transit'],
        ['4', 'Destination Web Server', 'Sends requested page packets back to your public IP'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Tracing a Click to a Video Lecture',
    walkthroughSteps: [
      'Your laptop sends a request to your router (192.168.1.1).',
      'Router translates to your public WAN IP and hands traffic to your ISP.',
      'Your ISP peers at an IXP (e.g., Manila/Singapore CDN node) where the cached lecture video sits milliseconds away.',
    ],
    commonMistakes: [
      'Thinking packets stay together along one reserved telephone wire—internet packets can independently take dynamic fiber routes.',
    ],
  },

  'les-4-2': {
    overview:
      'Understanding broadband options—Fiber, Cable, DSL, 4G/5G Mobile, Fixed Wireless, and Satellite—lets you choose the most reliable, lowest-latency option available in your barangay or city.',
    sections: [
      {
        heading: 'Wired Options: Fiber (FTTH) vs. Cable vs. DSL',
        paragraphs: [
          'Fiber to the Home (FTTH) leads all residential technologies because laser pulses suffer almost zero distance loss across kilometers, supporting symmetrical upload/download gigabit speeds and single-digit millisecond ping.',
          'Coaxial cable internet shares neighborhood TV wiring and slows down during evening prime time. DSL reuses legacy copper phone pairs and drops dramatically farther than 1–2 km from the telco cabinet.',
        ],
      },
      {
        heading: 'Wireless Options for Mobile & Rural Areas',
        paragraphs: [
          '4G LTE and 5G cellular networks deliver portable broadband to phones and pocket Wi-Fi. Fixed Wireless mounts an outdoor directional antenna on your roof aimed straight at a telco sector tower.',
          'Satellite broadband—especially Low-Earth Orbit (LEO) constellations—serves islands and remote mountain barangays far beyond cell towers or fiber poles.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Broadband Comparison',
      headers: ['Type', 'Medium', 'Latency', 'Ideal Scenario'],
      rows: [
        ['Fiber (FTTH)', 'Glass optical fiber', 'Very Low (2–15 ms)', 'Homes, universities, esports, offices'],
        ['Cable (DOCSIS)', 'Coaxial TV cable', 'Low–Med (15–35 ms)', 'Urban areas without fiber'],
        ['DSL', 'Copper phone line', 'Moderate (20–50 ms)', 'Legacy areas close to cabinet'],
        ['4G / 5G / Fixed Wireless', 'Cellular radio', 'Med (25–70 ms)', 'Mobile or rural town with tower line-of-sight'],
        ['Satellite (LEO / GEO)', 'Orbital radio', '35–70 ms (LEO) / 600+ ms (GEO)', 'Remote islands & mountainous barangays'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Choosing Internet for a Rural Campus Clinic',
    walkthroughSteps: [
      'Check if ISP Fiber reaches the gate first (always priority #1).',
      'If no street fiber exists, evaluate Fixed Wireless with clear tower line-of-sight.',
      'If blocked by mountains with zero cell signal, deploy LEO Satellite broadband.',
    ],
    commonMistakes: [
      'Assuming satellite internet is strictly faster than fiber—even modern LEO satellite still carries slightly higher latency and weather rain-fade compared to wired FTTH.',
    ],
  },

  'les-4-3': {
    overview:
      'Picking the right Wi-Fi band (2.4 GHz vs. 5 GHz), setting non-overlapping channels (1, 6, 11), and placing routers properly eliminates lag and dead zones.',
    sections: [
      {
        heading: '2.4 GHz vs. 5 GHz Radio Physics',
        paragraphs: [
          'Lower radio frequencies bend around walls better. The 2.4 GHz band reaches farther through concrete walls and reaches backyard rooms, but only has three clean non-overlapping channels (1, 6, 11) and suffers crowding from Bluetooth and microwaves.',
          'The 5 GHz band offers dozens of wide, uncrowded channels and much higher speeds in the same room or open hall, though thick hollow-block walls attenuate it rapidly.',
        ],
      },
      {
        heading: 'SSIDs, Security & Router Placement',
        paragraphs: [
          'Set a distinct SSID name (never leave default vendor names or personal IDs if avoidable) secured with WPA2-AES or WPA3.',
          'Mount the router centrally and elevated—never hidden inside a metal cabinet, behind a TV, or beside concrete pillars.',
        ],
      },
    ],
    comparisonTable: {
      title: '2.4 GHz vs. 5 GHz Wi-Fi',
      headers: ['Trait', '2.4 GHz', '5 GHz'],
      rows: [
        ['Wall Penetration', 'Stronger through concrete walls', 'Weakens quickly through walls'],
        ['Top Throughput', 'Lower (~50–150 Mbps realistic)', 'High (300–1,200+ Mbps realistic)'],
        ['Clean Channels', 'Only 1, 6, 11 non-overlapping', '20+ non-overlapping channels'],
        ['Best Devices', 'Smart bulbs, distant bedrooms', 'Laptops, streaming TVs, phones nearby'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Fixing Slow Dorm Wi-Fi',
    walkthroughSteps: [
      'Scan neighboring Wi-Fi routers: 8 neighbors sit on Channel 1 and Channel 3 (causing overlap noise).',
      'Switch your 2.4 GHz radio to Channel 11 and place priority laptops on 5 GHz.',
      'Move the router from floor level onto a high shelf away from concrete corners.',
    ],
    commonMistakes: [
      'Choosing Channel 2, 3, 4, or 5 on 2.4 GHz—intermediate channels overlap BOTH Channel 1 and Channel 6, worsening interference for everyone.',
    ],
  },

  'les-4-4': {
    overview:
      'Every host needs four synchronized IPv4 settings to reach both local classmates and the internet: IP Address, Subnet Mask, Default Gateway, and DNS Server.',
    sections: [
      {
        heading: 'DHCP vs. Static Assignment',
        paragraphs: [
          'DHCP (Dynamic Host Configuration Protocol) runs automatically via a DORA handshake (Discover, Offer, Request, Acknowledge) so students never clash on IP addresses when joining campus Wi-Fi.',
          'Network printers, cameras, and local servers receive Static IPs outside the DHCP lease pool—so their address remains predictable 24/7.',
        ],
      },
      {
        heading: 'Subnet Masks, APIPA & Default Gateway',
        paragraphs: [
          'A Subnet Mask like 255.255.255.0 (/24) marks which octets identify the shared local network (192.168.1.x) vs. the individual device (.20).',
          'If DHCP fails completely, Windows/macOS self-assigns an APIPA address in 169.254.x.x—a dead giveaway that the PC cannot reach a DHCP server. If you have a valid IP but wrong Default Gateway, local LAN works while internet fails.',
        ],
      },
    ],
    comparisonTable: {
      title: 'IP Settings Diagnostic Guide',
      headers: ['Symptom / IP Seen', 'Root Cause', 'Fix'],
      rows: [
        ['169.254.x.x', 'DHCP unreachable (cable unplugged or DHCP off)', 'Check link & verify router DHCP enabled'],
        ['Valid IP, blank Gateway', 'LAN works, Internet fails', 'Set Default Gateway to router LAN IP (e.g. 192.168.1.1)'],
        ['IP Conflict Alert', 'Static IP duplicated an active DHCP lease', 'Reserve static IPs outside the DHCP pool'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Reading ipconfig Output',
    walkthroughSteps: [
      'IPv4 Address: 192.168.1.54 -> Dynamic host inside .50–.200 DHCP pool.',
      'Subnet Mask: 255.255.255.0 -> Local room spans 192.168.1.1 to 192.168.1.254.',
      'Default Gateway: 192.168.1.1 -> Router interface forwarding traffic outside.',
    ],
    commonMistakes: [
      'Assigning a server a Static IP inside the router’s active DHCP range without excluding it—causing random duplicate IP conflicts.',
    ],
  },

  'les-4-5': {
    overview:
      'DNS (Domain Name System) is the internet’s distributed phonebook—converting memorable names like dorsu.edu.ph into numeric IP addresses computers actually route with.',
    sections: [
      {
        heading: 'How Recursive DNS Lookup Works',
        paragraphs: [
          'When you visit a site for the first time, your browser checks its local DNS cache and OS hosts file first. If not cached, it queries your Recursive DNS Resolver (typically your router, ISP, Cloudflare 1.1.1.1, or Google 8.8.8.8).',
          'The resolver walks down the hierarchy—Root Servers (.) -> Top-Level Domain Servers (.ph / .edu / .com) -> Authoritative Name Server—then caches the returned IP for the record’s Time-To-Live (TTL).',
        ],
      },
      {
        heading: 'Essential DNS Record Types',
        paragraphs: [
          'Every domain holds different DNS records depending on the service:',
        ],
        bulletPoints: [
          'A Record: Maps domain name -> IPv4 address.',
          'AAAA Record: Maps domain name -> IPv6 address.',
          'CNAME Record: Alias pointing one domain name to another domain name.',
          'MX Record: Mail Exchange server responsible for receiving emails for that domain.',
        ],
      },
    ],
    comparisonTable: {
      title: 'DNS Record Quick Reference',
      headers: ['Record', 'Maps To', 'Example Use'],
      rows: [
        ['A', 'IPv4 Address', 'dorsu.edu.ph -> 203.x.x.x'],
        ['AAAA', 'IPv6 Address', 'dorsu.edu.ph -> 2001:df0:...'],
        ['CNAME', 'Canonical hostname', 'www.dorsu.edu.ph -> dorsu.edu.ph'],
        ['MX', 'Mail server hostname', 'Handles @dorsu.edu.ph incoming mail'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why Sites Fail When "Internet Works"',
    walkthroughSteps: [
      'You can ping 8.8.8.8 cleanly, yet typing google.com shows "DNS_PROBE_FINISHED_NXDOMAIN".',
      'Raw IP routing works fine—your configured DNS server is unreachable or typoed.',
      'Switch DNS server to 1.1.1.1 or 8.8.8.8 and sites resolve instantly.',
    ],
    commonMistakes: [
      'Blaming the ISP fiber line when only DNS failed—always test pinging 8.8.8.8 directly to isolate DNS from routing.',
    ],
  },

  'les-4-6': {
    overview:
      'Network Address Translation (NAT) lets dozens of private classroom devices share a single public ISP IP address, while Port Forwarding exposes one chosen internal server port safely.',
    sections: [
      {
        heading: 'How NAT & PAT (Port Address Translation) Work',
        paragraphs: [
          'Private LAN addresses (192.168.1.x) cannot exist on the open internet. When your laptop visits a website, your router swaps your private source IP for its single public WAN IP and tags the outgoing connection with a unique temporary port number in its NAT table.',
          'When the website replies to your router’s public IP and temporary port, the router looks up its NAT table and delivers the reply straight back to your laptop.',
        ],
      },
      {
        heading: 'Port Forwarding for Self-Hosted Labs',
        paragraphs: [
          'Normally routers block unsolicited external connections because they wouldn’t know which LAN PC should receive them. Port Forwarding adds a permanent rule: "Any external traffic hitting Public IP Port 8080 goes straight to Internal PC 192.168.1.50 Port 80."',
        ],
      },
    ],
    comparisonTable: {
      title: 'NAT vs. Port Forwarding',
      headers: ['Feature', 'Direction', 'Purpose'],
      rows: [
        ['Outbound NAT (PAT)', 'LAN -> Internet', 'Lets 50+ private devices share 1 public IP'],
        ['Port Forwarding', 'Internet -> Specific LAN host', 'Exposes a local web/game server externally'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Hosting a Student Project Server',
    walkthroughSteps: [
      'Assign your demo server a Static LAN IP: 192.168.1.50.',
      'Create a Router Port Forwarding rule: External TCP 443 -> Internal 192.168.1.50:443.',
      'External classmates can now connect to your router’s Public IP on port 443.',
    ],
    commonMistakes: [
      'Port forwarding to a server whose IP changes via DHCP—always give port-forwarded hosts a Static IP.',
    ],
  },

  'les-4-7': {
    overview:
      'Mastering built-in command-line tools—ping, tracert/traceroute, ipconfig/ifconfig, nslookup, and netstat—lets you pinpoint broken cables, bad gateways, or DNS outages in under a minute.',
    sections: [
      {
        heading: 'The 4-Step Troubleshooting Ladder',
        paragraphs: [
          'Instead of randomly rebooting everything, technicians verify connectivity from nearest to farthest:',
        ],
        bulletPoints: [
          '1. ipconfig /all (or ip addr): Confirm you got a valid IP, mask, gateway, and DNS (no 169.254.x.x).',
          '2. ping 127.0.0.1: Confirm your own NIC driver and TCP/IP stack are alive.',
          '3. ping <Default Gateway>: Confirm your cable/Wi-Fi connects to your router.',
          '4. ping 8.8.8.8 then nslookup dorsu.edu.ph: Confirm ISP internet routing works separately from DNS.',
        ],
      },
      {
        heading: 'Tracert & Netstat',
        paragraphs: [
          'tracert (Windows) / traceroute (Linux/macOS) lists every router hop between your PC and a destination server—revealing exactly where packets slow down or time out. netstat displays active TCP connections and listening local ports.',
        ],
      },
    ],
    comparisonTable: {
      title: 'CLI Troubleshooting Toolkit',
      headers: ['Command', 'What It Checks'],
      rows: [
        ['ipconfig / ifconfig', 'Current IP, subnet mask, gateway, MAC & DNS'],
        ['ping <host>', 'Reachability & round-trip latency (ICMP Echo)'],
        ['tracert / traceroute', 'Hop-by-hop router path & where packets drop'],
        ['nslookup / dig', 'Queries DNS servers directly for A/MX records'],
        ['netstat', 'Active local TCP/UDP ports & established sessions'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Isolating a Campus Outage',
    walkthroughSteps: [
      'ipconfig shows 10.10.2.45 with Gateway 10.10.2.1 -> DHCP is healthy.',
      'ping 10.10.2.1 replies in 1 ms -> Classroom switch & cable are fine.',
      'ping 8.8.8.8 says "Request timed out" -> Problem lies upstream at the router WAN or ISP link.',
    ],
    commonMistakes: [
      'Assuming a server is completely dead just because ping times out—many web servers block ICMP ping at the firewall even while HTTPS works fine.',
    ],
  },

  'les-4-8': {
    overview:
      'In this capstone router configuration lab, you wire the gateway cleanly and configure secure Wi-Fi (SSID + WPA2/WPA3 passphrase) plus a conflict-free LAN DHCP range.',
    sections: [
      {
        heading: 'Security-First Router Setup Checklist',
        paragraphs: [
          'Fresh out of the box, consumer routers ship with predictable admin passwords, default vendor SSIDs, and wide-open ranges. Always change the admin login, broadcast a clear WPA2/WPA3-protected SSID with a strong passphrase, and verify DHCP gateway consistency.',
        ],
        bulletPoints: [
          'Connect Modem/ONT LAN -> Router WAN port using straight-through UTP.',
          'Connect Workstation / Switch -> Router LAN port.',
          'Configure SSID, WPA2/WPA3 password (>= 8 characters), LAN Gateway 192.168.1.1, and DHCP Pool starting at 192.168.1.x.',
        ],
      },
    ],
    walkthroughTitle: 'Lab Verification Checklist',
    walkthroughSteps: [
      'Confirm DHCP Gateway IP matches the router’s own LAN IP (192.168.1.1).',
      'Verify DHCP Start IP sits in the same 192.168.1.x subnet above .1 (e.g., 192.168.1.100).',
      'Complete both wiring and router configuration inside Simulation Lab 4.8.',
    ],
    commonMistakes: [
      'Setting the DHCP Start IP in a different subnet (e.g., 10.0.0.50) while the Gateway IP is 192.168.1.1—clients would never reach the gateway.',
    ],
  },

  'les-5-1': {
    overview:
      'Every network transfer involves five pieces—Sender, Message, Medium, Protocol, and Receiver—and operates in Simplex, Half-Duplex, or Full-Duplex mode.',
    sections: [
      {
        heading: 'The 5 Components of Communication',
        paragraphs: [
          'Whether sending a chat text or streaming a lecture, communication needs a Sender creating the Message, a physical Medium carrying the signal, shared Protocols governing formatting and timing, and a Receiver decoding the message accurately.',
        ],
      },
      {
        heading: 'Simplex, Half-Duplex & Full-Duplex',
        paragraphs: [
          'Simplex sends data in one direction only (keyboard to PC, or TV broadcast). Half-Duplex allows two-way traffic, one turn at a time (walkie-talkie radios or legacy Ethernet hubs).',
          'Full-Duplex sends and receives simultaneously down separate copper wire pairs or fiber strands—doubling effective throughput on modern switched Ethernet.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Transmission Direction Modes',
      headers: ['Mode', 'Direction', 'Example'],
      rows: [
        ['Simplex', 'One-way only', 'FM radio tower -> Car radio'],
        ['Half-Duplex', 'Two-way, one side at a time', 'Walkie-talkie, old Ethernet hub'],
        ['Full-Duplex', 'Two-way simultaneously', 'Modern Switched Ethernet, Telephone call'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why Full-Duplex Eliminates Collisions',
    walkthroughSteps: [
      'In switched Full-Duplex Ethernet, one twisted pair transmits while a separate pair receives.',
      'Your laptop can upload a project and stream a lecture simultaneously without colliding.',
    ],
    commonMistakes: [
      'Forgetting to differentiate Simplex (never replies back) from Half-Duplex (two-way, taking turns).',
    ],
  },

  'les-5-2': {
    overview:
      'Transmission media split into Guided Media (twisted pair copper, coax, optical fiber) and Unguided Media (Wi-Fi radio, microwave, infrared, and satellite waves).',
    sections: [
      {
        heading: 'Guided Media (Wired Pathways)',
        paragraphs: [
          'Guided media confine signals inside physical copper or glass conduits. Copper UTP uses electric voltages susceptible to electromagnetic interference (EMI) past 100 m. Optical fiber traps laser pulses via total internal reflection inside pure glass cores, immune to EMI.',
        ],
      },
      {
        heading: 'Unguided Media (Wireless Spectrum)',
        paragraphs: [
          'Unguided media radiate electromagnetic waves freely through air or space—convenient for mobility across buildings and rural canyons, though shared spectrum experiences attenuation from walls, rain fade, and neighboring transmitters.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Guided vs. Unguided Media',
      headers: ['Category', 'Examples', 'Strength', 'Weakness'],
      rows: [
        ['Guided Copper', 'Cat6 UTP, Coax', 'Inexpensive inside buildings', '100 m max limit; EMI/lightning risk outdoors'],
        ['Guided Fiber', 'Single-mode / Multimode', 'Kilometer reach, Gbps+, EMI-immune', 'Requires ONT/SFP optics & careful splicing'],
        ['Unguided Wireless', 'Wi-Fi, 5G, Microwave, Satellite', 'Zero trenching; mobile roaming', 'Wall loss, interference & shared airtime'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Crossing a River Between Barangays',
    walkthroughSteps: [
      'Laying copper across a 600 m river crossing fails distance and lightning safety.',
      'Engineers choose either directional line-of-sight wireless microwave dishes or armored aerial fiber.',
    ],
    commonMistakes: [
      'Classifying infrared remote controls or microwave links as "guided"—any wireless open-air transmission is unguided.',
    ],
  },

  'les-5-3': {
    overview:
      'Healthy network performance depends on four distinct metrics working together: Bandwidth, Latency, Jitter (latency variation), and Packet Loss.',
    sections: [
      {
        heading: 'Latency vs. Jitter vs. Packet Loss',
        paragraphs: [
          'Latency is average travel delay in milliseconds. Jitter is how wildly that delay jumps from one packet to the next (e.g., jumping between 20 ms and 180 ms). High jitter makes Zoom voices sound robotic or stutters online games.',
          'Packet loss occurs when overloaded queues or noisy Wi-Fi drop frames mid-flight. Even 2% packet loss forces TCP retransmissions that slash download speed.',
        ],
      },
    ],
    comparisonTable: {
      title: '4 Network Health Metrics',
      headers: ['Metric', 'Target for Video Calls', 'What Goes Wrong When High/Bad'],
      rows: [
        ['Bandwidth / Throughput', '5+ Mbps HD video', 'Video drops to blurry 240p'],
        ['Latency', '< 100 ms', 'Awkward 1-second pauses talking over each other'],
        ['Jitter', '< 20 ms variance', 'Choppy, robotic broken syllables'],
        ['Packet Loss', '< 0.5%', 'Frozen frames, disconnects, sluggish downloads'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Reading a Speed & Ping Diagnostic',
    walkthroughSteps: [
      'Download: 45 Mbps, Ping avg: 28 ms, Ping min/max: 24 ms / 195 ms, Loss: 0%.',
      'Bandwidth & average ping look great, but 171 ms max swing shows severe Bufferbloat / Jitter under load.',
    ],
    commonMistakes: [
      'Assuming 0% packet loss guarantees smooth audio—severe jitter alone breaks live voice streams.',
    ],
  },

  'les-5-4': {
    overview:
      'Networks use either Circuit Switching (reserving a dedicated path for the entire call) or Packet Switching (splitting data into independent chunks sharing links dynamically).',
    sections: [
      {
        heading: 'Circuit Switching vs. Packet Switching',
        paragraphs: [
          'Traditional analog telephone networks used Circuit Switching: a dedicated end-to-end copper circuit stayed locked exclusively for your call even during long silences—predictable quality, but huge wasted capacity.',
          'Modern IP networks and the Internet use Packet Switching: files break into small numbered packets that share high-speed fiber with millions of other users and can detour around a broken router instantly.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Circuit vs. Packet Switching',
      headers: ['Feature', 'Circuit Switching', 'Packet Switching'],
      rows: [
        ['Dedicated Path?', 'Yes, reserved for full session', 'No, each packet routed independently'],
        ['Efficiency', 'Wastes idle silence periods', 'Maximizes shared link utilization'],
        ['Resilience', 'Mid-path cut drops whole session', 'Routers dynamically detour around outages'],
        ['Used By', 'Classic PSTN phone lines', 'The Internet, Wi-Fi, Ethernet'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why Packet Switching Survives Fiber Cuts',
    walkthroughSteps: [
      'Halfway through sending a 10 MB PDF, one regional router goes down for maintenance.',
      'Remaining packets dynamically reroute around an alternate IXP path and reassemble cleanly.',
    ],
    commonMistakes: [
      'Thinking packets from one video stream always arrive in exact order over identical wires—TCP/apps reorder numbered packets at the destination.',
    ],
  },

  'les-5-5': {
    overview:
      'The upper three layers of the OSI 7-Layer Model—Application (7), Presentation (6), and Session (5)—handle user apps, encryption/formatting, and ongoing dialogue control.',
    sections: [
      {
        heading: 'Layer 7: Application',
        paragraphs: [
          'Layer 7 is closest to the user—not Chrome or Word themselves, but the network protocols apps rely on: HTTP/HTTPS, DNS, SMTP, FTP, and SSH.',
        ],
      },
      {
        heading: 'Layer 6: Presentation & Layer 5: Session',
        paragraphs: [
          'Layer 6 (Presentation) ensures data arrives in a format the receiver understands—handling character encoding (UTF-8), file compression (JPEG/GZIP), and encryption/decryption (TLS/SSL).',
          'Layer 5 (Session) opens, maintains, checkpoints, and cleanly closes long-lived communication dialogues between client and server.',
        ],
      },
    ],
    comparisonTable: {
      title: 'OSI Upper Layers (7–5)',
      headers: ['Layer', 'Name', 'Key Responsibilities', 'Examples'],
      rows: [
        ['7', 'Application', 'Network services for apps', 'HTTPS, DNS, SMTP, SSH'],
        ['6', 'Presentation', 'Formatting, compression, encryption', 'TLS encryption, UTF-8, JPEG'],
        ['5', 'Session', 'Starts, tracks & ends dialogues', 'Auth sessions, RPC checkpoints'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Mnemonic Trick for OSI Layers 1–7',
    walkthroughSteps: [
      'Top-down (7 to 1): "All People Seem To Need Data Processing".',
      'All (7 Application) · People (6 Presentation) · Seem (5 Session).',
    ],
    commonMistakes: [
      'Calling a web browser "Layer 7"—HTTP/HTTPS is the Layer 7 protocol used by the browser.',
    ],
  },

  'les-5-6': {
    overview:
      'The lower four layers of the OSI Model—Transport (4), Network (3), Data Link (2), and Physical (1)—segment data, route IP packets, frame MAC addresses, and move raw bits on the wire.',
    sections: [
      {
        heading: 'Transport (L4) & Network (L3)',
        paragraphs: [
          'Layer 4 (Transport) cuts large streams into Segments/Datagrams, tags Port numbers, and chooses reliable TCP or fast UDP delivery.',
          'Layer 3 (Network) wraps segments in Packets stamped with Source and Destination IP addresses so Routers can pick paths across distant networks.',
        ],
      },
      {
        heading: 'Data Link (L2) & Physical (L1)',
        paragraphs: [
          'Layer 2 (Data Link) adds Source and Destination MAC addresses into Frames and detects errors using FCS checksums inside the local LAN (Switches live here).',
          'Layer 1 (Physical) converts frames into raw bits—electrical voltages on UTP copper, light flashes in fiber, or radio waves in air (Cables, NIC ports, Hubs, Repeaters).',
        ],
      },
    ],
    comparisonTable: {
      title: 'OSI Lower Layers (4–1)',
      headers: ['Layer', 'Name', 'PDU Unit', 'Device / Address'],
      rows: [
        ['4', 'Transport', 'Segment / Datagram', 'Port numbers (TCP / UDP)'],
        ['3', 'Network', 'Packet', 'Router · IP Address'],
        ['2', 'Data Link', 'Frame', 'Switch · MAC Address'],
        ['1', 'Physical', 'Bits (0s & 1s)', 'Cables, RJ45, Hubs, Fiber'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Bottom-Up Troubleshooting Using OSI',
    walkthroughSteps: [
      'Check Layer 1 first: Is the RJ45 cable plugged in and Link LED lit?',
      'Check Layer 2/3 next: Do you see a valid IP and can you ping your router gateway?',
      'Check Layer 4/7 last: Is DNS resolving or firewall blocking port 443?',
    ],
    commonMistakes: [
      'Mixing up Layer 2 (Frames & MAC addresses on Switches) with Layer 3 (Packets & IP addresses on Routers).',
    ],
  },

  'les-5-7': {
    overview:
      'While OSI serves as a 7-layer teaching blueprint, the practical internet actually runs on the 4-layer TCP/IP Model: Application, Transport, Internet, and Network Access.',
    sections: [
      {
        heading: 'Mapping OSI (7 Layers) to TCP/IP (4 Layers)',
        paragraphs: [
          'TCP/IP merges OSI Layers 5, 6, and 7 directly into one unified Application Layer because modern web apps handle formatting, TLS encryption, and sessions together.',
          'OSI Layer 4 (Transport) stays Transport; OSI Layer 3 (Network) is called the Internet Layer in TCP/IP; and OSI Layers 1 & 2 merge into Network Access (Link Layer).',
        ],
      },
    ],
    comparisonTable: {
      title: 'OSI vs. TCP/IP Mapping',
      headers: ['OSI Layers', 'TCP/IP Layer', 'Key Protocols'],
      rows: [
        ['7 Application / 6 Presentation / 5 Session', 'Application', 'HTTP/S, DNS, DHCP, SMTP, SSH'],
        ['4 Transport', 'Transport', 'TCP, UDP'],
        ['3 Network', 'Internet', 'IPv4, IPv6, ICMP (ping)'],
        ['2 Data Link / 1 Physical', 'Network Access', 'Ethernet (802.3), Wi-Fi (802.11)'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Remembering Which Model Is Used in Practice',
    walkthroughSteps: [
      'Troubleshooting vocabulary uses OSI numbers ("Layer 1 cable issue", "Layer 2 switch", "Layer 3 router").',
      'Actual protocol standards built into Windows, Linux, Android, and iOS implement the TCP/IP suite.',
    ],
    commonMistakes: [
      'Confusing TCP/IP "Internet Layer" with the whole internet—it simply corresponds to OSI Layer 3 (IP addressing & routing).',
    ],
  },

  'les-5-8': {
    overview:
      'Encapsulation wraps user data in headers step by step from Layer 7 down to Layer 1 before transmission, while Decapsulation peels each header off in reverse at the destination.',
    sections: [
      {
        heading: 'How PDU Names Change Down the Stack',
        paragraphs: [
          'Think of sending a parcel inside nested envelopes. Your app creates Data -> Layer 4 adds a TCP/UDP port header making a Segment -> Layer 3 adds Source/Destination IP making a Packet -> Layer 2 adds MAC addresses + trailer making a Frame -> Layer 1 puts raw Bits on the cable.',
          'At every Router along the way, Layer 2 MAC headers get swapped hop-by-hop while the Layer 3 IP header stays pointed toward the final destination.',
        ],
      },
    ],
    comparisonTable: {
      title: 'PDU Transformation Sequence',
      headers: ['Step / Layer', 'Header Added', 'Resulting Unit (PDU)'],
      rows: [
        ['Application (L7–5)', 'App payload (HTTP GET)', 'Data'],
        ['Transport (L4)', 'Source & Dest Port + Seq#', 'Segment'],
        ['Network (L3)', 'Source & Dest IP Address', 'Packet'],
        ['Data Link (L2)', 'Source & Dest MAC + FCS Trailer', 'Frame'],
        ['Physical (L1)', 'Voltage / Light / Radio encoding', 'Bits'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Sender vs. Receiver',
    walkthroughSteps: [
      'Sender (Encapsulation): Data -> Segment -> Packet -> Frame -> Bits.',
      'Receiver (Decapsulation): Bits -> Frame (verify MAC & FCS) -> Packet (verify IP) -> Segment (deliver to Port) -> Data.',
    ],
    commonMistakes: [
      'Putting "Packet" before "Segment"—Data -> Segment (L4) -> Packet (L3) -> Frame (L2) -> Bits (L1). Remember: "Don’t Stop Pouring Free Beer"!',
    ],
  },

  'les-5-9': {
    overview:
      'Layer 4 gives developers two contrasting transport protocols: TCP (guaranteed, ordered, connection-oriented reliability) and UDP (lightweight, connectionless low-latency speed).',
    sections: [
      {
        heading: 'TCP: The 3-Way Handshake & Reliability',
        paragraphs: [
          'Before sending a single byte of data, TCP performs a 3-Way Handshake: SYN -> SYN-ACK -> ACK. It numbers every segment, tracks window size for flow control, and automatically retransmits anything lost.',
          'Use TCP whenever missing a single byte corrupts the result—web pages (HTTPS), banking forms, email (SMTP), SSH terminals, and file downloads.',
        ],
      },
      {
        heading: 'UDP: Fire-and-Forget Speed',
        paragraphs: [
          'UDP sends datagrams immediately with an 8-byte header—zero handshake, zero acknowledgments, and zero retransmission pauses. If a frame drops in a live Zoom video call or competitive game, you prefer skipping that millisecond rather than freezing the stream.',
          'DNS lookups also prefer UDP so short single-packet queries finish in one round trip.',
        ],
      },
    ],
    comparisonTable: {
      title: 'TCP vs. UDP Head-to-Head',
      headers: ['Feature', 'TCP', 'UDP'],
      rows: [
        ['Connection', 'Connection-oriented (SYN/SYN-ACK/ACK)', 'Connectionless (no handshake)'],
        ['Reliability', 'Retransmits lost segments & reorders', 'Best-effort; no retries'],
        ['Header Overhead', '20+ bytes', '8 bytes'],
        ['Best Apps', 'HTTPS web, SSH, Email, File Downloads', 'Zoom/VoIP, Gaming, DNS queries, DHCP'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why YouTube / Live Calls Differ',
    walkthroughSteps: [
      'Live campus Zoom call -> UDP keeps latency minimal so voices stay real-time.',
      'Downloading an assignment PDF -> TCP ensures 100% of bytes arrive intact without corrupting the file.',
    ],
    commonMistakes: [
      'Saying "UDP is unreliable because it is broken"—UDP intentionally skips retries by design for real-time speed.',
    ],
  },

  'les-5-10': {
    overview:
      'Error detection checksums (CRC/FCS) catch flipped bits caused by cable noise, while Routing protocols let routers choose shortest paths dynamically and avoid loops.',
    sections: [
      {
        heading: 'Catching Corrupted Bits with Checksums & FCS',
        paragraphs: [
          'Electrical static or weak Wi-Fi can flip a 0 to a 1 mid-flight. Ethernet frames end with a 4-byte Frame Check Sequence (FCS) built via Cyclic Redundancy Check (CRC). If the receiver’s math fails to match the FCS, the switch or NIC quietly drops the damaged frame.',
        ],
      },
      {
        heading: 'Static vs. Dynamic Routing & TTL',
        paragraphs: [
          'Small networks can use manual Static Routes, while large ISP networks use Dynamic Routing Protocols (like OSPF or BGP) to adapt automatically when links break. Every IP packet carries a Time-To-Live (TTL) hop counter that decreases by 1 at every router so lost packets never loop forever.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Reliability & Routing Mechanisms',
      headers: ['Mechanism', 'Layer', 'Job'],
      rows: [
        ['FCS / CRC Trailer', 'Layer 2', 'Detects corrupted frame bits and discards bad frames'],
        ['IP TTL (Time to Live)', 'Layer 3', 'Prevents infinite routing loops (drops packet at TTL=0)'],
        ['OSPF / BGP', 'Layer 3', 'Dynamic routing protocols choosing best paths'],
      ],
    },
    walkthroughTitle: 'Walkthrough: How tracert Exploits TTL',
    walkthroughSteps: [
      'tracert sends a probe packet with TTL = 1 -> First router drops it and replies "Time Exceeded" (revealing Hop 1!).',
      'Next probe uses TTL = 2 -> Reveals Hop 2, continuing step-by-step all the way to the destination server.',
    ],
    commonMistakes: [
      'Confusing IP TTL (maximum router hops before drop) with DNS TTL (cache seconds before re-querying).',
    ],
  },

  'les-6-1': {
    overview:
      'Everything you post, tag, comment, search, or share leaves a persistent digital footprint—requiring deliberate privacy settings and restraint before hitting Publish.',
    sections: [
      {
        heading: 'Active vs. Passive Digital Footprints',
        paragraphs: [
          'Your Active Footprint comes from deliberate posts: public Facebook photos, TikTok clips, forum replies, and comments. Even deleted posts may survive indefinitely in screenshots, cached search indexes, or re-shares.',
          'Your Passive Footprint forms silently behind the scenes via browser tracking cookies, app location history, ad telemetry, and IP metadata.',
        ],
      },
      {
        heading: 'Protecting Personal PII & Campus Privacy',
        paragraphs: [
          'Never post photos showing your DOrSU ID barcode, home address, government IDs, travel boarding passes, or class schedules publicly. Scammers stitch public birthdate + school details together for identity theft and convincing phishing.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Digital Footprint Breakdown',
      headers: ['Type', 'Examples', 'How to Manage'],
      rows: [
        ['Active Footprint', 'Photos, public comments, bios, shared docs', 'Think before posting; set friends-only privacy'],
        ['Passive Footprint', 'Ad trackers, GPS tags, login IP history', 'Turn off unneeded app location & strip photo EXIF'],
      ],
    },
    walkthroughTitle: 'Walkthrough: 2-Minute Social Privacy Audit',
    walkthroughSteps: [
      'Open your social account Privacy Settings and switch past public posts to Friends Only.',
      'Enable Tag Review so random tags do not land on your public timeline automatically.',
      'Search your full name in an incognito browser tab to check what employers or strangers see.',
    ],
    commonMistakes: [
      'Thinking Private/Incognito browser mode hides you from your ISP or campus Wi-Fi router—Incognito only prevents saving local browser history on your own laptop.',
    ],
  },

  'les-6-2': {
    overview:
      'Strong unique passphrases combined with Two-Factor Authentication (2FA) stop over 99% of automated credential-stuffing and brute-force account takeovers.',
    sections: [
      {
        heading: 'Why Length Beats Weird Symbols & Password Reuse Fails',
        paragraphs: [
          'Short complex passwords like "P@ssw0rd1!" are guessed rapidly by password dictionaries, whereas a 16+ character passphrase like "MatiBay-Sunset-Canoe-48!" takes centuries to crack.',
          'Never reuse one password across sites! When an unrelated shopping app gets breached, attackers test leaked email+password pairs against banking, Gmail, and @dorsu.edu.ph accounts automatically (credential stuffing). A Password Manager generates and stores unique passwords safely.',
        ],
      },
      {
        heading: '2FA Hierarchy: Authenticator App vs. SMS',
        paragraphs: [
          'Always enable 2FA: Something You Know (password) + Something You Have (phone token/key) or Something You Are (biometric). Authenticator TOTP apps (like Google Authenticator / Microsoft Authenticator) or hardware FIDO keys resist SIM-swapping attacks much better than SMS text codes.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Authentication Strength Comparison',
      headers: ['Defense', 'Resistance to Attack'],
      rows: [
        ['Password only (reused)', 'Very Weak — fails immediately on data breaches'],
        ['Unique 16+ char Password + SMS 2FA', 'Strong — vulnerable only to rare SIM swap'],
        ['Unique Password + Authenticator App / Passkey', 'Very Strong — blocks remote phishing/stuffing'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Securing Your Campus Email Today',
    walkthroughSteps: [
      'Generate a unique 16+ character passphrase saved inside your password manager.',
      'Enable Authenticator App 2FA and store backup recovery codes offline in a safe place.',
    ],
    commonMistakes: [
      'Changing only one digit at the end of a reused password (e.g., "...2024" -> "...2025") across portals.',
    ],
  },

  'les-6-3': {
    overview:
      'Malware—Viruses, Worms, Trojans, Ransomware, Spyware, and Adware—exploits human clicks or unpatched software to steal data, hijack files, or turn PCs into bots.',
    sections: [
      {
        heading: 'How Major Malware Families Differ',
        paragraphs: [
          'A Virus latches onto a legitimate host program or Office macro and waits for a human to run it. A Worm spreads silently across networks by exploiting unpatched software vulnerabilities without needing any user click.',
          'A Trojan disguises itself as useful software—like a fake "free PDF converter" or cracked game installer—to sneak malicious payloads inside. Ransomware encrypts every personal document and demands crypto payment, while Spyware/Keyloggers quietly record banking keystrokes.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Malware Types Summary',
      headers: ['Type', 'How It Spreads / Acts', 'Main Damage'],
      rows: [
        ['Virus', 'Attaches to host files; needs human run', 'Corrupts files & spreads via infected USB/files'],
        ['Worm', 'Self-propagates across network ports', 'Congests LANs & infects unpatched PCs automatically'],
        ['Trojan', 'Disguised as cracked game or utility', 'Installs secret backdoors & stealers'],
        ['Ransomware', 'Encrypts thesis/docs & locks drives', 'Extorts payment (offline backups defeat it!)'],
        ['Spyware / Keylogger', 'Hides silently capturing screens/keys', 'Steals passwords, OTPs & GCash/bank logins'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why Offline Backups Beat Ransomware',
    walkthroughSteps: [
      'A student keeps 3 copies of their thesis: PC SSD + Cloud + an external USB drive kept UNPLUGGED between weekly backups.',
      'If ransomware encrypts the PC, wiping Windows and restoring from the unplugged drive recovers 100% of files with zero ransom paid.',
    ],
    commonMistakes: [
      'Installing cracked activator tools ("KMSpico" / fake cracks) — the #1 way college students accidentally install Trojan infostealers.',
    ],
  },

  'les-6-4': {
    overview:
      'Phishing and social engineering bypass technical firewalls by manipulating human urgency, fear, or greed—using fake login pages, smishing texts, and urgent OTP scams.',
    sections: [
      {
        heading: 'Inspecting Sender Domains & URLs Carefully',
        paragraphs: [
          'Attackers spoof trusted brands like banks, couriers, or university IT using lookalike domains: notice how `portal-dorsu.verify-login.com` is NOT `dorsu.edu.ph`! The real root domain sits immediately before the first single `/` slash.',
          'In the Philippines, Smishing (SMS phishing links claiming GCash freeze, parcel fee, or bank verification) and Vishing (voice calls asking you to read your 6-digit OTP aloud) remain top threats.',
        ],
        bulletPoints: [
          'Red Flag 1: False urgency ("Your account will be suspended in 2 hours!").',
          'Red Flag 2: Mismatched reply-to or spoofed lookalike URLs (e.g., gca5h-help.com).',
          'Red Flag 3: Anyone asking for your password, MPIN, or 6-digit OTP—no real bank or admin ever needs your OTP.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Social Engineering Attack Vectors',
      headers: ['Attack', 'Channel', 'Typical Hook'],
      rows: [
        ['Email Phishing / Spear Phishing', 'Email', '"DOrSU account quota full — click to verify password"'],
        ['Smishing', 'SMS Text', '"Package held at Mati hub / Bank account locked" link'],
        ['Vishing', 'Phone Call', 'Caller posing as bank security asking for your OTP'],
        ['Pretexting / Baiting', 'Chat / USB drop', 'Fake HR survey or unattended "Salary" USB stick'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Checking a Suspicious Link Safely',
    walkthroughSteps: [
      'Hover over the button without clicking to inspect the true destination URL.',
      'Read from right to left before the first `/`: `login.dorsu.edu.ph.fake-site.net` goes to `fake-site.net`!',
      'Close the message and navigate manually by typing the official address yourself.',
    ],
    commonMistakes: [
      'Clicking links inside urgent SMS alerts instead of opening your official banking or university app directly.',
    ],
  },

  'les-6-5': {
    overview:
      'Open café, mall, and airport Wi-Fi hotspots let nearby attackers inspect unencrypted signals or launch "Evil Twin" lookalike routers unless you take clear precautions.',
    sections: [
      {
        heading: 'Public Wi-Fi Threats: Sniffing & Evil Twin Hotspots',
        paragraphs: [
          'Because wireless radio waves broadcast through open air, anyone sitting nearby can capture unencrypted packets—or set up a laptop broadcasting a fake hotspot named "Free_Campus_WiFi" (Evil Twin attack) to intercept logins.',
        ],
        bulletPoints: [
          'Turn OFF Auto-Connect to open Wi-Fi networks in phone & laptop settings.',
          'Verify strictly for HTTPS (padlock) on every site—never log into banking over plain HTTP.',
          'Disable File Sharing / AirDrop to Everyone and keep your OS Firewall turned ON on public networks.',
          'For sensitive work on public hotspots, use mobile hotspot data or a trusted encrypted VPN.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Home Wi-Fi Security vs. Public Wi-Fi Habits',
      headers: ['Context', 'Required Protection'],
      rows: [
        ['Home / Office Router', 'Use WPA2-AES or WPA3, change default admin password, disable WPS'],
        ['Public Café / Airport', 'Verify HTTPS, enable VPN/mobile hotspot for banking, disable file sharing'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Safe Coffee-Shop Study Session',
    walkthroughSteps: [
      'Confirm the exact official Wi-Fi SSID name with staff rather than picking "Free Fast WiFi".',
      'Set Windows/macOS network profile to "Public Network" (turns off discovery & tightens firewall).',
      'Switch to your smartphone’s 4G/5G personal hotspot before logging into banking or grade portals.',
    ],
    commonMistakes: [
      'Using legacy WEP or open guest hotspots without HTTPS/VPN when handling sensitive accounts.',
    ],
  },

  'les-6-6': {
    overview:
      'Device defense layers automatic OS updates, built-in firewalls, antivirus protection, full-disk encryption, and the 3-2-1 backup strategy so hardware theft or bugs never ruin your semester.',
    sections: [
      {
        heading: 'Patching, Least Privilege & Backups',
        paragraphs: [
          'Most successful malware relies on known software vulnerabilities that vendors already patched weeks earlier. Keeping Windows/macOS, browsers, and phone apps updated closes those holes automatically.',
          'Follow the 3-2-1 Backup Rule for thesis files and portfolios: keep 3 copies of important work, across 2 different media types (e.g., laptop SSD + external drive), with 1 copy stored off-site or in the cloud.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Device Hardening Checklist',
      headers: ['Layer', 'Why It Matters'],
      rows: [
        ['Automatic OS & App Updates', 'Closes known zero-day/exploited security flaws quickly'],
        ['Standard User Account', 'Prevents silent malware installs vs. daily Admin mode'],
        ['Disk Encryption (BitLocker / FileVault)', 'Protects files if your laptop is stolen'],
        ['3-2-1 Backups', 'Recovers everything cleanly after hardware failure or ransomware'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Applying 3-2-1 to Your Capstone Project',
    walkthroughSteps: [
      'Copy 1 (Primary): Active project folder on your laptop SSD.',
      'Copy 2 (Local Backup): Copied weekly to an external USB HDD stored separately.',
      'Copy 3 (Off-site): Synced automatically to encrypted cloud storage / Git repository.',
    ],
    commonMistakes: [
      'Leaving an external backup drive plugged in permanently—if ransomware hits your laptop, it encrypts connected USB drives too!',
    ],
  },

  'les-6-7': {
    overview:
      'Encryption scrambles readable plaintext into unreadable ciphertext using mathematical keys—powering HTTPS website security (TLS) and encrypted VPN tunnels.',
    sections: [
      {
        heading: 'Encryption Fundamentals & HTTPS (TLS)',
        paragraphs: [
          'When you visit an HTTPS URL (port 443), your browser verifies the server’s digital certificate signed by a trusted Certificate Authority (CA), then negotiates an encrypted TLS session.',
          'Even if someone intercepts packets over public Wi-Fi, they see scrambled ciphertext—your passwords, form submissions, and cookies remain private and tamper-proof.',
        ],
      },
      {
        heading: 'What a VPN Protects (and What It Does Not)',
        paragraphs: [
          'A VPN creates an encrypted tunnel from your device to a remote VPN server—hiding your browsing contents from your local Wi-Fi operator and local ISP. However, a VPN does NOT protect you if you willingly log into a phishing site or download a Trojan!',
        ],
      },
    ],
    comparisonTable: {
      title: 'HTTP vs. HTTPS vs. VPN',
      headers: ['Tool', 'Protects Content From'],
      rows: [
        ['Plain HTTP (Port 80)', 'Nobody — anyone on the Wi-Fi or ISP path can read passwords'],
        ['HTTPS / TLS (Port 443)', 'Eavesdroppers & tampering between your browser and the site'],
        ['VPN Tunnel', 'Local Wi-Fi snooping & ISP inspection across all apps'],
      ],
    },
    walkthroughTitle: 'Walkthrough: What the Browser Padlock Really Guarantees',
    walkthroughSteps: [
      'HTTPS proves your connection to THAT domain is encrypted—but attackers can also get HTTPS certificates for fake domains like `dorsu-verify.xyz`!',
      'Always read the domain spelling FIRST, then confirm HTTPS.',
    ],
    commonMistakes: [
      'Assuming a green/closed padlock proves a website is trustworthy and official—scam phishing sites use HTTPS certificates too!',
    ],
  },

  'les-6-8': {
    overview:
      'Safe online browsing and shopping pair strict URL inspection with vetted app stores, browser anti-tracker hygiene, and protected digital payment methods.',
    sections: [
      {
        heading: 'Safe E-Commerce & Browser Hygiene',
        paragraphs: [
          'Before buying online or typing card details, confirm the exact merchant domain, inspect reviews outside the site itself, and prefer virtual cards, Cash on Delivery (COD), or protected payment apps rather than typing debit card PINs into random forms.',
          'Only install browser extensions and Android APKs from official vetted stores—sideloaded modded APKs frequently bundle adware or banking credential hijackers.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Safe vs. Risky Online Habits',
      headers: ['Safe Habit', 'Risky Habit'],
      rows: [
        ['Install from official Google Play / App Store', 'Downloading modded ".apk" files from random links'],
        ['Verify merchant URL + protected payment / COD', 'Paying via direct bank transfer to unverified FB pages'],
        ['Keep minimal trusted browser extensions', 'Installing dozens of free coupon/video downloaders'],
      ],
    },
    walkthroughTitle: 'Walkthrough: 3-Point Check Before Online Checkout',
    walkthroughSteps: [
      'Verify exact official domain spelling and valid HTTPS.',
      'Check if the seller profile/reviews look genuine or stolen.',
      'Use protected in-platform checkout rather than sending money outside the marketplace.',
    ],
    commonMistakes: [
      'Moving a marketplace chat onto an external messaging app to pay outside buyer protection.',
    ],
  },

  'les-6-9': {
    overview:
      'Digital citizenship means communicating with respect (netiquette), protecting others’ consent before posting photos, and standing firmly against online harassment and cyberbullying.',
    sections: [
      {
        heading: 'Respectful Collaboration & Anti-Cyberbullying',
        paragraphs: [
          'Without facial expressions or vocal tone, quick text messages easily sound harsher than intended. Good netiquette reads before sending, avoids typing in ALL CAPS, credits original creators, and keeps private group chats out of public timelines.',
          'Cyberbullying includes targeted insults, spreading altered memes or private rumors, doxxing (publishing private addresses/phone numbers), and non-consensual sharing of private photos.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Responding to Online Harassment',
      headers: ['Step', 'Action'],
      rows: [
        ['1. Do Not Escalate', 'Avoid retaliatory insults that fuel harassment'],
        ['2. Capture Evidence', 'Screenshot messages, timestamps, profile URLs & IDs immediately'],
        ['3. Block & Mute', 'Use platform safety controls to cut off contact'],
        ['4. Report', 'Escalate to DOrSU Guidance/OSA or authorities if threats persist'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Preserving Evidence Properly',
    walkthroughSteps: [
      'Take uncropped screenshots showing the sender’s username/profile link, date, and full message.',
      'Save the page URL before blocking, since blocking hides past messages cleanly.',
    ],
    commonMistakes: [
      'Resharing or commenting on a humiliating post even to defend a friend—engagement algorithms boost harmful posts to wider feeds.',
    ],
  },

  'les-6-10': {
    overview:
      'The Philippines enforces strict digital protection laws—most importantly RA 10175 (Cybercrime Prevention Act), RA 10173 (Data Privacy Act), RA 10627 (Anti-Bullying Act), and RA 9995 (Anti-Photo and Video Voyeurism Act)—alongside dedicated reporting channels.',
    sections: [
      {
        heading: 'Key Philippine Cyber & Privacy Laws',
        paragraphs: [
          'Every student and future IT professional in the Philippines operates under clear statutory responsibilities:',
        ],
        bulletPoints: [
          'RA 10175 (Cybercrime Prevention Act of 2012): Penalizes illegal access (hacking), data interference, computer-related fraud/phishing, identity theft, and cyberlibel.',
          'RA 10173 (Data Privacy Act of 2012): Protects personal & sensitive information; requires consent, security safeguards, and breach reporting overseen by the National Privacy Commission (NPC).',
          'RA 9995 (Anti-Photo and Video Voyeurism Act): Criminalizes taking, copying, or sharing intimate images/videos without explicit written consent.',
          'RA 10627 (Anti-Bullying Act): Requires schools to prevent and address student bullying including cyberbullying.',
        ],
      },
      {
        heading: 'Where to Report Cyber Incidents in the Philippines',
        paragraphs: [
          'Preserve screenshots, transaction receipts, headers, and URLs immediately—never delete evidence before filing. Contact DOrSU Student Affairs / Guidance Office for campus cases, PNP Anti-Cybercrime Group (PNP-ACG), NBI Cybercrime Division (NBI-CCD), or the National Privacy Commission (NPC) for data leaks.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Philippine Cyber Laws & Agencies',
      headers: ['Law / Agency', 'Scope'],
      rows: [
        ['RA 10175', 'Hacking, phishing, identity theft, cyberlibel (Cybercrime Act)'],
        ['RA 10173', 'Personal data protection & consent (Data Privacy Act)'],
        ['RA 9995', 'Non-consensual intimate photos/videos (strictly prohibited)'],
        ['PNP-ACG / NBI-CCD / NPC', 'Official Philippine cybercrime & privacy enforcement agencies'],
      ],
    },
    walkthroughTitle: 'Walkthrough: First 15 Minutes After a Cyber Incident',
    walkthroughSteps: [
      'Disconnect affected device or lock compromised financial accounts immediately.',
      'Capture uncropped screenshots of profiles, chats, emails, and transaction IDs.',
      'Report to campus IT/OSA and file formal reports with PNP-ACG or NBI Cybercrime Division.',
    ],
    commonMistakes: [
      'Deleting abusive messages or fake profiles out of anger before capturing uncropped screenshots and profile URLs for investigators.',
    ],
  },
};
