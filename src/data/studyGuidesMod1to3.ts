import type { LessonStudyGuide } from '../types';

export const STUDY_GUIDES_MOD_1_TO_3: Record<string, LessonStudyGuide> = {
  'les-1-1': {
    overview:
      'A computer network turns isolated phones, laptops, and servers into a shared system capable of moving files, streaming lessons, sharing hardware, and backing up university data in real time.',
    sections: [
      {
        heading: 'Why Networks Replaced Sneaker-Net',
        paragraphs: [
          'Before networks became common, transferring a document meant copying it onto a floppy disk or USB flash drive and physically walking it to another computer—often nicknamed "sneaker-net." That approach created conflicting file versions and spread malware easily across classrooms.',
          'By linking devices over copper cables, fiber optics, or Wi-Fi radio waves, a network lets users read and update shared files instantaneously from a single source of truth.',
        ],
        bulletPoints: [
          'Hardware sharing: One laser printer in the DOrSU CCS lab can serve 40 workstations.',
          'Internet sharing: One fiber broadband circuit powers every laptop and phone in a home or office.',
          'Centralized backups: Server administrators back up student grades once rather than visiting every desk.',
        ],
      },
      {
        heading: 'Everyday Contexts: Home, Campus & Workplace',
        paragraphs: [
          'At home, a single wireless router creates a small private network linking smartphones, smart TVs, and laptops. On campus, department switches link classrooms to the registrar portal, library catalog, and learning management servers.',
          'In workplaces such as hospitals, banks, and barangay halls, networks enforce user permissions and keep patient, customer, and public records synchronized across counters.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Network Environments Compared',
      headers: ['Setting', 'Typical Devices', 'Main Goal'],
      rows: [
        ['Home', 'Phones, smart TV, 1 router', 'Shared Wi-Fi & entertainment'],
        ['DOrSU Lab / School', '40+ PCs, switches, printer, portal server', 'Shared portals, printers, lab storage'],
        ['Enterprise / Clinic', 'Workstations, database servers, VoIP phones', 'High availability, backups, security'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Printing from a Lab PC',
    walkthroughSteps: [
      'A student clicks Print in the DOrSU lab browser.',
      'The workstation wraps the document into small network packets addressed to the shared lab printer IP.',
      'The classroom switch reads the destination address and sends those packets directly to the printer port.',
      'The printer reassembles the job and prints without anyone unplugging a USB cable.',
    ],
    commonMistakes: [
      'Thinking a network always requires the internet—two laptops connected to a switch form a valid local network even without internet access.',
      'Assuming wireless devices do not form a real network; Wi-Fi is simply a wireless link inside the network.',
    ],
  },

  'les-1-2': {
    overview:
      'Every computer network—from a 2-phone hotspot to the DOrSU campus backbone—is built from the same four building blocks: nodes, hosts, communication links, and client/server roles.',
    sections: [
      {
        heading: 'Nodes vs. Hosts',
        paragraphs: [
          'In networking terminology, a node is ANY device connected to a network that can send, receive, or forward traffic. That includes switches, routers, printers, access points, laptops, and servers.',
          'A host is a narrower term: an endpoint node assigned a logical IP address that originates or consumes user traffic—like a student laptop, web server, or smartphone. A basic Layer-2 switch is a node, not a host, because it forwards traffic rather than browsing the web.',
        ],
        bulletPoints: [
          'Every host is a node, but not every node (such as a basic switch or repeater) is a host.',
          'Communication links connect interfaces via copper UTP, glass optical fiber, or Wi-Fi radio waves.',
        ],
      },
      {
        heading: 'Clients and Servers Work Together',
        paragraphs: [
          'Communication usually follows a request-and-reply pattern. A client (such as Chrome on your phone) opens a connection and asks for a file or login check. A server runs software listening continuously on a specific port to reply with that resource.',
          'One physical machine can switch roles: your laptop acts as a client when opening a portal, and acts as a server if you share a local folder with classmates.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Core Building Blocks',
      headers: ['Part', 'Definition', 'Examples'],
      rows: [
        ['Node', 'Any device attached to a network', 'PC, Switch, Router, Printer'],
        ['Host', 'Endpoint node with an IP address', 'Student Laptop, Portal Server, Phone'],
        ['Link', 'Pathway carrying signals between ports', 'Cat6 UTP Cable, Fiber Strand, Wi-Fi'],
        ['Client / Server', 'Requester vs. resource provider', 'Web Browser / DOrSU Portal Server'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Checking Your Grade Online',
    walkthroughSteps: [
      'Your laptop (client host) sends an HTTPS request over the Wi-Fi link to the classroom access point (node).',
      'The campus switch and router (nodes) forward the packets to the portal server (server host).',
      'The portal server queries the student database and returns your grades back over the links.',
    ],
    commonMistakes: [
      'Using "node" and "host" interchangeably—remember switches and repeaters are nodes, while endpoints with IP addresses are hosts.',
      'Forgetting that "server" refers to software/role too, not only big rack-mounted hardware.',
    ],
  },

  'les-1-3': {
    overview:
      'Networks organize control in one of two ways: a Client-Server model with a dedicated central server, or a Peer-to-Peer (P2P) model where equal devices share directly.',
    sections: [
      {
        heading: 'Client-Server Model: Built for Scale & Security',
        paragraphs: [
          'In a client-server network, dedicated servers enforce usernames, passwords, file permissions, and automatic nightly backups. Clients only authenticate and access authorized data.',
          'Because management is centralized, IT staff can update antivirus rules or reset a forgotten password for 1,000 students from a single console.',
        ],
      },
      {
        heading: 'Peer-to-Peer (P2P): Simple for Tiny Groups',
        paragraphs: [
          'In a P2P workgroup, there is no central server. Each computer manages its own local accounts and shares folders directly with nearby peers. Setup costs nearly zero.',
          'However, P2P breaks down quickly past ~10 computers: users must remember separate passwords on each PC, files live scattered across desks, and backups become chaotic.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Client-Server vs. Peer-to-Peer',
      headers: ['Feature', 'Client-Server', 'Peer-to-Peer (P2P)'],
      rows: [
        ['Administration', 'Centralized IT control', 'Decentralized (each user)'],
        ['Security & Backups', 'Strong central policies & backups', 'Weak & scattered across PCs'],
        ['Upfront Cost', 'Higher (dedicated server)', 'Low (uses existing PCs)'],
        ['Best Fit', 'Schools, banks, offices (10–10,000+)', 'Small home or 2–8 PC workgroup'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Picking a Model for Two Scenarios',
    walkthroughSteps: [
      'Scenario A: Two classmates transferring a 4 GB video project over a short Ethernet cable -> P2P shared folder is fastest.',
      'Scenario B: DOrSU Computer Lab storing exam files, grading sheets, and student logins -> Client-Server prevents tampering and protects backups.',
    ],
    commonMistakes: [
      'Thinking P2P has zero servers—in P2P each computer briefly acts as both client and server simultaneously.',
      'Assuming Client-Server has no weakness: if the central server crashes without redundancy, it becomes a single point of failure.',
    ],
  },

  'les-1-4': {
    overview:
      'Every photo, voice call, and web page reduces down to binary bits (0s and 1s). Understanding bits vs. bytes and analog vs. digital signals clears up ISP speed confusion immediately.',
    sections: [
      {
        heading: 'Bits (b) vs. Bytes (B)',
        paragraphs: [
          'A bit (lowercase b) is a single binary digit: either 0 or 1. Network interfaces transmit serial streams of bits, which is why broadband plans and switch ports are rated in Mbps or Gbps.',
          'A byte (uppercase B) groups 8 bits together—just enough to encode one ASCII character such as "A". Operating systems and file browsers measure storage and downloads in bytes (KB, MB, GB).',
        ],
        bulletPoints: [
          'Rule of thumb: 1 Byte = 8 bits.',
          'To convert Mbps to maximum MB/s download speed, divide by 8 (e.g., 100 Mbps ÷ 8 = 12.5 MB/s).',
        ],
      },
      {
        heading: 'Why Networks Prefer Digital Over Analog',
        paragraphs: [
          'Analog signals vary smoothly in voltage or radio frequency like sound waves. Any electrical noise picked up along a long wire distorts the original shape permanently.',
          'Digital signals use two clean voltage or light states representing 0 and 1. Even if a cable adds minor noise, a switch or repeater can easily recognize whether a pulse is closer to 0 or 1 and regenerate a crisp signal.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Quick Bit-to-Byte Cheat Sheet',
      headers: ['Plan / Link Speed', 'Bits per Second', 'Max File Transfer (÷ 8)'],
      rows: [
        ['8 Mbps', '8,000,000 bps', '1 MB/s'],
        ['40 Mbps', '40,000,000 bps', '5 MB/s'],
        ['80 Mbps', '80,000,000 bps', '10 MB/s'],
        ['1 Gbps', '1,000,000,000 bps', '125 MB/s'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Estimating Download Time',
    walkthroughSteps: [
      'Your campus Wi-Fi tests at 40 Mbps and you want to download an 80 MB Linux ISO.',
      'Convert Mbps to MB/s: 40 Mbps ÷ 8 = 5 MB/s.',
      'Divide file size by rate: 80 MB ÷ 5 MB/s = ~16 seconds minimum.',
    ],
    commonMistakes: [
      'Confusing "MB" (megabytes) with "Mb" (megabits)—capitalization changes the value by a factor of 8.',
      'Thinking a 100 Mbps fiber plan downloads at 100 MB per second (it downloads at ~12.5 MB/s).',
    ],
  },

  'les-1-5': {
    overview:
      'An IP address acts like a mailing address for a host on a network so routers know where to deliver packets locally and across the globe.',
    sections: [
      {
        heading: 'IPv4 vs. IPv6 Addressing',
        paragraphs: [
          'IPv4 uses 32 bits written as four decimal numbers separated by dots (0–255 each), such as 192.168.1.25. With ~4.3 billion total combinations, global IPv4 addresses eventually ran short.',
          'IPv6 solves exhaustion using 128 bits written in hexadecimal groups separated by colons (e.g., 2001:0db8:85a3::8a2e:0370:7334), providing trillions of addresses for every device on Earth.',
        ],
      },
      {
        heading: 'Private vs. Public IP Addresses',
        paragraphs: [
          'Private IP addresses are reserved strictly for internal LANs behind a router—they cannot be routed across the public internet. Thousands of homes and campuses can safely reuse 192.168.1.x internally without colliding.',
          'Your ISP assigns ONE Public IP to the WAN side of your router. Network Address Translation (NAT) translates internal private IPs to that public IP whenever traffic leaves for the internet.',
        ],
        bulletPoints: [
          'Class A Private: 10.0.0.0 – 10.255.255.255 (large campuses & enterprises)',
          'Class B Private: 172.16.0.0 – 172.31.255.255 (medium networks & Docker/VM labs)',
          'Class C Private: 192.168.0.0 – 192.168.255.255 (home routers & small labs)',
          'Loopback test address: 127.0.0.1 (tests your own device TCP/IP stack)',
        ],
      },
    ],
    comparisonTable: {
      title: 'IPv4 vs. IPv6 Quick Reference',
      headers: ['Feature', 'IPv4', 'IPv6'],
      rows: [
        ['Length', '32 bits (4 octets)', '128 bits (8 hex hextets)'],
        ['Format', 'Dotted decimal (192.168.1.10)', 'Colon hex (2001:db8::1)'],
        ['Address Pool', '~4.3 billion', '~3.4 × 10^38 (virtually unlimited)'],
        ['Needs NAT?', 'Yes (to save public IPs)', 'No (end-to-end public space)'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Spotting Private vs. Public IPs',
    walkthroughSteps: [
      'Check if an IP falls in 10.x.x.x, 172.16–31.x.x, or 192.168.x.x -> If yes, it is Private.',
      'Look at 172.20.5.4 -> Between 172.16 and 172.31, so Private.',
      'Look at 8.8.8.8 (Google DNS) -> Outside all private ranges, so Public.',
    ],
    commonMistakes: [
      'Thinking 172.35.1.1 is private—only 172.16.0.0 through 172.31.255.255 is private!',
      'Using numbers above 255 in an IPv4 octet (each 8-bit octet maxes out at 255).',
    ],
  },

  'les-1-6': {
    overview:
      'While IP addresses change as your laptop moves between Wi-Fi networks, a MAC address identifies your physical network chip permanently inside a LAN, and Port numbers route traffic to the right app.',
    sections: [
      {
        heading: 'Physical MAC Address vs. Logical IP Address',
        paragraphs: [
          'Every Ethernet NIC and Wi-Fi chip leaves the factory with a burned-in 48-bit MAC address written as 6 hexadecimal pairs (e.g., 00:1A:2B:3C:4D:5E). Switches rely on MAC addresses to decide which physical cable port receives each frame.',
          'Think of your MAC address like a serial number or fingerprint that travels with the hardware, while an IP address acts like your current classroom seat or mailing address that changes whenever you connect somewhere new.',
        ],
      },
      {
        heading: 'Ports Route Packets to Specific Apps',
        paragraphs: [
          'A single server IP can host a website, an email service, and a file share at the same time. Port numbers (0–65535) tell the operating system which program should receive arriving traffic.',
          'Well-known ports 0–1023 identify standard services automatically without you needing to type them in a browser.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Must-Know Port Numbers',
      headers: ['Port', 'Protocol', 'Purpose'],
      rows: [
        ['20 / 21', 'FTP', 'File transfers (control & data)'],
        ['22', 'SSH', 'Encrypted remote terminal login'],
        ['25', 'SMTP', 'Sending outgoing email'],
        ['53', 'DNS', 'Translating domain names to IPs'],
        ['80', 'HTTP', 'Unencrypted web traffic'],
        ['443', 'HTTPS', 'Encrypted web traffic (TLS)'],
      ],
    },
    walkthroughTitle: 'Walkthrough: One Server, Two Services',
    walkthroughSteps: [
      'A DOrSU server at 10.10.1.50 runs both a web portal and SSH remote admin.',
      'Student browser connects to 10.10.1.50:443 -> OS hands packets to the HTTPS web service.',
      'IT Admin connects to 10.10.1.50:22 -> OS hands packets to the encrypted SSH daemon.',
    ],
    commonMistakes: [
      'Confusing MAC addresses (Layer 2 local hardware hex) with IP addresses (Layer 3 logical dotted decimal).',
      'Mixing up Port 80 (HTTP plaintext) and Port 443 (HTTPS encrypted).',
    ],
  },

  'les-1-7': {
    overview:
      'Network protocols are shared sets of rules that let Windows PCs, Android phones, Linux servers, and routers speak the exact same language without errors.',
    sections: [
      {
        heading: 'Application & Naming Protocols',
        paragraphs: [
          'HTTP and HTTPS govern how browsers fetch web pages; HTTPS wraps HTTP inside encryption so campus logins stay private. DNS translates human names like dorsu.edu.ph into numeric IP addresses.',
          'DHCP removes manual typing by automatically handing new devices an IP address, subnet mask, default gateway, and DNS server the instant they join a Wi-Fi network. SMTP sends outbound email, while FTP transfers files.',
        ],
      },
      {
        heading: 'Transport Rules: TCP vs. UDP (Intro)',
        paragraphs: [
          'TCP acts like certified registered mail: it checks every packet with sequence numbers and acknowledgments, resending anything dropped so files and web pages arrive 100% intact.',
          'UDP skips acknowledgments to send packets with minimal delay—perfect for live video calls, VoIP voice, and fast online gaming where stale packets should be skipped rather than pausing the stream.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Core Internet Protocols Summary',
      headers: ['Protocol', 'Full Name', 'Role'],
      rows: [
        ['HTTP / HTTPS', 'Hypertext Transfer Protocol (Secure)', 'Loads web pages (HTTPS adds encryption)'],
        ['DNS', 'Domain Name System', 'Converts domain names to IP addresses'],
        ['DHCP', 'Dynamic Host Config Protocol', 'Auto-assigns IP, mask, gateway, DNS'],
        ['SMTP / FTP', 'Mail / File Transfer Protocol', 'Sends email / transfers bulk files'],
        ['TCP / UDP', 'Transmission Control / User Datagram', 'Reliable delivery (TCP) vs low-latency stream (UDP)'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Opening a New Website',
    walkthroughSteps: [
      'DHCP already gave your phone a local IP and DNS server address when you joined Wi-Fi.',
      'DNS looks up dorsu.edu.ph and returns the server IP address.',
      'TCP establishes a reliable 3-way connection to port 443.',
      'HTTPS encrypts your GET request and displays the page securely.',
    ],
    commonMistakes: [
      'Confusing DHCP (gives you your IP config) with DNS (looks up domain names like google.com).',
      'Using SMTP when downloading email—SMTP sends mail out; IMAP or POP3 fetches incoming mail.',
    ],
  },

  'les-1-8': {
    overview:
      'Bandwidth, throughput, latency, and packets explain why a fast advertised fiber line can still feel sluggish during video calls or gaming.',
    sections: [
      {
        heading: 'Bandwidth vs. Throughput',
        paragraphs: [
          'Bandwidth is the theoretical maximum width of a communication pipe (such as a 100 Mbps fiber link)—like the speed limit and number of lanes on a highway.',
          'Throughput is the actual data speed measured in practice after accounting for Wi-Fi interference, router CPU load, packet headers, and other users sharing the same connection.',
        ],
      },
      {
        heading: 'Latency & Packets',
        paragraphs: [
          'Latency (measured in milliseconds via Ping) is the travel delay for a packet to reach a server and return. A link can have massive bandwidth yet feel laggy in games if latency exceeds 150 ms.',
          'Every file or video travels broken into small chunks called packets, each carrying a header (source/destination IP) and payload (actual data) so routers can route around busy links.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Performance Terms Side by Side',
      headers: ['Metric', 'Unit', 'What It Means'],
      rows: [
        ['Bandwidth', 'Mbps / Gbps', 'Maximum theoretical capacity of the link'],
        ['Throughput', 'Mbps', 'Actual usable data rate delivered right now'],
        ['Latency', 'ms (milliseconds)', 'Round-trip travel delay (lower is snappier)'],
        ['Packet', 'Bytes (~64–1500 B)', 'Small framed chunk of data with routing header'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Diagnosing Slow Gaming vs. Slow Downloads',
    walkthroughSteps: [
      'If Ping shows 220 ms latency on a 100 Mbps connection -> High latency makes real-time voice or gaming lag.',
      'If Ping is 15 ms but throughput drops to 3 Mbps -> Congestion or weak Wi-Fi is bottlenecking throughput.',
    ],
    commonMistakes: [
      'Assuming higher bandwidth automatically lowers ping latency—satellite links can have high Mbps alongside 600 ms latency.',
      'Expecting throughput to ever exceed raw bandwidth (throughput is always equal to or less than bandwidth).',
    ],
  },

  'les-2-1': {
    overview:
      'A Personal Area Network (PAN) links the personal gadgets right around your body—usually within 1 to 10 meters—without needing a campus switch or ISP.',
    sections: [
      {
        heading: 'Short-Range Personal Connectivity',
        paragraphs: [
          'PANs connect phones, wireless earbuds, smartwatches, styluses, Bluetooth keyboards, and portable phone hotspots for one person’s immediate workspace.',
          'Because power consumption must stay tiny so watch and earbud batteries last all day, PAN standards intentionally limit signal range to roughly 10 meters.',
        ],
        bulletPoints: [
          'Bluetooth / BLE: Earbuds, fitness bands, keyboards, wireless mice (~10 m).',
          'NFC (Near Field): Tap-to-pay cards and transit badges within 4 cm.',
          'USB Tethering / Phone Hotspot: Sharing mobile data with a nearby laptop.',
        ],
      },
    ],
    comparisonTable: {
      title: 'PAN Technologies',
      headers: ['Tech', 'Range', 'Typical Use'],
      rows: [
        ['Bluetooth', '~10 meters', 'Earbuds, speakers, wireless keyboard'],
        ['Bluetooth LE', '~10–30 meters', 'Smartwatch heart-rate & step sync'],
        ['NFC', '< 10 cm', 'Tap-to-pay cards, quick pairing'],
        ['Phone Hotspot', '~10 meters', 'Personal laptop internet while commuting'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Building a Commuter PAN',
    walkthroughSteps: [
      'Your smartwatch syncs notifications to your smartphone over Bluetooth Low Energy.',
      'Your wireless earbuds stream lecture audio from your phone at the same time.',
      'You turn on your phone’s USB/Wi-Fi hotspot to upload an assignment from your laptop.',
    ],
    commonMistakes: [
      'Classifying a school computer lab as a PAN—multiple shared desks across a room form a LAN, not a PAN.',
      'Forgetting that wired USB connections between a phone and laptop can also operate as a wired PAN link.',
    ],
  },

  'les-2-2': {
    overview:
      'A Local Area Network (LAN) connects computers, switches, printers, and servers inside a single room, home, or building at high speed and low cost.',
    sections: [
      {
        heading: 'Characteristics of a LAN',
        paragraphs: [
          'LANs cover small private property—from a boarding house up to a multi-story university building. Because the organization owns every cable and switch, LANs run at high speeds (1 Gbps to 10 Gbps) with latency under 1 ms.',
          'Devices inside a LAN connect directly via Cat5e/Cat6 Ethernet cables into managed or unmanaged switches so teams can share lab printers, local intranet portals, and NAS storage cleanly.',
        ],
      },
      {
        heading: 'Key Advantages of Wired LANs',
        paragraphs: [
          'Unlike cellular or Wi-Fi links that share airtime, each switched Ethernet cable provides a dedicated, full-duplex pathway immune to concrete wall attenuation or neighbor interference.',
        ],
        bulletPoints: [
          'Fastest consistent speed (1,000+ Mbps) per desk.',
          'Low packet loss and near-zero latency for lab exams and programming.',
          'Centralized management and firewall control over one building.',
        ],
      },
    ],
    comparisonTable: {
      title: 'LAN Specifications',
      headers: ['Attribute', 'Typical LAN Value'],
      rows: [
        ['Geographic Span', 'Single home, room, office, or campus building'],
        ['Speed', '100 Mbps to 10 Gbps (Ethernet)'],
        ['Max Copper Run', '100 meters per Cat5e/Cat6 cable segment'],
        ['Ownership', 'Private (school, company, or homeowner)'],
      ],
    },
    walkthroughTitle: 'Walkthrough: DOrSU Lab 3 Wired LAN',
    walkthroughSteps: [
      '35 student PCs connect via Cat6 straight-through cables into two 24-port Gigabit switches.',
      'Both switches uplink into the building aggregation switch and lab file server.',
      'Students copy large datasets from the local server at ~110 MB/s without using external ISP bandwidth.',
    ],
    commonMistakes: [
      'Confusing LAN with "Internet"—a classroom LAN still lets PCs talk and share printers even if the ISP fiber outside gets cut.',
      'Exceeding 100 meters on a single Cat6 copper cable run, which causes signal drop.',
    ],
  },

  'les-2-3': {
    overview:
      'A Wireless Local Area Network (WLAN) delivers local LAN access over Wi-Fi radio waves via Access Points so laptops and phones can roam freely.',
    sections: [
      {
        heading: 'How a WLAN Extends a Wired LAN',
        paragraphs: [
          'Behind almost every campus Wi-Fi network sits a wired Ethernet backbone. Ceiling-mounted Wireless Access Points (APs) plug into PoE switches via Cat6 cables and broadcast radio signals (SSIDs) to wireless clients.',
          'Roaming lets your smartphone move from the library to the cafeteria while smoothly handing off between access points without dropping your download.',
        ],
      },
      {
        heading: 'Wired LAN vs. WLAN Trade-offs',
        paragraphs: [
          'Wi-Fi wins on convenience and mobility—zero cables needed for tablets or smartphones. However, radio waves share airtime across all connected students and weaken through reinforced concrete.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Wired LAN vs. WLAN',
      headers: ['Factor', 'Wired LAN (Ethernet)', 'WLAN (Wi-Fi)'],
      rows: [
        ['Mobility', 'Fixed to wall jack', 'Roam anywhere in AP coverage'],
        ['Shared Medium', 'Dedicated cable per PC', 'Shared radio channel airtime'],
        ['Security Risk', 'Must physically plug in', 'Anyone in radio range can attempt access'],
        ['Best For', 'Servers, lab PCs, esports', 'Phones, laptops, tablets'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Roaming Across Campus WLAN',
    walkthroughSteps: [
      'Both Building A and Building B APs broadcast the same campus SSID.',
      'Each AP plugs into a campus PoE switch carrying both power and data over one Cat6 line.',
      'As you walk between hallways, your device switches to the stronger AP automatically.',
    ],
    commonMistakes: [
      'Thinking a WLAN works completely without cables—enterprise Access Points require wired Ethernet uplinks back to the switch.',
      'Leaving open Wi-Fi without WPA2/WPA3 encryption in shared public zones.',
    ],
  },

  'les-2-4': {
    overview:
      'A Metropolitan Area Network (MAN) interconnects multiple buildings and campuses across a single city or municipality at high speed—larger than a LAN, smaller than a nationwide WAN.',
    sections: [
      {
        heading: 'City-Scale Networking',
        paragraphs: [
          'When a university, city government, or hospital operates branches spread across Mati City or Davao City, linking each site with fiber optic rings creates a MAN.',
          'MANs typically span 5 km to 50 km and are operated either by municipal IT teams using leased dark fiber or by metro telecom carriers.',
        ],
        bulletPoints: [
          'Connects DOrSU Main Campus with extension campuses across the city.',
          'Connects City Hall, City Disaster Risk office, and public hospitals onto a unified municipal network.',
          'Powers synchronized city-wide CCTV traffic monitoring.',
        ],
      },
    ],
    comparisonTable: {
      title: 'LAN vs. MAN vs. WAN',
      headers: ['Type', 'Range', 'Example'],
      rows: [
        ['LAN', 'Up to ~1 km (building)', 'DOrSU CCS Computer Lab'],
        ['MAN', '5–50 km (city-wide)', 'Mati City Hall linking branch offices & campus'],
        ['WAN', '100+ km to global', 'Philippine banks / The Internet'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Linking Campus Extensions',
    walkthroughSteps: [
      'Campus A and Campus B are 12 km apart across town.',
      'A regional fiber ring connects both buildings’ core routers directly.',
      'Both campuses share one unified registrar database over the city MAN.',
    ],
    commonMistakes: [
      'Labeling a single multi-story building as a MAN (multiple floors in one campus compound remain a LAN/CAN; separate sites across town form a MAN).',
    ],
  },

  'les-2-5': {
    overview:
      'A Wide Area Network (WAN) connects distant LANs and MANs across provinces, countries, and oceans—and the Internet itself is the largest public WAN on Earth.',
    sections: [
      {
        heading: 'Crossing Long Distances with ISPs & Leased Lines',
        paragraphs: [
          'No single business or school owns miles of highway trenches or undersea cables between cities. Instead, organizations subscribe to Internet Service Providers (ISPs) or lease dedicated MPLS/fiber circuits.',
          'Routers sit at the edge of every local LAN to translate local addresses and choose long-distance WAN routes toward destination cities.',
        ],
      },
      {
        heading: 'The Internet: Network of Networks',
        paragraphs: [
          'The global Internet connects millions of private LANs, campus MANs, and regional ISPs through Tier-1 fiber backbones and subsea cables linking Mindanao, Manila, Singapore, Japan, and North America.',
        ],
      },
    ],
    comparisonTable: {
      title: 'WAN Technologies',
      headers: ['Connection', 'Typical Use', 'Speed / Latency'],
      rows: [
        ['Leased Fiber / MPLS', 'Bank branches across Mindanao & Luzon', 'Consistent, SLA-backed'],
        ['SD-WAN over Broadband', 'Connecting remote offices cheaply', 'Flexible, encrypted VPN overlay'],
        ['Public Internet', 'Global websites, cloud & email', 'Best-effort across global ISPs'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Mati to Manila Traffic',
    walkthroughSteps: [
      'A student submits an application from Mati City.',
      'The DOrSU edge router hands packets to the regional ISP fiber backbone.',
      'Packets cross Mindanao–Visayas–Luzon fiber hops to reach a Manila data center.',
    ],
    commonMistakes: [
      'Thinking "WAN" and "Internet" mean identical things—a bank can run a private corporate WAN between branches without exposing it on the public Internet.',
    ],
  },

  'les-2-6': {
    overview:
      'Topology describes both how cables are physically arranged on walls and racks (Physical Topology) and how data actually flows between devices (Logical Topology).',
    sections: [
      {
        heading: 'Physical vs. Logical Topology',
        paragraphs: [
          'Physical topology is the visible blueprint of wires and hardware on the floor. Logical topology traces the path packets actually travel inside the network.',
          'For example, Ethernet hubs wired physically like a Star actually operate logically like a Bus—every packet broadcasts to everyone.',
        ],
      },
      {
        heading: 'Bus, Ring, and Star Topologies',
        paragraphs: [
          'Bus topology shares one central coaxial backbone cable with terminators at each end; any single break halts the whole line. Ring topology passes a token around a closed loop from neighbor to neighbor.',
          'Star topology connects every PC with its own dedicated cable to a central Switch. If one student unplugs their PC cable, only that single seat goes offline while every other seat keeps working.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Classic Topologies Compared',
      headers: ['Topology', 'Cable Layout', 'Fault Tolerance'],
      rows: [
        ['Bus', 'One shared backbone line', 'Poor—1 break downs all PCs'],
        ['Ring', 'Closed loop, point-to-point', 'Moderate—dual rings survive 1 cut'],
        ['Star', 'All hosts plug into central Switch', 'Good—1 bad PC cable isolates only 1 seat'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why Star Won Modern Labs',
    walkthroughSteps: [
      'A lab technician replaces a frayed Cat6 patch cord at Seat 12 in a Star topology.',
      'Seats 1–11 and 13–40 never drop connection during the repair.',
      'Only failure of the central Switch itself impacts the whole room.',
    ],
    commonMistakes: [
      'Confusing Star topology with Bus topology—modern switched labs are Star topologies.',
      'Forgetting that Bus topology needed 50-ohm terminators on both ends to absorb signal reflections.',
    ],
  },

  'les-2-7': {
    overview:
      'Real campus and ISP networks combine multiple Stars into Hybrid Trees and add redundant Mesh links so a single broken switch or fiber cut never knocks a whole system offline.',
    sections: [
      {
        heading: 'Full Mesh vs. Partial Mesh',
        paragraphs: [
          'In a Full Mesh, every router links directly to every other router—giving maximum redundancy and multiple alternate paths if one fiber gets severed. The formula N×(N−1)/2 shows how quickly cable counts explode as nodes grow.',
          'Partial Mesh balances cost and reliability: critical core routers get multiple redundant links, while smaller edge branches connect with fewer paths.',
        ],
      },
      {
        heading: 'Tree & Hybrid Topologies',
        paragraphs: [
          'A Tree (Hierarchical) topology stacks Star LANs beneath central distribution and core switches—the standard pattern across multi-building campuses like DOrSU.',
          'Hybrid networks blend topologies together: wired Star computer labs, wireless WLAN hotspots, and a Partial Mesh ISP core.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Mesh, Tree & Hybrid',
      headers: ['Topology', 'Redundancy', 'Where Used'],
      rows: [
        ['Full Mesh', 'Highest (every node links all others)', 'Small core ISP / backbone routers'],
        ['Partial Mesh', 'High on critical links', 'Regional enterprise WANs'],
        ['Tree / Hybrid', 'Balanced & scalable', 'Universities, corporate buildings'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Calculating Mesh Links',
    walkthroughSteps: [
      'For 5 core routers in a Full Mesh: N×(N−1)/2 = 5×4/2 = 10 links.',
      'Adding a 6th router jumps to 6×5/2 = 15 links—showing why Partial Mesh saves budget at scale.',
    ],
    commonMistakes: [
      'Assuming a Full Mesh means wireless only—ISP fiber cores routinely use Partial or Full Mesh fiber rings.',
    ],
  },

  'les-2-8': {
    overview:
      'Modern organizations also build specialized networks—Storage Area Networks (SANs), Virtual Private Networks (VPNs), Campus Area Networks (CANs), and VLAN-isolated guest zones.',
    sections: [
      {
        heading: 'CAN, SAN, and VPN',
        paragraphs: [
          'A Campus Area Network (CAN) links academic buildings, libraries, and dorms across a single school compound. A Storage Area Network (SAN) gives data-center servers ultra-fast dedicated block storage over Fiber Channel or iSCSI.',
          'A Virtual Private Network (VPN) encrypts traffic inside a secure tunnel over the untrusted public internet so remote staff can safely reach private office servers.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Specialized Network Types',
      headers: ['Type', 'Full Name', 'Key Purpose'],
      rows: [
        ['CAN', 'Campus Area Network', 'Links multiple buildings on one university ground'],
        ['SAN', 'Storage Area Network', 'High-speed shared disk storage for servers'],
        ['VPN', 'Virtual Private Network', 'Encrypted private tunnel across public internet'],
        ['VLAN', 'Virtual LAN', 'Separates guest Wi-Fi from faculty/admin traffic on one switch'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Isolating Campus Guests Safely',
    walkthroughSteps: [
      'Students, Faculty, and Visitors share the same physical ceiling Access Points.',
      'VLANs tag Visitor Wi-Fi separately from the Faculty VLAN so guests cannot scan grade servers.',
    ],
    commonMistakes: [
      'Thinking a VPN boosts internet speed—encryption adds slight overhead, prioritizing privacy over raw speed.',
    ],
  },

  'les-3-1': {
    overview:
      'A Network Interface Card (NIC) translates computer memory bytes into electrical, light, or radio signals and carries the device’s unique MAC address.',
    sections: [
      {
        heading: 'Inside the NIC & Port LEDs',
        paragraphs: [
          'Every desktop motherboard, laptop, and server needs a NIC (wired RJ45 or wireless Wi-Fi adapter) to join a network. Wired Ethernet ports include two small LEDs right beside the RJ45 clip.',
          'A solid Green/Amber Link LED confirms electrical connection to the switch; a blinking Activity LED confirms frames are actively moving back and forth.',
        ],
      },
      {
        heading: 'Common Network Ports',
        paragraphs: [
          'Look closely at switch & router labels: LAN/Ethernet ports connect local wired devices via RJ45; WAN/Internet ports face the ISP modem; SFP/Fiber cages accept optical transceivers; and Console ports let engineers configure switches directly.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Port Types & LED Indicators',
      headers: ['Port / LED', 'Purpose'],
      rows: [
        ['RJ45 Ethernet', 'Standard 8-pin copper LAN port (100 Mbps / 1 Gbps)'],
        ['SFP / Optical', 'Fiber optic uplink between switches or buildings'],
        ['Console Port', 'Local CLI serial management port on routers/switches'],
        ['Solid + Blinking LED', 'Valid physical link + live packet traffic'],
      ],
    },
    walkthroughTitle: 'Walkthrough: 10-Second Cable Check',
    walkthroughSteps: [
      'A lab seat reports "No Network Cable Plugged In".',
      'Inspect the rear RJ45 port: if both LEDs stay dark, test or reseat the patch cord or check the wall jack.',
    ],
    commonMistakes: [
      'Trying to snap a smaller 4-pin RJ11 telephone plug into an 8-pin RJ45 Ethernet jack.',
    ],
  },

  'les-3-2': {
    overview:
      'Repeaters boost weak physical signals across long distances, while legacy Hubs blindly shout every incoming frame out of every single port.',
    sections: [
      {
        heading: 'Repeater: Regenerating Weak Signals',
        paragraphs: [
          'Electrical and optical signals fade (attenuate) over long cables. A Layer-1 Repeater receives faint incoming bits and amplifies/regenerates clean binary pulses so cables can stretch farther.',
        ],
      },
      {
        heading: 'Why Hubs Were Replaced by Switches',
        paragraphs: [
          'An Ethernet Hub acts like a multi-port repeater: it never reads MAC addresses. Every frame arriving on Port 1 gets broadcast out Ports 2, 3, and 4 simultaneously—creating constant collisions, shared bandwidth, and zero privacy.',
          'Modern networks replaced hubs completely with Switches.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Repeater vs. Hub vs. Switch',
      headers: ['Device', 'Layer', 'Behavior'],
      rows: [
        ['Repeater', 'Layer 1', 'Regenerates signal across 2 ports'],
        ['Hub', 'Layer 1', 'Broadcasts every frame to all ports (collisions)'],
        ['Switch', 'Layer 2', 'Reads MAC addresses; sends only to destination port'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Collisions on a Hub',
    walkthroughSteps: [
      'Two PCs connected to an old hub transmit at the exact same millisecond.',
      'Their electrical signals collide, forcing both PCs to back off and retransmit—cutting speed dramatically.',
    ],
    commonMistakes: [
      'Thinking a hub inspects MAC addresses—only switches learn MAC addresses.',
    ],
  },

  'les-3-3': {
    overview:
      'A Network Switch connects local devices inside a LAN and uses a dynamic MAC Address Table to forward frames straight to the exact destination port.',
    sections: [
      {
        heading: 'How a Switch Learns MAC Addresses',
        paragraphs: [
          'When powered on, a switch starts with an empty MAC table. As soon as PC-A on Port 1 sends a frame, the switch inspects the Source MAC address and records: "PC-A lives on Port 1."',
          'If the switch already knows where the Destination MAC lives, it unicasts the frame strictly out that single port—eliminating collisions and allowing simultaneous full-duplex transfers across every pair of ports.',
        ],
      },
      {
        heading: 'Managed vs. Unmanaged Switches',
        paragraphs: [
          'An unmanaged switch works plug-and-play right out of the box for homes or tiny labs. A managed switch adds VLAN segmentation, port security, QoS priority, and CLI/web monitoring for campus IT teams.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Switch Operation Summary',
      headers: ['Step', 'Action'],
      rows: [
        ['Learn', 'Records Source MAC + incoming port number in MAC Table'],
        ['Forward (Known)', 'Sends frame directly out the single matching destination port'],
        ['Flood (Unknown / Broadcast)', 'Sends frame out all other ports until target replies'],
      ],
    },
    walkthroughTitle: 'Walkthrough: 24-Port Classroom Switch',
    walkthroughSteps: [
      'PC-1 (Port 1) prints to Printer (Port 24).',
      'Switch sends frames strictly between Port 1 and Port 24—PCs on Ports 2–23 see zero traffic from that print job.',
    ],
    commonMistakes: [
      'Confusing a switch with a router—switches connect devices inside ONE LAN using MAC addresses; routers connect DIFFERENT networks using IP addresses.',
    ],
  },

  'les-3-4': {
    overview:
      'A Router is the intelligent traffic controller standing between different networks—reading destination IP addresses and consulting a Routing Table to reach the internet or another subnet.',
    sections: [
      {
        heading: 'Connecting Different Networks (Layer 3)',
        paragraphs: [
          'While a switch moves traffic inside a single room or subnet, a Router bridges separate networks: your private LAN (e.g., 192.168.1.0/24) on one side and your ISP’s WAN network on the other.',
          'Each host sets the Router’s LAN IP as its Default Gateway. Whenever your laptop sends packets to an external server, it hands them to the Router.',
        ],
      },
      {
        heading: 'Key Router Duties in Home & Campus Networks',
        paragraphs: [
          'Most home and small-office routers also act as DHCP Server (handing out private IPs), NAT translator (sharing one public IP), and basic Stateful Firewall.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Switch vs. Router',
      headers: ['Feature', 'Switch', 'Router'],
      rows: [
        ['Scope', 'Inside one local network (LAN)', 'Between different networks (LAN to WAN)'],
        ['Address Used', 'MAC Address (Layer 2)', 'IP Address (Layer 3)'],
        ['Decision Table', 'MAC Address Table', 'Routing Table'],
        ['Stops Broadcasts?', 'No (floods broadcast)', 'Yes (separates broadcast domains)'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Routing Outbound Packets',
    walkthroughSteps: [
      'Your laptop (192.168.1.20) requests 142.250.199.46.',
      'Since destination is outside 192.168.1.0/24, laptop sends the packet to Default Gateway 192.168.1.1.',
      'Router translates the private IP via NAT and forwards it out the WAN port toward the ISP.',
    ],
    commonMistakes: [
      'Plugging the ISP modem cable into a Router LAN port instead of the WAN/Internet port—which prevents NAT and routing from working.',
    ],
  },

  'les-3-5': {
    overview:
      'A Modem or Fiber ONT translates the ISP’s outside transmission medium (telephone DSL, coaxial cable, or laser light) into standard Ethernet frames your router understands.',
    sections: [
      {
        heading: 'Modem vs. ONT vs. Router',
        paragraphs: [
          'MODEM stands for Modulator-Demodulator. Older DSL and cable modems convert analog RF or phone waves into digital Ethernet bits.',
          'On modern Fiber-to-the-Home (FTTH) lines, an ONT (Optical Network Terminal) replaces the copper modem—converting infrared laser pulses from hair-thin glass fiber straight into an RJ45 Gigabit Ethernet link for your router.',
        ],
      },
      {
        heading: 'Bridge Mode on ISP Gateways',
        paragraphs: [
          'ISP-provided boxes often combine an ONT + Router + Wi-Fi AP in one case. If you add your own higher-performance router, putting the ISP box into Bridge Mode prevents "Double NAT" conflicts.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Modem / ONT vs. Router',
      headers: ['Device', 'Outside Input', 'Inside Output', 'Main Job'],
      rows: [
        ['DSL / Cable Modem', 'Phone line or Coax', 'RJ45 Ethernet', 'Modulate/demodulate ISP signal'],
        ['Fiber ONT', 'Optical fiber (PON)', 'RJ45 Ethernet', 'Convert light pulses to Ethernet'],
        ['Router', 'Ethernet from Modem/ONT', 'LAN + Wi-Fi', 'Assign DHCP IPs, NAT & route packets'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Standard Home Fiber Chain',
    walkthroughSteps: [
      'Street Fiber Drop -> Fiber Patch Cord -> ONT Optical Port.',
      'ONT LAN1 (Ethernet) -> Straight-through Cat6 -> Router WAN Port.',
      'Router LAN / Wi-Fi -> Student laptops and smartphones.',
    ],
    commonMistakes: [
      'Plugging a wall fiber optic patch cord directly into a laptop or standard RJ45 router—an ONT or SFP optic transceiver is always required first.',
    ],
  },

  'les-3-6': {
    overview:
      'Wireless Access Points (APs) plug into wired Ethernet to create strong new Wi-Fi cells, whereas wireless range extenders repeat weak signals—cutting available speed in half.',
    sections: [
      {
        heading: 'Access Point (Wired Backhaul)',
        paragraphs: [
          'A dedicated Access Point connects to your main router or PoE switch through an Ethernet cable. Because it uses a wired backhaul, clients near the AP enjoy full wireless speed without cutting airtime in half.',
        ],
      },
      {
        heading: 'Range Extender vs. Wi-Fi Mesh',
        paragraphs: [
          'A basic single-radio Extender catches weak Wi-Fi from your router and rebroadcasts it on the same radio channel—halving throughput and adding lag.',
          'Modern Mesh systems link satellite nodes together using dedicated backhaul radios (or wired Ethernet backhaul) and present a single seamless SSID.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Extending Wi-Fi Coverage',
      headers: ['Solution', 'Backhaul', 'Performance Impact'],
      rows: [
        ['Access Point (AP)', 'Cat6 Ethernet cable', 'Full speed, lowest latency (Recommended)'],
        ['Tri-Band Mesh', 'Dedicated wireless or wired', 'High speed + seamless roaming'],
        ['Single-Band Extender', 'Repeats same Wi-Fi channel', 'Cuts usable throughput roughly in half'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Fixing a Second-Floor Dead Zone',
    walkthroughSteps: [
      'Concrete floor slabs block 5 GHz Wi-Fi from the ground-floor router.',
      'Run one Cat6 Ethernet cable upstairs to an Access Point mounted centrally.',
      'Upstairs students now receive full-strength -48 dBm Wi-Fi with zero repeater penalty.',
    ],
    commonMistakes: [
      'Placing a wireless extender right inside the dead zone where it receives a terrible signal—repeaters must sit halfway where the router signal is still strong.',
    ],
  },

  'les-3-7': {
    overview:
      'Firewalls inspect and filter risky traffic by rules, Gateways connect dissimilar network environments or protocols, and Bridges join two separate LAN segments into one.',
    sections: [
      {
        heading: 'Firewalls: Stateful Traffic Gatekeepers',
        paragraphs: [
          'A Firewall sits between your trusted internal LAN and the untrusted public internet. It inspects IP addresses, port numbers, and active connection states—blocking unrequested incoming hackers while allowing replies to pages you opened.',
        ],
      },
      {
        heading: 'Gateways & Bridges',
        paragraphs: [
          'A Network Bridge connects two local segments at Layer 2 so they behave as one LAN. A Gateway serves as the translation door when leaving a local subnet (Default Gateway) or connecting completely different protocol architectures.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Security & Boundary Devices',
      headers: ['Device', 'Primary Function'],
      rows: [
        ['Firewall', 'Enforces Allow/Deny rules on ports, IPs, and applications'],
        ['Default Gateway', 'Exit router IP forwarding packets to outside networks'],
        ['Bridge', 'Joins two Layer-2 LAN segments together transparently'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Inbound Blocking',
    walkthroughSteps: [
      'An external scanner probes port 22 (SSH) on your campus router’s public IP.',
      'No matching outbound session or explicit allow rule exists -> Firewall drops the packet silently.',
    ],
    commonMistakes: [
      'Turning off host firewalls on laptops when joining unfamiliar public café Wi-Fi.',
    ],
  },

  'les-3-8': {
    overview:
      'Physical cables dictate distance, cost, and speed: Coaxial carries broadband TV, Twisted Pair UTP connects 100-meter office drops, and Fiber Optic carries Gigabit lasers across kilometers.',
    sections: [
      {
        heading: 'Twisted Pair (UTP vs. STP) Categories',
        paragraphs: [
          'Ethernet UTP cables twist copper pairs together so electromagnetic interference cancels out symmetrically. Shielded STP wraps foil around pairs inside noisy industrial rooms.',
          'Cat5e supports 1 Gbps up to 100 m; Cat6 handles 1 Gbps at 100 m and 10 Gbps up to 55 m; Cat6a handles full 10 Gbps across the entire 100-meter limit.',
        ],
      },
      {
        heading: 'Coaxial & Fiber Optic',
        paragraphs: [
          'Coaxial cable shields a thick central copper wire with braided mesh for cable TV and DOCSIS broadband. Fiber optic replaces electricity with light inside hair-thin glass strands—completely immune to lightning surges and electromagnetic interference.',
          'Single-mode fiber reaches tens of kilometers between cities/campuses; Multimode fiber links switches within a building up to a few hundred meters.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Cable Comparison Guide',
      headers: ['Cable', 'Max Distance', 'Speed', 'Best Use'],
      rows: [
        ['Cat5e UTP', '100 m', '1 Gbps', 'Standard office/home Ethernet'],
        ['Cat6 UTP', '100 m (55 m @ 10G)', '1–10 Gbps', 'Modern DOrSU lab drops'],
        ['Multimode Fiber', '300–550 m', '10–100 Gbps', 'Building switch uplinks'],
        ['Single-mode Fiber', '10–40+ km', '10–400 Gbps', 'ISP & city MAN/WAN links'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Choosing Building-to-Building Cable',
    walkthroughSteps: [
      'Two campus buildings stand 220 meters apart outdoors.',
      'Copper Cat6 maxes out at 100 m and risks lightning ground surge.',
      'Run armored Single-mode or Multimode Fiber Optic cable—fast, lightning-safe, and future-proof.',
    ],
    commonMistakes: [
      'Pulling indoor Cat6 copper cable outdoors between two separate buildings—distance >100 m fails and storm surges can fry switches.',
    ],
  },

  'les-3-9': {
    overview:
      'Terminating RJ45 connectors properly using the TIA/EIA-568B color code—and knowing straight-through vs. crossover vs. console pinouts—turns raw cable rolls into reliable links.',
    sections: [
      {
        heading: 'The TIA/EIA-568B 8-Pin Color Sequence',
        paragraphs: [
          'Hold the RJ45 plug with the copper gold pins facing you and the locking clip facing away. Left to right (Pins 1–8), T568B must follow this exact sequence:',
        ],
        bulletPoints: [
          'Pin 1: White/Orange · Pin 2: Orange (Transmit + / −)',
          'Pin 3: White/Green · Pin 4: Blue',
          'Pin 5: White/Blue · Pin 6: Green (Receive + / −)',
          'Pin 7: White/Brown · Pin 8: Brown',
        ],
      },
      {
        heading: 'Straight-Through vs. Crossover vs. Console',
        paragraphs: [
          'A Straight-Through cable wires T568B on both ends and connects UNLIKE devices (PC to Switch, Switch to Router). A Crossover cable swaps TX/RX pairs (T568A on one end, T568B on the other) to connect LIKE devices directly (PC to PC, older Switch to Switch).',
          'Even though modern Gigabit NICs support Auto-MDIX to detect polarity automatically, knowing Straight-Through vs. Crossover remains an essential foundational skill.',
        ],
      },
    ],
    comparisonTable: {
      title: 'Cable Pinout Quick Guide',
      headers: ['Cable Type', 'Ends', 'Used For'],
      rows: [
        ['Straight-Through', 'T568B ↔ T568B', 'PC ↔ Switch, Router ↔ Switch'],
        ['Crossover', 'T568A ↔ T568B', 'PC ↔ PC, Switch ↔ Switch (non-Auto-MDIX)'],
        ['Console (Rollover)', 'RJ45 ↔ Serial/USB', 'Direct CLI management of Cisco/campus hardware'],
      ],
    },
    walkthroughTitle: 'Walkthrough: Why Pins 4–5 Split Pin 3 & Pin 6',
    walkthroughSteps: [
      'Green pair wraps around the center Blue pair (Pins 3 and 6) instead of sitting side by side.',
      'This split keeps 100BASE-TX balanced differential pairs symmetrical and compatible with old center-pair telephones.',
    ],
    commonMistakes: [
      'Putting Solid Orange before White/Orange—always check White/Orange first at Pin 1!',
      'Not pushing the outer PVC cable jacket cleanly inside the RJ45 strain-relief crimp latch.',
    ],
  },

  'les-3-10': {
    overview:
      'In this capstone hands-on lab, you put all hardware concepts together—wiring an ONT modem, edge router, lab switch, PC, laptop, printer, and access point cleanly.',
    sections: [
      {
        heading: 'Correct Topology Order Matters',
        paragraphs: [
          'Never connect a classroom switch directly to an ISP ONT before passing through the Router! Every lab device must sit behind the Router’s LAN side so DHCP, NAT, and Firewall rules protect the entire room.',
        ],
        bulletPoints: [
          'ISP Fiber ONT (LAN) -> Router (WAN/Internet port)',
          'Router (LAN1) -> Core Lab Switch (Uplink port)',
          'Core Lab Switch -> Workstations, Lab Printer, and Wireless Access Point',
        ],
      },
    ],
    walkthroughTitle: 'Lab Pre-Check Steps',
    walkthroughSteps: [
      'Use Straight-Through UTP cables between Router, Switch, PC, Printer, and AP.',
      'Confirm the ONT connects strictly to the Router’s WAN port—never into the switch.',
      'Open Simulation Lab 3.10 to wire and verify every link.',
    ],
    commonMistakes: [
      'Creating a switching loop by plugging two ports of the same switch back into itself or wiring the ONT directly into the switch.',
    ],
  },
};
