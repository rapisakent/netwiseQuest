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

export const MODULE_1: Module = {
  id: 'mod-1',
  order: 1,
  title: 'Basic Networking Concepts',
  subtitle: 'Foundations, addresses, protocols & core terms',
  description: 'Understand how devices connect, how data moves in bits and packets, and the rules that keep every network running.',
  estimatedHours: '2.5 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLesson(
      'mod-1', 1, '1.1', 'What Is a Computer Network?',
      'Explain what a computer network is and identify everyday uses at home, school, and work.',
      10, 'network-overview',
      [
        {
          title: 'Connected Devices Sharing Resources',
          body: 'A computer network links two or more computing devices so they can exchange data and share resources. Instead of carrying files on a USB drive, devices communicate directly over cables or wireless signals.',
          visualType: 'network-overview',
          keyTerms: [
            { term: 'Computer Network', definition: 'Two or more connected devices that share data, printers, or internet access.' },
            { term: 'Resource Sharing', definition: 'Allowing multiple users to access one printer, file server, or internet line.' },
          ],
        },
        {
          title: 'Networks at Home and School',
          body: 'At home, phones, smart TVs, and laptops share one Wi-Fi router to browse and stream. On campus at DOrSU, hundreds of lab computers connect to shared library portals, printers, and grading systems.',
          visualType: 'lan-room',
          keyTerms: [
            { term: 'Campus Portal', definition: 'A shared local or web application students reach over the school network.' },
            { term: 'Shared Storage', definition: 'Centralized folders where teams save and edit files together.' },
          ],
        },
        {
          title: 'Networks in Business and Services',
          body: 'Hospitals, banks, and barangay offices rely on networks for real-time records, e-payments, and video calls. Reliable networking turns isolated computers into coordinated workplace tools.',
          visualType: 'nodes-links',
          keyTerms: [
            { term: 'Collaboration', definition: 'Working together in real time using cloud docs, email, and chat.' },
            { term: 'Availability', definition: 'Keeping network services reachable whenever staff or students need them.' },
          ],
        },
      ],
      'What Is a Computer Network?', 'https://www.youtube.com/watch?v=3QhU9jd03a0', '2:45',
      'A computer network connects devices like laptops, phones, and servers using wires or radio waves. At home it lets your family share one internet line and a printer; at school it connects classrooms to portals; at work it powers banking, clinics, and cloud collaboration.',
      {
        kind: 'match',
        prompt: 'Match each setting to its primary network use.',
        pairs: [
          { id: 'p1', left: 'Home Wi-Fi', right: 'Sharing one broadband line across phones and smart TVs' },
          { id: 'p2', left: 'DOrSU Computer Lab', right: 'Accessing student portals and shared lab printers' },
          { id: 'p3', left: 'Workplace Office', right: 'Running cloud databases, email, and video meetings' },
        ],
      },
      [
        'A network links two or more devices to exchange data and share resources.',
        'Homes, schools, and workplaces depend on networks for internet, printers, and shared apps.',
        'Centralized file and service sharing saves time and eliminates manual transfers.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 2, '1.2', 'Parts of a Network',
      'Distinguish between nodes, hosts, physical links, clients, and servers inside a network.',
      10, 'nodes-links',
      [
        {
          title: 'Nodes and Hosts',
          body: 'Any device attached to a network is called a node—including switches, printers, and routers. A host is an end-user or service device with an IP address, such as a laptop or web server.',
          visualType: 'nodes-links',
          keyTerms: [
            { term: 'Node', definition: 'Any connection point or device on a network (PC, switch, printer, or router).' },
            { term: 'Host', definition: 'An endpoint device assigned an IP address that sends or receives user data.' },
          ],
        },
        {
          title: 'Communication Links',
          body: 'Links are the pathways that carry signals between nodes. They can be guided physical cables like copper Ethernet and fiber optic glass, or unguided wireless radio waves.',
          visualType: 'cables-utp-fiber',
          keyTerms: [
            { term: 'Link', definition: 'The wired or wireless medium connecting two network interfaces.' },
            { term: 'Interface', definition: 'The port or wireless radio where a device meets the network link.' },
          ],
        },
        {
          title: 'Clients and Servers',
          body: 'A client initiates requests—for example, your browser asking for a web page. A server listens continuously, stores resources, and sends back the requested page or file.',
          visualType: 'client-server-p2p',
          keyTerms: [
            { term: 'Client', definition: 'A device or app that requests data or services from a server.' },
            { term: 'Server', definition: 'A system built to listen for and fulfill requests from many clients.' },
          ],
        },
      ],
      'Nodes, Hosts, Clients & Servers', 'https://www.youtube.com/watch?v=3QhU9jd03a0', '2:30',
      'Every network is made of endpoints and pathways. Devices on the wire are nodes; endpoints with IP addresses are hosts; cables and radio waves form the links; and hosts act as either clients asking for resources or servers delivering them.',
      {
        kind: 'label',
        prompt: 'Inspect each network role below to verify how nodes, links, clients, and servers fit together.',
        visualType: 'nodes-links',
        items: [
          { id: 'l1', label: 'Client Laptop', detail: 'A host that initiates requests for web pages, files, or grades.' },
          { id: 'l2', label: 'Network Link', detail: 'The Ethernet cable or Wi-Fi channel carrying bits between devices.' },
          { id: 'l3', label: 'Switch Node', detail: 'A forwarding node connecting multiple classroom hosts together.' },
          { id: 'l4', label: 'Portal Server', detail: 'A host storing databases and replying to client requests 24/7.' },
        ],
      },
      [
        'Nodes include every connected device; hosts are endpoints with IP addresses.',
        'Links carry signals over copper cables, optical fiber, or wireless radio.',
        'Clients request services while servers process and reply to those requests.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 3, '1.3', 'Network Models',
      'Compare client-server and peer-to-peer network models and know when to use each.',
      10, 'client-server-p2p',
      [
        {
          title: 'Client-Server Architecture',
          body: 'In a client-server model, a dedicated server manages logins, files, and security in one central place. Schools and companies prefer this model because backups and permissions are easy to control.',
          visualType: 'client-server-p2p',
          keyTerms: [
            { term: 'Client-Server', definition: 'A centralized model where dedicated servers manage resources for clients.' },
            { term: 'Centralized Control', definition: 'Managing user accounts, backups, and security policies from one server.' },
          ],
        },
        {
          title: 'Peer-to-Peer (P2P) Architecture',
          body: 'In peer-to-peer networks, every computer acts as both client and server without a central controller. Setting up two laptops to share a folder directly is fast and cheap, though harder to secure at scale.',
          visualType: 'client-server-p2p',
          keyTerms: [
            { term: 'Peer-to-Peer (P2P)', definition: 'A decentralized model where equal devices share files directly without a dedicated server.' },
            { term: 'Workgroup', definition: 'A small P2P group of computers sharing files or printers informally.' },
          ],
        },
        {
          title: 'Choosing the Right Model',
          body: 'Use P2P for small temporary setups of 2 to 10 devices with low budget. Choose client-server whenever you need strong security, hundreds of users, and reliable daily backups.',
          visualType: 'network-overview',
          keyTerms: [
            { term: 'Scalability', definition: 'How easily a network grows to handle more users without breaking management.' },
            { term: 'Single Point of Failure', definition: 'A central server going down can interrupt all clients unless backed up.' },
          ],
        },
      ],
      'Client-Server vs Peer-to-Peer', 'https://www.youtube.com/watch?v=AWFLOl13M9Q', '2:40',
      'Networks organize responsibility in two main ways. Client-server networks centralize files and logins on dedicated servers for security and scale. Peer-to-peer networks let equal computers share directly—simple for small rooms, but hard to administer for a whole campus.',
      {
        kind: 'match',
        prompt: 'Match each trait to Client-Server or Peer-to-Peer.',
        pairs: [
          { id: 'm1', left: 'Dedicated login & backup server', right: 'Client-Server' },
          { id: 'm2', left: 'Every device shares equally with no central server', right: 'Peer-to-Peer' },
          { id: 'm3', left: 'Best for a 500-student university portal', right: 'Client-Server' },
        ],
      },
      [
        'Client-server networks centralize security, storage, and user management.',
        'Peer-to-peer networks let equal devices share directly without a dedicated server.',
        'Client-server scales cleanly for organizations; P2P fits tiny, informal setups.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 4, '1.4', 'Data Basics',
      'Convert between bits and bytes and explain the difference between analog and digital signals.',
      12, 'bits-bytes',
      [
        {
          title: 'Bits and Bytes',
          body: 'A bit is the smallest unit of digital information—either a 0 or a 1. Eight bits combine to form 1 byte, which is enough to represent a single text character like "A".',
          visualType: 'bits-bytes',
          keyTerms: [
            { term: 'Bit (b)', definition: 'A single binary digit: 0 or 1. Used for network speeds like Mbps.' },
            { term: 'Byte (B)', definition: 'A group of 8 bits. Used for file sizes like MB and GB.' },
          ],
        },
        {
          title: 'Why Speed Uses Bits and Files Use Bytes',
          body: 'Internet plans advertise speeds in megabits per second (Mbps), while downloads display megabytes (MB). Divide Mbps by 8 to estimate your maximum download speed in MB per second.',
          visualType: 'bandwidth-latency',
          keyTerms: [
            { term: 'Mbps', definition: 'Megabits per second—how many million bits cross a link each second.' },
            { term: 'MB/s', definition: 'Megabytes per second—file transfer rate equal to 8 Mbps.' },
          ],
        },
        {
          title: 'Analog vs. Digital Signals',
          body: 'Analog signals vary smoothly as continuous waves, like human voice or FM radio. Digital signals jump cleanly between discrete 0 and 1 levels, making them far easier to regenerate without noise.',
          visualType: 'bits-bytes',
          keyTerms: [
            { term: 'Analog Signal', definition: 'A continuous wave whose amplitude or frequency varies smoothly over time.' },
            { term: 'Digital Signal', definition: 'Discrete binary pulses (0s and 1s) resistant to electrical noise.' },
          ],
        },
      ],
      'Bits, Bytes, Analog & Digital', 'https://www.youtube.com/watch?v=Z4k_qF_l8E4', '2:50',
      'Computers store and send information as bits (0 or 1). Eight bits equal one byte. Network links measure speed in bits per second, and digital signals stay crisp over distance because repeaters can rebuild clean 0s and 1s unlike noisy analog waves.',
      {
        kind: 'match',
        prompt: 'Match each measurement or signal type to its correct meaning.',
        pairs: [
          { id: 'b1', left: '1 Byte', right: '8 bits' },
          { id: 'b2', left: '80 Mbps link', right: 'Up to 10 MB/s file transfer' },
          { id: 'b3', left: 'Digital signal', right: 'Discrete 0 and 1 pulses' },
        ],
      },
      [
        '1 Byte equals 8 bits; network speeds use bits (Mbps) while file sizes use bytes (MB).',
        'Analog signals are continuous waves; digital signals use discrete binary states.',
        'Digital signals resist noise better because hardware cleanly regenerates 0s and 1s.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 5, '1.5', 'IP Addresses',
      'Compare IPv4 and IPv6 addresses and distinguish between public and private IP ranges.',
      12, 'ip-addressing',
      [
        {
          title: 'What Is an IP Address?',
          body: 'An IP address is a logical label assigned to a device so routers can deliver packets across networks. Think of it like a mailing street address that identifies both your neighborhood network and your device.',
          visualType: 'ip-addressing',
          keyTerms: [
            { term: 'IP Address', definition: 'A numerical logical address identifying a host and its network.' },
            { term: 'Logical Address', definition: 'An address assigned by software or DHCP that changes if you move networks.' },
          ],
        },
        {
          title: 'IPv4 vs. IPv6',
          body: 'IPv4 uses 32 bits written as four decimal octets like 192.168.1.10, giving ~4.3 billion addresses. Because the world ran low on IPv4, IPv6 uses 128 bits written in hexadecimal (like 2001:db8::1) for virtually unlimited addresses.',
          visualType: 'ip-addressing',
          keyTerms: [
            { term: 'IPv4', definition: '32-bit address written as four numbers 0–255 separated by dots.' },
            { term: 'IPv6', definition: '128-bit hexadecimal address designed to replace exhausted IPv4 space.' },
          ],
        },
        {
          title: 'Public vs. Private IPs',
          body: 'Private IPs (such as 192.168.x.x, 10.x.x.x, and 172.16–31.x.x) are reused freely inside homes and schools. Public IPs are globally unique addresses assigned by ISPs to reach the open internet.',
          visualType: 'nat-port-forward',
          keyTerms: [
            { term: 'Private IP', definition: 'Internal address (e.g., 192.168.1.5) not directly routable on the public internet.' },
            { term: 'Public IP', definition: 'Globally unique IP address assigned by your ISP for internet traffic.' },
          ],
        },
      ],
      'IPv4, IPv6 & Public vs Private IPs', 'https://www.youtube.com/watch?v=5WfiTHiRhbw', '2:55',
      'IP addresses tell routers where to deliver packets. IPv4 uses 32-bit dotted decimals and is running out, while IPv6 uses 128-bit hex. Inside local LANs we reuse private ranges like 192.168.1.x, while ISPs assign unique public IPs on the internet.',
      {
        kind: 'match',
        prompt: 'Classify each IP address correctly.',
        pairs: [
          { id: 'ip1', left: '192.168.1.25', right: 'Private IPv4 (Local LAN)' },
          { id: 'ip2', left: '2001:0db8:85a3::8a2e', right: 'IPv6 (128-bit Hex)' },
          { id: 'ip3', left: '8.8.8.8', right: 'Public IPv4 (Internet)' },
        ],
      },
      [
        'IPv4 uses 32 bits (four octets); IPv6 uses 128 bits in hexadecimal.',
        'Private IPs (10.x, 172.16–31.x, 192.168.x) work inside local networks only.',
        'Public IPs are globally unique addresses issued by ISPs for internet routing.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 6, '1.6', 'MAC Addresses and Ports',
      'Explain physical MAC addresses versus logical IP addresses and recognize common TCP/UDP port numbers.',
      12, 'mac-ports',
      [
        {
          title: 'Physical MAC Addresses',
          body: 'Every network card leaves the factory with a permanent 48-bit MAC address written in hex, like A4:3B:2C:11:90:FE. Switches use MAC addresses to move frames within a single local network.',
          visualType: 'mac-ports',
          keyTerms: [
            { term: 'MAC Address', definition: 'A 48-bit hardware address burned into a NIC for local frame delivery.' },
            { term: 'NIC', definition: 'Network Interface Card—the hardware chip with the Ethernet or Wi-Fi MAC.' },
          ],
        },
        {
          title: 'Physical vs. Logical Addressing',
          body: 'Think of your MAC address as your fixed fingerprint, while your IP address is your current room number. When you carry a laptop from home to DOrSU, its MAC stays the same while its IP changes.',
          visualType: 'mac-ports',
          keyTerms: [
            { term: 'Physical Address', definition: 'Hardware MAC address used only on the local LAN hop.' },
            { term: 'Logical Address', definition: 'IP address used end-to-end across multiple routers.' },
          ],
        },
        {
          title: 'Common Port Numbers',
          body: 'Ports let one computer run many network apps at the same time—like apartment numbers inside one building. Memorize key ports: HTTP (80), HTTPS (443), DNS (53), FTP (21), and SSH (22).',
          visualType: 'protocols-suite',
          keyTerms: [
            { term: 'Port Number', definition: 'A 16-bit number (0–65535) routing incoming traffic to the right application.' },
            { term: 'Well-Known Ports', definition: 'Standard ports 0–1023 reserved for services like 80 (HTTP) and 443 (HTTPS).' },
          ],
        },
      ],
      'MAC Addresses & Port Numbers', 'https://www.youtube.com/watch?v=UrG7jENA2Ag', '2:45',
      'While IP addresses guide packets across routers, MAC addresses are 48-bit physical IDs used by switches inside a LAN. Once a packet reaches your computer, port numbers like 443 for HTTPS or 53 for DNS deliver the data to the exact app waiting for it.',
      {
        kind: 'match',
        prompt: 'Match each service or address to its port or layer role.',
        pairs: [
          { id: 'mp1', left: 'HTTPS (Encrypted Web)', right: 'Port 443' },
          { id: 'mp2', left: 'DNS (Domain Lookup)', right: 'Port 53' },
          { id: 'mp3', left: '48-bit Burned-in Hardware ID', right: 'MAC Address' },
          { id: 'mp4', left: 'FTP (File Transfer)', right: 'Port 21' },
        ],
      },
      [
        'MAC addresses are permanent 48-bit hardware IDs used inside a local LAN.',
        'IP addresses are changeable logical addresses used across networks.',
        'Ports identify specific apps on a host: HTTP 80, HTTPS 443, DNS 53, SSH 22, FTP 21.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 7, '1.7', 'Protocols',
      'Identify the purpose of core protocols including HTTP, HTTPS, FTP, SMTP, DNS, DHCP, TCP, and UDP.',
      12, 'protocols-suite',
      [
        {
          title: 'What Is a Network Protocol?',
          body: 'A protocol is a shared set of rules that defines how devices format, send, and acknowledge messages. Without common protocols, a Windows laptop could not talk to a Linux web server.',
          visualType: 'protocols-suite',
          keyTerms: [
            { term: 'Protocol', definition: 'An agreed set of formatting and timing rules for network communication.' },
            { term: 'Handshake', definition: 'Initial negotiation messages devices exchange before sending real data.' },
          ],
        },
        {
          title: 'Web, Mail & File Protocols',
          body: 'HTTP and encrypted HTTPS carry web pages. FTP transfers files between hosts, while SMTP sends outgoing email across mail servers.',
          visualType: 'protocols-suite',
          keyTerms: [
            { term: 'HTTPS', definition: 'HTTP secured with TLS encryption on port 443 to protect passwords.' },
            { term: 'SMTP', definition: 'Simple Mail Transfer Protocol used to send outgoing email (port 25/587).' },
          ],
        },
        {
          title: 'Support & Transport Protocols',
          body: 'DHCP automatically hands out IP addresses when you join Wi-Fi, and DNS translates domain names into IPs. Underneath, TCP ensures reliable ordered delivery while UDP prioritizes raw speed.',
          visualType: 'tcp-udp',
          keyTerms: [
            { term: 'DHCP', definition: 'Automatically leases IP address, subnet mask, gateway, and DNS to clients.' },
            { term: 'DNS', definition: 'Translates human website names like dorsu.edu.ph into numeric IP addresses.' },
          ],
        },
      ],
      'Essential Network Protocols Explained', 'https://www.youtube.com/watch?v=k9ZigsW9il0', '2:55',
      'Protocols are the shared grammar of the internet. HTTP and HTTPS deliver web pages, FTP moves files, SMTP sends email, DHCP assigns your IP automatically, DNS looks up names, TCP checks every packet arrives safely, and UDP streams fast.',
      {
        kind: 'match',
        prompt: 'Match each protocol to what it does.',
        pairs: [
          { id: 'pr1', left: 'DHCP', right: 'Automatically assigns IP addresses to devices' },
          { id: 'pr2', left: 'DNS', right: 'Converts domain names into IP addresses' },
          { id: 'pr3', left: 'HTTPS', right: 'Loads websites with encryption' },
          { id: 'pr4', left: 'SMTP', right: 'Sends outgoing email messages' },
        ],
      },
      [
        'HTTP/HTTPS carry web traffic, FTP moves files, and SMTP sends email.',
        'DHCP assigns IPs automatically while DNS resolves domain names to IPs.',
        'TCP guarantees reliable delivery; UDP offers low-overhead speed for live media.',
      ],
      10
    ),
    makeLesson(
      'mod-1', 8, '1.8', 'Network Terms',
      'Differentiate bandwidth, latency, throughput, and packets to diagnose everyday network speed.',
      12, 'bandwidth-latency',
      [
        {
          title: 'Packets: How Data Travels',
          body: 'Networks split large files and streams into small numbered chunks called packets. Splitting traffic into packets lets dozens of students share one internet connection fairly without waiting for one huge download to finish.',
          visualType: 'network-overview',
          keyTerms: [
            { term: 'Packet', definition: 'A small formatted unit of data carrying source/destination headers and payload.' },
            { term: 'Payload', definition: 'The actual user content inside a packet, separate from header labels.' },
          ],
        },
        {
          title: 'Bandwidth vs. Throughput',
          body: 'Bandwidth is the theoretical maximum width of a link—like a 100 Mbps highway. Throughput is the actual usable speed you measure in practice after headers, congestion, and Wi-Fi interference.',
          visualType: 'bandwidth-latency',
          keyTerms: [
            { term: 'Bandwidth', definition: 'Maximum theoretical data capacity of a link per second (Mbps/Gbps).' },
            { term: 'Throughput', definition: 'Actual measured data delivered successfully per second.' },
          ],
        },
        {
          title: 'Latency (Ping Delay)',
          body: 'Latency is the round-trip travel time of a packet measured in milliseconds (ms). High bandwidth lets you download large files fast, while low latency keeps video calls and online quizzes snappy.',
          visualType: 'bandwidth-latency',
          keyTerms: [
            { term: 'Latency', definition: 'Round-trip travel delay of data from sender to receiver and back (in ms).' },
            { term: 'Congestion', definition: 'Slowdown caused when too many packets compete for the same link.' },
          ],
        },
      ],
      'Bandwidth, Latency, Throughput & Packets', 'https://www.youtube.com/watch?v=r5s0u-7Q-E4', '2:40',
      'Data travels as small packets. Bandwidth is the maximum size of the pipe, throughput is the real speed arriving after overhead and interference, and latency is the delay in milliseconds before a packet reaches its destination.',
      {
        kind: 'label',
        prompt: 'Tap each metric card below to review how packets, bandwidth, throughput, and latency differ.',
        visualType: 'bandwidth-latency',
        items: [
          { id: 'nt1', label: 'Bandwidth (100 Mbps)', detail: 'Maximum theoretical lane width advertised for the network link.' },
          { id: 'nt2', label: 'Throughput (78 Mbps)', detail: 'Real-world data rate after protocol headers and shared traffic.' },
          { id: 'nt3', label: 'Latency (18 ms)', detail: 'Round-trip travel time—critical for responsive calls and games.' },
          { id: 'nt4', label: 'Packets (1500 B)', detail: 'Small numbered chunks carrying headers plus user payload.' },
        ],
      },
      [
        'Packets break data into small chunks so many users share one link smoothly.',
        'Bandwidth is maximum capacity; throughput is real delivered speed.',
        'Latency measures round-trip delay in milliseconds (ms).',
      ],
      10
    ),
  ],
};

export const MODULE_2: Module = {
  id: 'mod-2',
  order: 2,
  title: 'Types of Networks',
  subtitle: 'PAN to WAN, physical topologies & special networks',
  description: 'Classify networks by geographic scale, evaluate physical and logical topologies, and compare VPNs, intranets, and cloud networks.',
  estimatedHours: '2.5 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLesson(
      'mod-2', 1, '2.1', 'PAN',
      'Describe Personal Area Networks and identify common Bluetooth and hotspot examples.',
      9, 'pan-personal',
      [
        {
          title: 'Your Immediate Workspace Network',
          body: 'A Personal Area Network (PAN) connects devices centered around one person within roughly 1 to 10 meters. It keeps wires off your desk and transfers data directly between personal gadgets.',
          visualType: 'pan-personal',
          keyTerms: [
            { term: 'PAN', definition: 'Personal Area Network covering an individual reach of about 1 to 10 meters.' },
            { term: 'WPAN', definition: 'Wireless PAN using short-range radio like Bluetooth instead of USB cables.' },
          ],
        },
        {
          title: 'Bluetooth and Tethering',
          body: 'Pairing wireless earbuds, a smartwatch, or a Bluetooth mouse to your phone creates a PAN. Turning on your smartphone mobile hotspot or USB tethering for a laptop is another everyday PAN.',
          visualType: 'pan-personal',
          keyTerms: [
            { term: 'Bluetooth', definition: 'Low-power 2.4 GHz radio technology for short-range personal accessories.' },
            { term: 'Pairing', definition: 'Linking two Bluetooth devices securely before exchanging audio or files.' },
          ],
        },
        {
          title: 'Benefits and Limits of PAN',
          body: 'PANs use very little battery and require almost zero setup. However, their short range and modest bandwidth mean they cannot replace a campus LAN or city network.',
          visualType: 'pan-personal',
          keyTerms: [
            { term: 'Hotspot Tethering', definition: 'Sharing a phone cellular data connection with nearby personal devices.' },
            { term: 'NFC', definition: 'Near Field Communication operating within a few centimeters for tap-to-pay.' },
          ],
        },
      ],
      'Personal Area Networks (PAN)', 'https://www.youtube.com/watch?v=4_zSIXb7tLQ', '2:20',
      'A Personal Area Network links gadgets right around you—earbuds, smartwatches, keyboards, and phone hotspots—within about 10 meters using Bluetooth, NFC, or USB.',
      {
        kind: 'match',
        prompt: 'Match each PAN technology to its real-world example.',
        pairs: [
          { id: 'pan1', left: 'Bluetooth', right: 'Wireless earbuds connected to a phone' },
          { id: 'pan2', left: 'Mobile Hotspot', right: 'Sharing phone 4G/5G to one laptop beside you' },
          { id: 'pan3', left: 'NFC', right: 'Tap-to-pay card or phone within 4 cm' },
        ],
      },
      [
        'A PAN connects personal devices within a 1–10 meter radius.',
        'Common PAN tools include Bluetooth, USB tethering, NFC, and phone hotspots.',
        'PANs save power and setup time but only serve one person at short range.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 2, '2.2', 'LAN',
      'Explain the features, advantages, and examples of a Local Area Network.',
      10, 'lan-room',
      [
        {
          title: 'What Defines a LAN?',
          body: 'A Local Area Network (LAN) connects computers, printers, and servers inside a single home, office, or school building. One organization owns and manages all the switches and cables inside the LAN.',
          visualType: 'lan-room',
          keyTerms: [
            { term: 'LAN', definition: 'Local Area Network spanning one room, building, or closely grouped campus.' },
            { term: 'Local Ownership', definition: 'All LAN hardware and cabling are controlled by the home or institution.' },
          ],
        },
        {
          title: 'High Speed and Low Latency',
          body: 'Because LAN cables run short distances (under 100 meters per copper drop), LANs deliver fast speeds—commonly 1 Gbps or 10 Gbps—with tiny 1 ms latency.',
          visualType: 'lan-room',
          keyTerms: [
            { term: 'Gigabit Ethernet', definition: 'Standard wired LAN speed transferring 1,000 Mbps over Cat5e/Cat6.' },
            { term: 'Shared Printer', definition: 'One network printer accessible by every PC on the same LAN.' },
          ],
        },
        {
          title: 'Everyday LAN Examples',
          body: 'A DOrSU computer laboratory, a Mati City internet cafe, and a home router network are all LANs. They make sharing files, printers, and local servers fast and inexpensive.',
          visualType: 'lan-room',
          keyTerms: [
            { term: 'Broadcast Domain', definition: 'The local LAN segment where devices discover each other directly.' },
            { term: 'File Server', definition: 'A local machine sharing coursework or backups at full LAN speed.' },
          ],
        },
      ],
      'Local Area Networks (LAN)', 'https://www.youtube.com/watch?v=4_zSIXb7tLQ', '2:35',
      'A LAN covers a single home, office, or school building using Ethernet switches and Wi-Fi. Because it is privately owned and short-range, a LAN gives fast 1 Gbps speeds and low latency.',
      {
        kind: 'label',
        prompt: 'Select each component of a typical classroom LAN.',
        visualType: 'lan-room',
        items: [
          { id: 'lan1', label: 'Lab Switch', detail: 'Connects 20–40 wired desktop PCs inside the room at 1 Gbps.' },
          { id: 'lan2', label: 'Network Printer', detail: 'Shared over the LAN so any student workstation can print.' },
          { id: 'lan3', label: 'Local File Server', detail: 'Stores class installers and shared lab datasets locally.' },
        ],
      },
      [
        'A LAN spans a single room, home, office, or campus building.',
        'LANs are privately owned and provide high speeds (1+ Gbps) with low delay.',
        'School labs, offices, and home networks are classic LAN examples.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 3, '2.3', 'WLAN',
      'Compare Wireless LANs (Wi-Fi) to wired Ethernet LANs in speed, mobility, and security.',
      10, 'wlan-wifi',
      [
        {
          title: 'Wireless Local Area Networks',
          body: 'A WLAN is simply a LAN that uses Wi-Fi radio waves instead of Ethernet cables to reach client devices. Access points plug into wired switches and broadcast wireless coverage across rooms or floors.',
          visualType: 'wlan-wifi',
          keyTerms: [
            { term: 'WLAN', definition: 'Wireless Local Area Network connecting local devices via Wi-Fi radio.' },
            { term: 'Access Point (AP)', definition: 'Hardware that bridges wireless Wi-Fi clients onto the wired Ethernet LAN.' },
          ],
        },
        {
          title: 'Wired LAN vs. WLAN Trade-offs',
          body: 'Wired Ethernet gives steady full-duplex speed, lower latency, and physical security because someone must plug in a cable. WLAN trades some speed and interference resistance for complete mobility with laptops and phones.',
          visualType: 'wlan-wifi',
          keyTerms: [
            { term: 'Mobility', definition: 'Moving freely around a classroom or library without dropping connection.' },
            { term: 'Interference', definition: 'Walls, microwaves, and neighboring routers weakening Wi-Fi signals.' },
          ],
        },
        {
          title: 'Securing a WLAN',
          body: 'Because Wi-Fi waves travel through walls, anyone outside a building can listen for traffic. Strong encryption like WPA2 or WPA3 is mandatory on every WLAN.',
          visualType: 'safe-wifi',
          keyTerms: [
            { term: 'WPA3', definition: 'Modern Wi-Fi security protocol protecting passwords and wireless frames.' },
            { term: 'Half-Duplex Radio', definition: 'Shared airwaves where nearby Wi-Fi devices take turns transmitting.' },
          ],
        },
      ],
      'WLAN vs Wired LAN', 'https://www.youtube.com/watch?v=4_zSIXb7tLQ', '2:30',
      'A WLAN is a LAN built with Wi-Fi access points. It gives phones and laptops freedom to move around a campus, while wired LANs remain faster, steadier, and immune to wall interference.',
      {
        kind: 'match',
        prompt: 'Match each strength or limitation to Wired LAN or WLAN.',
        pairs: [
          { id: 'w1', left: 'Best for roaming laptops and phones', right: 'WLAN (Wi-Fi)' },
          { id: 'w2', left: 'Lowest latency and immune to wall interference', right: 'Wired Ethernet LAN' },
          { id: 'w3', left: 'Requires WPA2/WPA3 encryption because signals cross walls', right: 'WLAN (Wi-Fi)' },
        ],
      },
      [
        'A WLAN uses Wi-Fi access points to extend a local network wirelessly.',
        'WLANs prioritize mobility; wired LANs offer steadier speeds and lower latency.',
        'Always protect WLANs with WPA2 or WPA3 encryption.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 4, '2.4', 'MAN',
      'Identify the scale and real-world examples of a Metropolitan Area Network.',
      9, 'man-city',
      [
        {
          title: 'City-Wide Scale',
          body: 'A Metropolitan Area Network (MAN) spans an entire city or municipality, typically 5 to 50 kilometers across. It links multiple separate LANs—such as different university campuses or city offices—into one high-speed metro grid.',
          visualType: 'man-city',
          keyTerms: [
            { term: 'MAN', definition: 'Metropolitan Area Network covering a town or city (5–50 km).' },
            { term: 'Metro Fiber Ring', definition: 'High-capacity fiber optic cables looping around a city to link buildings.' },
          ],
        },
        {
          title: 'Real-World MAN Examples',
          body: 'Examples include connecting DOrSU main campus in Mati City to municipal offices, hospital branches, or city-wide cable TV broadband rings. Local telecom providers or city governments normally operate the metro fiber.',
          visualType: 'man-city',
          keyTerms: [
            { term: 'Inter-Campus Link', definition: 'High-speed metro fiber connecting distant school branches inside one city.' },
            { term: 'Fiber Backbone', definition: 'Main optical trunk carrying aggregated traffic across city blocks.' },
          ],
        },
        {
          title: 'Where MAN Sits Between LAN and WAN',
          body: 'A MAN is bigger than a single-building LAN, yet smaller than a country-spanning WAN. It delivers fiber speeds across a city without routing through distant international links.',
          visualType: 'man-city',
          keyTerms: [
            { term: 'Scale Continuum', definition: 'PAN (meters) -> LAN (building) -> MAN (city) -> WAN (regions/global).' },
            { term: 'Redundant Ring', definition: 'A city fiber loop that reroutes traffic the opposite way if one street cable is cut.' },
          ],
        },
      ],
      'Metropolitan Area Networks (MAN)', 'https://www.youtube.com/watch?v=4_zSIXb7tLQ', '2:15',
      'A MAN connects multiple LANs across a city or municipality—such as city halls, hospital branches, and university campuses—usually using high-speed fiber optic rings.',
      {
        kind: 'match',
        prompt: 'Order or match each network type to its geographic reach.',
        pairs: [
          { id: 'man1', left: 'MAN', right: 'Links multiple campuses and offices across one city' },
          { id: 'man2', left: 'LAN', right: 'Connects rooms inside a single building' },
          { id: 'man3', left: 'PAN', right: 'Links personal devices within arm’s reach' },
        ],
      },
      [
        'A MAN spans a city or municipality (roughly 5–50 km).',
        'MANs interconnect multiple LANs using metro fiber rings or high-speed wireless.',
        'City government networks and multi-campus city fiber links are typical MANs.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 5, '2.5', 'WAN and the Internet',
      'Explain Wide Area Networks, ISPs, leased lines, and how the Internet forms the largest WAN.',
      11, 'wan-internet',
      [
        {
          title: 'Crossing Regions and Continents',
          body: 'A Wide Area Network (WAN) spans provinces, countries, and oceans. Because no single school or company can bury fiber across an entire country, organizations lease long-distance capacity from telecom carriers.',
          visualType: 'wan-internet',
          keyTerms: [
            { term: 'WAN', definition: 'Wide Area Network linking LANs and MANs over large geographic distances.' },
            { term: 'Leased Line', definition: 'A dedicated private link rented from a telecom carrier between distant sites.' },
          ],
        },
        {
          title: 'Role of ISPs',
          body: 'Internet Service Providers (ISPs) operate regional routers, microwave towers, and undersea fiber cables. Your local router hands off traffic to your ISP, which passes packets across interconnected networks worldwide.',
          visualType: 'internet-path',
          keyTerms: [
            { term: 'ISP', definition: 'Internet Service Provider—the company connecting your home or campus to the global network.' },
            { term: 'Subsea Fiber', definition: 'Armored ocean-floor optical cables carrying over 95% of international internet traffic.' },
          ],
        },
        {
          title: 'The Internet as a Network of Networks',
          body: 'The Internet is the largest public WAN on Earth—millions of private, academic, and ISP networks speaking the same IP protocols. A private corporate WAN links branch offices securely, while the Internet connects everyone.',
          visualType: 'wan-internet',
          keyTerms: [
            { term: 'The Internet', definition: 'The global public WAN formed by thousands of interconnected networks.' },
            { term: 'Backbone', definition: 'Ultra-high-speed core routes linking major cities and data centers.' },
          ],
        },
      ],
      'WANs, ISPs & the Internet', 'https://www.youtube.com/watch?v=4_zSIXb7tLQ', '2:45',
      'A WAN spans cities, provinces, and continents using ISP fiber and leased lines. The global Internet itself is the largest public WAN—a giant network of interconnected networks.',
      {
        kind: 'label',
        prompt: 'Inspect the WAN path linking Mati City to an international cloud server.',
        visualType: 'wan-internet',
        items: [
          { id: 'wan1', label: 'Campus LAN Edge', detail: 'DOrSU router sends outbound packets toward the ISP gateway.' },
          { id: 'wan2', label: 'Regional ISP Backbone', detail: 'Carries traffic across Mindanao to national peering hubs.' },
          { id: 'wan3', label: 'Subsea Fiber Cable', detail: 'Links the Philippines to international data centers at light speed.' },
        ],
      },
      [
        'WANs connect distant LANs and MANs across provinces and countries.',
        'Organizations rely on ISPs and leased lines for wide-area connectivity.',
        'The Internet is the global public WAN uniting millions of networks.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 6, '2.6', 'Topologies I',
      'Distinguish physical vs. logical topology and analyze Bus, Star, and Ring topologies.',
      12, 'topologies-1',
      [
        {
          title: 'Physical vs. Logical Topology',
          body: 'Physical topology is the actual layout of cables and devices you can see in a room. Logical topology describes the path data signals actually follow through those devices.',
          visualType: 'topologies-1',
          keyTerms: [
            { term: 'Physical Topology', definition: 'How cables and hardware are physically arranged and connected.' },
            { term: 'Logical Topology', definition: 'The virtual path data takes from node to node.' },
          ],
        },
        {
          title: 'Bus and Ring Topologies',
          body: 'In a Bus topology, every computer taps onto one shared backbone cable—if that single trunk breaks, the whole network stops. In a Ring topology, devices link in a closed loop passing data from neighbor to neighbor.',
          visualType: 'topologies-1',
          keyTerms: [
            { term: 'Bus Topology', definition: 'All devices share one main backbone cable with terminators at each end.' },
            { term: 'Ring Topology', definition: 'Each device connects to two neighbors, forming a closed circular path.' },
          ],
        },
        {
          title: 'Star Topology (Modern LAN Standard)',
          body: 'In a Star topology, every PC has its own cable plugged into a central switch. If one desk cable gets cut, only that PC goes offline while every other student keeps working—making Star the standard for modern labs.',
          visualType: 'topologies-1',
          keyTerms: [
            { term: 'Star Topology', definition: 'All endpoints connect individually to one central switch or hub.' },
            { term: 'Fault Isolation', definition: 'One broken branch cable only affects one device, not the whole room.' },
          ],
        },
      ],
      'Bus, Star & Ring Topologies', 'https://www.youtube.com/watch?v=zbqrNg4C98U', '2:50',
      'Physical topology is how cables sit; logical topology is how data flows. Bus networks share one fragile trunk, Ring networks loop device to device, and Star networks connect every PC to a central switch so single cable breaks stay isolated.',
      {
        kind: 'match',
        prompt: 'Match each topology to its key characteristic.',
        pairs: [
          { id: 't1', left: 'Star Topology', right: 'Every PC plugs into a central switch; one bad cable only affects one PC' },
          { id: 't2', left: 'Bus Topology', right: 'One shared trunk cable; a single cut halts the whole segment' },
          { id: 't3', left: 'Ring Topology', right: 'Nodes form a closed loop passing signals around the circle' },
        ],
      },
      [
        'Physical topology is the cable layout; logical topology is the data path.',
        'Bus shares one trunk and Ring forms a loop; single breaks disrupt legacy designs.',
        'Star topology isolates single cable faults and powers nearly all modern Ethernet LANs.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 7, '2.7', 'Topologies II',
      'Evaluate Mesh, Tree, and Hybrid topologies and pick the best layout for a scenario.',
      11, 'topologies-2',
      [
        {
          title: 'Mesh Topology',
          body: 'A Mesh topology interconnects nodes with multiple redundant links. In a full mesh every device links to every other device for maximum fault tolerance; partial mesh balances high uptime with lower cable cost.',
          visualType: 'topologies-2',
          keyTerms: [
            { term: 'Full Mesh', definition: 'Every node has a direct link to every other node—maximum redundancy.' },
            { term: 'Partial Mesh', definition: 'Critical nodes have multiple paths while edge nodes keep simpler links.' },
          ],
        },
        {
          title: 'Tree and Hybrid Topologies',
          body: 'Tree (hierarchical) topology stacks multiple Star switches beneath a root backbone switch—just like a multi-floor school building. Most real organizations run a Hybrid topology combining Star classrooms, Tree building risers, and Mesh core routers.',
          visualType: 'topologies-2',
          keyTerms: [
            { term: 'Tree Topology', definition: 'A hierarchy of Star networks branching down from a central root switch.' },
            { term: 'Hybrid Topology', definition: 'Combining two or more topologies (e.g., Star + Mesh) in one network.' },
          ],
        },
        {
          title: 'Choosing the Right Topology',
          body: 'Choose Star for classroom desks, Tree for multi-floor campus switches, and Mesh for critical core routers or ISP backbones where downtime is unacceptable.',
          visualType: 'topologies-2',
          keyTerms: [
            { term: 'Redundancy', definition: 'Backup paths that keep traffic flowing automatically if one cable fails.' },
            { term: 'Cost vs. Uptime', definition: 'More redundant links increase cable cost but protect critical services.' },
          ],
        },
      ],
      'Mesh, Tree & Hybrid Topologies', 'https://www.youtube.com/watch?v=zbqrNg4C98U', '2:40',
      'Mesh topologies add backup paths for maximum reliability, Tree topologies organize Star rooms into building hierarchies, and real campuses use Hybrid combinations tailored to cost and uptime needs.',
      {
        kind: 'match',
        prompt: 'Pick the best topology for each scenario.',
        pairs: [
          { id: 'tp1', left: 'ISP core routers needing zero downtime', right: 'Mesh Topology' },
          { id: 'tp2', left: 'Three-story campus linking floor switches to main switch', right: 'Tree Topology' },
          { id: 'tp3', left: 'Campus mixing wired Star labs, Wi-Fi, and Mesh core', right: 'Hybrid Topology' },
        ],
      },
      [
        'Mesh provides redundant paths so traffic reroutes if a link fails.',
        'Tree arranges Star networks into clean hierarchical layers.',
        'Real-world networks use Hybrid designs balancing budget, scale, and uptime.',
      ],
      10
    ),
    makeLesson(
      'mod-2', 8, '2.8', 'Special Networks',
      'Differentiate intranet, extranet, VPN, and cloud networks, and compare wired vs. wireless design.',
      11, 'special-networks',
      [
        {
          title: 'Intranet and Extranet',
          body: 'An intranet is a private internal network accessible only to staff or students inside an organization. An extranet safely opens select parts of that intranet to trusted outside partners, like suppliers or partner schools.',
          visualType: 'special-networks',
          keyTerms: [
            { term: 'Intranet', definition: 'Private internal portal restricted to an organization’s employees or students.' },
            { term: 'Extranet', definition: 'Controlled external access to specific internal tools for trusted partners.' },
          ],
        },
        {
          title: 'VPN and Cloud Networks',
          body: 'A Virtual Private Network (VPN) builds an encrypted tunnel over the public internet so remote workers reach private systems safely. Cloud networks host servers and apps in remote data centers reachable on demand.',
          visualType: 'encryption-https',
          keyTerms: [
            { term: 'VPN', definition: 'Virtual Private Network creating an encrypted tunnel across public networks.' },
            { term: 'Cloud Network', definition: 'Servers, storage, and services hosted in remote data centers over the internet.' },
          ],
        },
        {
          title: 'Wired vs. Wireless Deployment',
          body: 'Modern organizations combine both: wired Ethernet powers servers, desktop labs, and access point uplinks for maximum reliability, while wireless Wi-Fi serves mobile phones, tablets, and roving laptops.',
          visualType: 'wlan-wifi',
          keyTerms: [
            { term: 'Encrypted Tunnel', definition: 'Protected pathway wrapping traffic so public Wi-Fi eavesdroppers cannot read it.' },
            { term: 'Hybrid Access', definition: 'Using wired trunks for stability and Wi-Fi at the edge for mobility.' },
          ],
        },
      ],
      'Intranet, Extranet, VPN & Cloud', 'https://www.youtube.com/watch?v=_wQTROCE7pM', '2:45',
      'An intranet stays strictly internal; an extranet welcomes trusted external partners; a VPN wraps traffic in an encrypted tunnel over public Wi-Fi; and cloud networks deliver scalable servers from remote data centers.',
      {
        kind: 'match',
        prompt: 'Match each special network term to its use case.',
        pairs: [
          { id: 'sp1', left: 'Internal-only DOrSU faculty HR portal', right: 'Intranet' },
          { id: 'sp2', left: 'Portal shared with outside textbook suppliers', right: 'Extranet' },
          { id: 'sp3', left: 'Encrypted tunnel from home Wi-Fi to campus server', right: 'VPN' },
          { id: 'sp4', left: 'On-demand servers hosted in global data centers', right: 'Cloud' },
        ],
      },
      [
        'Intranets stay private to members; extranets grant limited access to partners.',
        'VPNs encrypt traffic across untrusted public connections.',
        'Cloud networks deliver scalable computing over the internet alongside wired/wireless LANs.',
      ],
      10
    ),
  ],
};

export const MODULE_3: Module = {
  id: 'mod-3',
  order: 3,
  title: 'Network Devices and Cabling',
  subtitle: 'Hardware, cables, RJ45 pinouts & network assembly lab',
  description: 'Master how NICs, switches, routers, modems, APs, firewalls, copper/fiber cables, and T568A/T568B wiring build real networks.',
  estimatedHours: '3.5 hrs',
  reviewQuizCount: 20,
  lessons: [
    makeLesson(
      'mod-3', 1, '3.1', 'NIC and Ports',
      'Identify the role of Network Interface Cards, RJ45 Ethernet ports, and Wi-Fi adapters.',
      9, 'nic-ports',
      [
        {
          title: 'What Is a NIC?',
          body: 'A Network Interface Card (NIC) is the hardware bridge between a computer’s motherboard and the network medium. It formats data into frames, stamps its permanent MAC address, and drives electrical or radio signals.',
          visualType: 'nic-ports',
          keyTerms: [
            { term: 'NIC', definition: 'Network Interface Card enabling a computer to connect to wired or wireless media.' },
            { term: 'Link LED', definition: 'Tiny green or amber light beside an Ethernet port showing active link and traffic.' },
          ],
        },
        {
          title: 'Ethernet Port vs. Wi-Fi Adapter',
          body: 'A wired Ethernet NIC exposes an 8-pin RJ45 socket for twisted-pair cables. A wireless NIC uses internal antennas to talk to Wi-Fi access points—many laptops include both or use a USB-C Ethernet dongle.',
          visualType: 'nic-ports',
          keyTerms: [
            { term: 'RJ45 Port', definition: '8-pin modular jack used on NICs, switches, and routers for Ethernet cables.' },
            { term: 'Wi-Fi Adapter', definition: 'Wireless NIC radio transmitting and receiving 2.4 GHz or 5 GHz frames.' },
          ],
        },
      ],
      'NICs, Ethernet Ports & Wi-Fi Adapters', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:20',
      'Every network-capable device needs a NIC. Wired NICs feature an RJ45 socket with link lights and a built-in MAC address, while Wi-Fi adapters connect wirelessly via internal antennas.',
      {
        kind: 'label',
        prompt: 'Inspect the parts of a workstation NIC and port.',
        visualType: 'nic-ports',
        items: [
          { id: 'nic1', label: 'RJ45 Socket', detail: '8-pin physical port accepting Cat5e/Cat6 Ethernet connectors.' },
          { id: 'nic2', label: 'Link / Activity LEDs', detail: 'Solid green shows physical link; blinking shows active frames.' },
          { id: 'nic3', label: 'Burned-In MAC', detail: 'Unique 48-bit hardware address stored in the NIC firmware.' },
        ],
      },
      [
        'A NIC connects a computer to a wired or wireless network medium.',
        'Wired NICs use RJ45 ports with status LEDs; wireless NICs use radio antennas.',
        'Every NIC carries a unique 48-bit physical MAC address.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 2, '3.2', 'Hub and Repeater',
      'Explain how repeaters and hubs operate and why switches replaced hubs in modern LANs.',
      9, 'hub-repeater',
      [
        {
          title: 'Repeaters Boost Weak Signals',
          body: 'Electrical signals weaken over long copper cables. A repeater works at the Physical layer to amplify or regenerate fading signals so they travel farther without understanding MAC or IP addresses.',
          visualType: 'hub-repeater',
          keyTerms: [
            { term: 'Repeater', definition: 'Layer 1 device that regenerates weakened electrical or optical signals.' },
            { term: 'Attenuation', definition: 'Gradual weakening of a signal as it travels down a long cable.' },
          ],
        },
        {
          title: 'How Legacy Hubs Worked',
          body: 'An Ethernet hub is basically a multi-port repeater. Whenever one PC sends a frame into a hub, the hub blindly copies that signal out to every other port simultaneously.',
          visualType: 'hub-repeater',
          keyTerms: [
            { term: 'Hub', definition: 'Legacy Layer 1 multi-port repeater that broadcasts every frame to all ports.' },
            { term: 'Collision Domain', definition: 'Shared electrical space where two devices talking at once corrupt each other’s signals.' },
          ],
        },
        {
          title: 'Why Switches Replaced Hubs',
          body: 'Because hubs put every computer in one giant collision domain and run half-duplex, adding users slows everyone down and leaks traffic to all ports. Switches isolate every port and deliver full speed.',
          visualType: 'switch-mac-table',
          keyTerms: [
            { term: 'Half-Duplex', definition: 'Only one device can transmit at a time on a shared hub link.' },
            { term: 'Security Risk', definition: 'Any device plugged into a hub can eavesdrop on traffic meant for neighbors.' },
          ],
        },
      ],
      'Repeaters vs Hubs vs Switches', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:25',
      'Repeaters and hubs operate at the Physical layer—they simply repeat raw electrical bits out every port. Because hubs cause collisions and share bandwidth among all users, modern switches completely replaced them.',
      {
        kind: 'match',
        prompt: 'Match each legacy behavior to Repeater or Hub.',
        pairs: [
          { id: 'hr1', left: 'Regenerates a fading signal on a single long run', right: 'Repeater' },
          { id: 'hr2', left: 'Broadcasts every incoming frame out all ports, causing collisions', right: 'Ethernet Hub' },
          { id: 'hr3', left: 'Replaced hubs by giving each port its own private lane', right: 'Ethernet Switch' },
        ],
      },
      [
        'Repeaters regenerate weakening physical signals without inspecting addresses.',
        'Hubs copy every frame to all ports, creating collisions and security risks.',
        'Switches replaced hubs by forwarding frames directly to the target port.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 3, '3.3', 'Switch',
      'Describe how a switch builds a MAC address table and compare managed vs. unmanaged switches.',
      11, 'switch-mac-table',
      [
        {
          title: 'Smart Local Forwarding',
          body: 'A switch connects wired devices inside a LAN at Layer 2 (Data Link). Unlike a hub, a switch inspects the destination MAC address on each frame and sends it only out the specific port where that PC sits.',
          visualType: 'switch-mac-table',
          keyTerms: [
            { term: 'Switch', definition: 'Layer 2 device connecting LAN endpoints using MAC address forwarding.' },
            { term: 'Full-Duplex', definition: 'Sending and receiving data at the exact same time with zero collisions.' },
          ],
        },
        {
          title: 'The MAC Address Table',
          body: 'As devices talk, the switch records each source MAC address alongside the port number it arrived on in its MAC table. If the destination MAC is unknown yet, it floods only that one frame to find it, then learns the port.',
          visualType: 'switch-mac-table',
          keyTerms: [
            { term: 'MAC Address Table', definition: 'Memory lookup table mapping each device MAC address to a physical switch port.' },
            { term: 'Unicast Forwarding', definition: 'Delivering a frame straight to one known destination port.' },
          ],
        },
        {
          title: 'Managed vs. Unmanaged Switches',
          body: 'Unmanaged switches are plug-and-play—great for small home offices or basic lab rooms. Managed switches let admins configure VLANs, port security, and traffic monitoring via CLI or web console.',
          visualType: 'switch-mac-table',
          keyTerms: [
            { term: 'Unmanaged Switch', definition: 'Plug-and-play switch with fixed factory settings and no admin interface.' },
            { term: 'Managed Switch', definition: 'Configurable switch supporting VLANs, QoS, SNMP, and port security.' },
          ],
        },
      ],
      'How Network Switches & MAC Tables Work', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:45',
      'Switches read MAC addresses to build a port-to-MAC lookup table. That lets multiple pairs of lab PCs talk simultaneously at full-duplex Gigabit speed. Managed switches also add VLANs and security controls.',
      {
        kind: 'label',
        prompt: 'Inspect how a switch uses its MAC table to forward a frame from PC-1 to PC-3.',
        visualType: 'switch-mac-table',
        items: [
          { id: 'sw1', label: 'Port 1 (PC-1)', detail: 'Switch learns Source MAC AA:11 is on Port 1.' },
          { id: 'sw2', label: 'MAC Lookup Table', detail: 'Switch checks table and sees Destination MAC CC:33 lives on Port 3.' },
          { id: 'sw3', label: 'Port 3 (PC-3)', detail: 'Frame goes straight to Port 3—Port 2 and Port 4 stay quiet.' },
        ],
      },
      [
        'Switches operate at Layer 2 and build a MAC-to-port lookup table automatically.',
        'Each switch port provides a collision-free, full-duplex connection.',
        'Unmanaged switches are plug-and-play; managed switches add VLANs and admin control.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 4, '3.4', 'Router',
      'Explain how routers forward packets between different networks using routing tables and gateways.',
      12, 'router-gateway',
      [
        {
          title: 'Connecting Separate Networks',
          body: 'While a switch connects devices inside one LAN, a router connects two or more different networks—such as linking your school LAN (192.168.1.0) to your ISP’s WAN. Routers operate at Layer 3 using IP addresses.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Router', definition: 'Layer 3 device forwarding IP packets between separate networks.' },
            { term: 'WAN Port', definition: 'The router interface facing your ISP or external upstream network.' },
          ],
        },
        {
          title: 'Default Gateway and Routing Table',
          body: 'When your PC sends data outside the local room—like opening a website—it sends the packet to its Default Gateway, which is the router’s LAN IP. The router checks its routing table to pick the best next hop.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Default Gateway', definition: 'The router LAN IP address (e.g., 192.168.1.1) where local hosts send outside traffic.' },
            { term: 'Routing Table', definition: 'Map of known IP networks and the next-hop interface for each path.' },
          ],
        },
        {
          title: 'Home vs. Enterprise Routers',
          body: 'A home Wi-Fi router actually bundles a router, small switch, DHCP server, firewall, and wireless access point into one plastic box. Enterprise routers like Cisco rack units focus purely on high-speed routing, redundancy, and security policies.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'All-in-One Home Router', definition: 'Combo unit acting as router, 4-port switch, firewall, and Wi-Fi AP.' },
            { term: 'Enterprise Router', definition: 'Dedicated high-capacity router handling thousands of routes and multiple ISP links.' },
          ],
        },
      ],
      'Routers, Gateways & Routing Tables', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:50',
      'A router connects separate IP networks like your LAN and the internet. Hosts send outside packets to their default gateway, and the router consults its routing table to choose the best path forward.',
      {
        kind: 'label',
        prompt: 'Explore how a router chooses paths between your LAN and the Internet.',
        visualType: 'router-gateway',
        items: [
          { id: 'rt1', label: 'LAN Interface (192.168.1.1)', detail: 'Serves as the Default Gateway for all classroom PCs.' },
          { id: 'rt2', label: 'Routing Table', detail: 'Matches destination IP prefixes to the best outgoing interface.' },
          { id: 'rt3', label: 'WAN Interface', detail: 'Forwards external packets toward the ISP and public internet.' },
        ],
      },
      [
        'Routers link different IP networks together at Layer 3 using IP addresses.',
        'The router LAN IP serves as the Default Gateway for local devices.',
        'Routing tables guide packets along the best path; enterprise routers separate routing from Wi-Fi.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 5, '3.5', 'Modem and ONT',
      'Explain how modems and fiber ONTs convert ISP signals into standard Ethernet for your router.',
      10, 'modem-ont',
      [
        {
          title: 'Translating the ISP Signal',
          body: 'Your ISP delivers internet over telephone copper, coaxial cable, or glass fiber—not plain Ethernet. A modem (modulator-demodulator) translates those outside line signals into digital Ethernet frames your router understands.',
          visualType: 'modem-ont',
          keyTerms: [
            { term: 'Modem', definition: 'Device converting analog/RF ISP signals (DSL or Coax) into digital Ethernet.' },
            { term: 'ISP Line', definition: 'Incoming copper, coaxial, or optical drop line from the street pole.' },
          ],
        },
        {
          title: 'Optical Network Terminal (ONT)',
          body: 'On modern fiber-to-the-home (FTTH) plans, an Optical Network Terminal (ONT) replaces a traditional copper modem. The ONT converts pulses of laser light inside the thin glass fiber into electrical Ethernet.',
          visualType: 'modem-ont',
          keyTerms: [
            { term: 'ONT', definition: 'Optical Network Terminal—the fiber equivalent of a modem converting light to Ethernet.' },
            { term: 'PON', definition: 'Passive Optical Network technology carrying fiber internet across neighborhoods.' },
          ],
        },
        {
          title: 'Modem/ONT vs. Router',
          body: 'A pure modem or ONT bridges you to the ISP, while a router creates your private LAN and Wi-Fi. Many Philippine ISPs provide an all-in-one ONT+Router combo box, or let you plug your own router into the ONT’s LAN1 port.',
          visualType: 'modem-ont',
          keyTerms: [
            { term: 'Bridge Mode', definition: 'Configuring an ISP modem/ONT to pass the public IP straight to your own router.' },
            { term: 'PON / LOS LED', definition: 'Status lights on an ONT; a blinking red LOS light means the fiber line is cut.' },
          ],
        },
      ],
      'Modem vs ONT vs Router', 'https://www.youtube.com/watch?v=Mad4kQ5835Y', '2:30',
      'A modem converts copper or coaxial ISP signals, while an ONT converts fiber optic light pulses into Ethernet. Your router then takes that Ethernet link and distributes IP addresses across your home or campus LAN.',
      {
        kind: 'match',
        prompt: 'Match each edge device or indicator to its job.',
        pairs: [
          { id: 'mo1', left: 'ONT (Optical Network Terminal)', right: 'Converts ISP fiber laser light into Ethernet' },
          { id: 'mo2', left: 'Cable / DSL Modem', right: 'Converts copper phone or coaxial RF signals to Ethernet' },
          { id: 'mo3', left: 'Red LOS LED on ONT', right: 'Indicates broken or unplugged outdoor fiber line' },
        ],
      },
      [
        'Modems translate DSL or coaxial ISP signals into digital Ethernet.',
        'Fiber networks use an ONT to convert optical light pulses into Ethernet.',
        'The modem/ONT connects your building to the ISP; the router manages your local LAN.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 6, '3.6', 'Access Point and Extender',
      'Compare Access Points, Wi-Fi extenders, and Mesh Wi-Fi for expanding wireless coverage.',
      10, 'ap-mesh',
      [
        {
          title: 'Wireless Access Point (AP)',
          body: 'An Access Point plugs directly into a wired switch via Ethernet cable and creates a full-speed Wi-Fi zone. Schools and offices mount ceiling APs in each hallway so every room gets strong, wired-backed Wi-Fi.',
          visualType: 'ap-mesh',
          keyTerms: [
            { term: 'Access Point (AP)', definition: 'Device wired into a switch to broadcast a high-speed Wi-Fi network.' },
            { term: 'PoE (Power over Ethernet)', definition: 'Sending both data and electrical power to ceiling APs over one Cat6 cable.' },
          ],
        },
        {
          title: 'Wi-Fi Extenders / Repeaters',
          body: 'A Wi-Fi extender grabs a weak wireless signal mid-air and rebroadcasts it farther. While cheap and easy to plug into a wall outlet, extenders often cut wireless bandwidth roughly in half.',
          visualType: 'ap-mesh',
          keyTerms: [
            { term: 'Wi-Fi Extender', definition: 'Wireless repeater that amplifies an existing Wi-Fi signal without a cable run.' },
            { term: 'Bandwidth Penalty', definition: 'Speed loss when an extender uses the same radio to receive and re-send.' },
          ],
        },
        {
          title: 'Mesh Wi-Fi Systems',
          body: 'Mesh Wi-Fi replaces a single router with a coordinated team of nodes sharing one network name (SSID). Devices roam seamlessly from room to room without manually switching Wi-Fi names.',
          visualType: 'ap-mesh',
          keyTerms: [
            { term: 'Mesh Wi-Fi', definition: 'Multiple synchronized wireless nodes providing seamless roaming under one SSID.' },
            { term: 'Seamless Roaming', definition: 'Your phone switching smoothly to the nearest node as you walk.' },
          ],
        },
      ],
      'Access Points, Extenders & Mesh Wi-Fi', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:35',
      'Wired Access Points give the fastest coverage across buildings using Ethernet and PoE. Cheap Wi-Fi extenders repeat signals wirelessly at reduced speed, while Mesh Wi-Fi coordinates multiple nodes under one seamless name.',
      {
        kind: 'match',
        prompt: 'Choose the best Wi-Fi expansion tool for each need.',
        pairs: [
          { id: 'ap1', left: 'Ceiling-mounted unit wired to a campus switch via Cat6', right: 'Wireless Access Point (AP)' },
          { id: 'ap2', left: 'Multi-node home system with seamless roaming on one SSID', right: 'Mesh Wi-Fi' },
          { id: 'ap3', left: 'Plug-in wireless repeater with no Ethernet cable (lower speed)', right: 'Wi-Fi Extender' },
        ],
      },
      [
        'Access Points use a wired Ethernet uplink to deliver full-speed Wi-Fi zones.',
        'Wi-Fi extenders repeat signals wirelessly without cables but often halve speed.',
        'Mesh Wi-Fi links multiple nodes under one SSID for smooth roaming.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 7, '3.7', 'Firewall, Gateway, and Bridge',
      'Identify the roles of firewalls, gateways, and bridges and where each sits in a network.',
      10, 'firewall-bridge',
      [
        {
          title: 'Firewall: Network Security Guard',
          body: 'A firewall sits between your trusted private network and the untrusted internet. It inspects incoming and outgoing packets against security rules—allowing web traffic while blocking unauthorized scans or dangerous ports.',
          visualType: 'firewall-bridge',
          keyTerms: [
            { term: 'Firewall', definition: 'Security hardware or software that filters traffic based on IP, port, and rules.' },
            { term: 'Packet Filtering', definition: 'Allowing or dropping packets depending on source, destination, and port.' },
          ],
        },
        {
          title: 'Gateway: Boundary Translator',
          body: 'A gateway serves as the exit doorway between one network and another—or translates between two different protocols or networks. In everyday IP networking, your edge router acts as your Default Gateway.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Gateway', definition: 'Entry/exit point connecting two distinct networks or translating protocols.' },
            { term: 'Perimeter', definition: 'The edge boundary where an internal campus LAN meets the outside ISP.' },
          ],
        },
        {
          title: 'Bridge: Linking Two LAN Segments',
          body: 'A network bridge operates at Layer 2 to join two separate LAN segments into one logical network, filtering traffic by MAC address so local traffic stays on its own side. Modern multi-port switches evolved directly from 2-port bridges.',
          visualType: 'firewall-bridge',
          keyTerms: [
            { term: 'Bridge', definition: 'Layer 2 device connecting two LAN segments and filtering frames by MAC.' },
            { term: 'Wireless Bridge', definition: 'Two directional antennas linking two separate buildings as one LAN.' },
          ],
        },
      ],
      'Firewalls, Gateways & Bridges', 'https://www.youtube.com/watch?v=kDEX1HXybrU', '2:30',
      'A firewall inspects and blocks unsafe traffic at the network border; a gateway acts as the exit doorway or protocol translator between networks; and a bridge joins two LAN segments by MAC address.',
      {
        kind: 'match',
        prompt: 'Match each boundary device to its role.',
        pairs: [
          { id: 'fg1', left: 'Firewall', right: 'Blocks unauthorized incoming ports between LAN and Internet' },
          { id: 'fg2', left: 'Gateway', right: 'Acts as exit point or translator between distinct networks' },
          { id: 'fg3', left: 'Bridge', right: 'Joins two Layer 2 LAN segments using MAC filtering' },
        ],
      },
      [
        'Firewalls inspect traffic and block unauthorized access at network boundaries.',
        'Gateways serve as the exit doorway or translator between different networks.',
        'Bridges join two LAN segments at Layer 2 and filter frames by MAC address.',
      ],
      8
    ),
    makeLesson(
      'mod-3', 8, '3.8', 'Network Cables',
      'Compare UTP (Cat5e, Cat6), fiber optic, and coaxial cables by speed, distance, and interference.',
      11, 'cables-utp-fiber',
      [
        {
          title: 'Unshielded Twisted Pair (UTP): Cat5e & Cat6',
          body: 'UTP cables hold 8 color-coded copper wires twisted into 4 pairs to cancel out electrical interference. Cat5e supports 1 Gbps up to 100 meters; Cat6 adds tighter twists and an internal spline for cleaner 10 Gbps short runs.',
          visualType: 'cables-utp-fiber',
          keyTerms: [
            { term: 'UTP', definition: 'Unshielded Twisted Pair copper cable—the everyday standard for LAN patch drops.' },
            { term: 'Cat5e / Cat6', definition: 'Copper categories rated for 1 Gbps (Cat5e) and up to 10 Gbps (Cat6) up to 100m.' },
          ],
        },
        {
          title: 'Fiber Optic Cable',
          body: 'Fiber optic cables carry pulses of LED or laser light through hair-thin strands of glass or plastic. Fiber travels kilometers without signal loss, supports multi-gigabit trunks, and is 100% immune to lightning and electromagnetic noise.',
          visualType: 'cables-utp-fiber',
          keyTerms: [
            { term: 'Fiber Optic', definition: 'Glass or plastic strands transmitting data as light pulses over long distances.' },
            { term: 'EMI Immunity', definition: 'Inability of electrical motors or power lines to corrupt optical light signals.' },
          ],
        },
        {
          title: 'Coaxial Cable',
          body: 'Coaxial cable wraps a thick solid copper center wire inside foam insulation and braided metal shielding. You still see coaxial cable used for cable TV, broadband cable modems, and outdoor antenna feeders.',
          visualType: 'cables-utp-fiber',
          keyTerms: [
            { term: 'Coaxial', definition: 'Shielded single-core copper cable used in cable TV and broadband feeds.' },
            { term: 'Crosstalk', definition: 'Signal bleed between adjacent copper wires, reduced by twisting pairs.' },
          ],
        },
      ],
      'UTP, Fiber Optic & Coaxial Cables', 'https://www.youtube.com/watch?v=_NX99ad2FBo', '2:45',
      'UTP Cat5e and Cat6 twisted copper cables link PCs to switches up to 100 meters. Coaxial carries shielded RF cable signals. Fiber optic uses light inside glass for multi-kilometer, noise-immune building backbones.',
      {
        kind: 'match',
        prompt: 'Select the right cable for each installation.',
        pairs: [
          { id: 'cb1', left: 'Connecting 30 lab PCs to a switch under 100m', right: 'UTP Cat6' },
          { id: 'cb2', left: 'Linking two campus buildings 600m apart outdoors', right: 'Fiber Optic' },
          { id: 'cb3', left: 'Cable TV broadband feed from street tap to modem', right: 'Coaxial' },
        ],
      },
      [
        'UTP (Cat5e/Cat6) uses twisted copper pairs for LAN drops up to 100 meters.',
        'Fiber optic uses light pulses for multi-kilometer distance and EMI immunity.',
        'Coaxial uses shielded copper cores mainly for cable broadband and RF feeds.',
      ],
      8,
      'wire-dorsu-lab'
    ),
    makeLesson(
      'mod-3', 9, '3.9', 'Connectors and Wiring',
      'Arrange the T568A and T568B RJ45 pinouts and choose straight-through vs. crossover cables.',
      12, 'rj45-t568b',
      [
        {
          title: 'RJ45 Plug and Pin Numbers',
          body: 'An RJ45 connector holds 8 gold-plated contacts. Hold the clear plug with the copper pins facing you and the locking clip away: Pin 1 is on the far left and Pin 8 is on the far right.',
          visualType: 'rj45-t568b',
          keyTerms: [
            { term: 'RJ45', definition: '8-position, 8-contact modular plug crimped onto Ethernet twisted-pair cables.' },
            { term: 'Crimping Tool', definition: 'Hand press that pushes copper RJ45 blades through the 8 wire jackets.' },
          ],
        },
        {
          title: 'T568B vs. T568A Color Standards',
          body: 'T568B (most common in Philippine labs) orders Pins 1–8 as: White-Orange, Orange, White-Green, Blue, White-Blue, Green, White-Brown, Brown. T568A swaps the Orange and Green pairs (Pins 1, 2, 3, 6).',
          visualType: 'rj45-t568b',
          keyTerms: [
            { term: 'T568B', definition: 'Pinout starting with White-Orange, Orange, White-Green, Blue, White-Blue, Green, White-Brown, Brown.' },
            { term: 'T568A', definition: 'Alternative pinout starting with the Green pair on Pins 1–2 and Orange on 3–6.' },
          ],
        },
        {
          title: 'Straight-Through vs. Crossover',
          body: 'Using the same standard on both ends (T568B to T568B) creates a Straight-Through cable for linking unlike devices like PC-to-Switch or Switch-to-Router. Using T568A on one end and T568B on the other makes a Crossover cable for legacy PC-to-PC or Switch-to-Switch links.',
          visualType: 'rj45-t568b',
          keyTerms: [
            { term: 'Straight-Through', definition: 'Both ends match (T568B–T568B); links PC to Switch or Switch to Router.' },
            { term: 'Crossover', definition: 'One end T568A, other end T568B; swaps transmit/receive pairs for like devices.' },
          ],
        },
      ],
      'RJ45 Connectors, T568A & T568B Wiring', 'https://www.youtube.com/watch?v=lullzS740wI', '2:55',
      'Look at the RJ45 gold pins facing you: T568B runs White-Orange, Orange, White-Green, Blue, White-Blue, Green, White-Brown, Brown. Match both ends for Straight-Through cables (PC to Switch), or mix T568A and T568B for a Crossover cable.',
      {
        kind: 'label',
        prompt: 'Inspect the 8 pins of the T568B RJ45 standard below.',
        visualType: 'rj45-t568b',
        items: [
          { id: 'pin12', label: 'Pins 1–2 (WO / O)', detail: 'Transmit Data pair (TX+/TX-) in T568B.' },
          { id: 'pin36', label: 'Pins 3 & 6 (WG / G)', detail: 'Receive Data pair (RX+/RX-) straddling the center Blue pair.' },
          { id: 'pin45', label: 'Pins 4–5 (B / WB)', detail: 'Center Blue pair used for Gigabit data and legacy voice.' },
          { id: 'pin78', label: 'Pins 7–8 (WBr / Br)', detail: 'Brown pair used for Gigabit data and Power over Ethernet (PoE).' },
        ],
      },
      [
        'T568B order is: WO, O, WG, B, WB, G, WBr, Br (clip away, pins facing you).',
        'T568A swaps the Green and Orange pairs on Pins 1, 2, 3, and 6.',
        'Straight-through matches both ends (PC-to-Switch); Crossover mixes A and B.',
      ],
      8,
      'wire-crimping-t568b'
    ),
    makeLesson(
      'mod-3', 10, '3.10', 'Lab: Build a Network',
      'Connect PCs, a switch, a router, and a modem in the 2D Simulation Lab and verify links.',
      15, 'router-gateway',
      [
        {
          title: 'Planning the Physical Chain',
          body: 'Every small campus or office network follows a clear physical order from outside to inside: ISP Modem/ONT feeds the Router WAN port, Router LAN connects to the Switch Uplink, and the Switch fans out to every PC.',
          visualType: 'router-gateway',
          keyTerms: [
            { term: 'Edge-to-Endpoint Path', definition: 'Modem -> Router WAN -> Router LAN -> Switch -> Workstation PCs.' },
            { term: 'Cable Selection', definition: 'Use Straight-Through UTP cables between PCs, switches, routers, and modems.' },
          ],
        },
        {
          title: 'Avoiding Common Wiring Mistakes',
          body: 'Never plug the incoming Modem line straight into a Switch port before the Router—without the Router’s NAT and DHCP, only one device may work or remain unprotected. Double-check WAN vs. LAN ports before crimping.',
          visualType: 'modem-ont',
          keyTerms: [
            { term: 'WAN vs LAN Mistake', definition: 'Plugging the ISP modem into a router LAN port breaks internet sharing.' },
            { term: 'Link Verification', definition: 'Check green link status and test gateway ping after wiring.' },
          ],
        },
        {
          title: 'Ready for the Simulation Bench',
          body: 'Next, watch the quick assembly walkthrough, complete the interactive 2D Simulation Lab on the Try screen, and verify every cable until all links pass!',
          visualType: 'lan-room',
          keyTerms: [
            { term: '2D Wiring Bench', definition: 'Interactive canvas where you connect ports and verify physical links.' },
            { term: 'Continuity Pass', definition: 'Confirmation that all required devices and cables are linked correctly.' },
          ],
        },
      ],
      'How to Wire a Modem, Router, Switch & PCs', 'https://www.youtube.com/watch?v=1z0ULvg_pW8', '2:30',
      'Connect the ISP Modem LAN1 port into your Router WAN port, then wire Router LAN1 to the Switch Uplink, and fan out Straight-Through UTP cables from Switch ports to every student PC.',
      {
        kind: 'simulation',
        prompt: 'Open the 3.10 Lab: Build a Network in the 2D Simulation Lab and connect the Modem, Router, Switch, and PCs.',
        challengeId: 'lab-3-10',
      },
      [
        'Always wire in order: Modem -> Router WAN -> Router LAN -> Switch -> PCs.',
        'Use Straight-Through UTP cables to connect unlike devices.',
        'Verify link lights and test connectivity after assembling the topology.',
      ],
      8,
      'lab-3-10'
    ),
  ],
};
