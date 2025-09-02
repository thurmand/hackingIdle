import { GeneratorDef } from './types';

export const STORAGE_KEY = 'hacking-idle-modular-v1';

export const CRYPTO_DROP_CHANCE_BASE = 0.005;
export const CRYPTO_EVENTS_PER_HOUR_BASE = 2;
export const CRYPTO_BASE_REWARD = 0.00001;

export const UPG_TIME_FACTOR = 0.95;
export const UPG_EPS_FACTOR = 1.05;
export const UPG_CHANCE_FACTOR = 1.1;
export const UPG_PAYOUT_FACTOR = 1.25;

export const SILK_COST_FACTOR = 0.92;
export const SILK_TIME_FACTOR = 0.9;
export const SILK_CRED_FACTOR = 1.15;
export const SILK_CHANCE_FACTOR = 1.25;
export const SILK_PAYOUT_FACTOR = 1.5;
export const SILK_BASE_COST = 0.00001;
export const SILK_GROWTH = 5.0;

/** Much slower, late-game focused scaling */
function growthFor(stageIdx: number, within: number) {
  const base = 1.15 + stageIdx * 0.014; // ~1.15 → ~1.346 across stages
  return +(base + within * 0.0015).toFixed(3);
}
function baseCostFor(id: number) {
  return Math.max(1, Math.floor(12 * Math.pow(1.22, id - 1)));
}
function baseRewardFor(id: number) {
  return Math.max(1, Math.floor(5 * Math.pow(1.135, id - 1)));
}
function baseDurationMsFor(stageIdx: number, within: number) {
  const stageBase = 5_000 + stageIdx * 30_000; // 5s → +30s per stage
  const jitter = within * 1_000; // +0..9s within stage
  return stageBase + jitter;
}

/** 15 stages × 10 items = 150, each with a unique short description */
const STAGES: { stage: string; items: { name: string; desc: string }[] }[] = [
  {
    stage: 'Script Kiddie Tools',
    items: [
      {
        name: 'Port Scanner',
        desc: 'Probes common ports to find anything listening for trouble.',
      },
      {
        name: 'Web Scraper',
        desc: 'Harvests public pages for patterns, emails, and forgotten endpoints.',
      },
      {
        name: 'Default Password Guess',
        desc: 'Cycles factory creds; shocking how often they still work.',
      },
      {
        name: 'Pastebin Dorking',
        desc: 'Digs leaked keys and secrets from public paste sites.',
      },
      {
        name: 'Directory Bruteforce',
        desc: 'Guesses hidden web paths to unlinked admin panels.',
      },
      {
        name: 'Cracked Software Loader',
        desc: 'Seeds cracked apps laced with telemetry and surprises.',
      },
      {
        name: 'Torrent Tracker Leech',
        desc: 'Scrapes swarms, correlates IPs, fingerprints careless seeders.',
      },
      {
        name: 'Cookie Stealer',
        desc: 'Lifts juicy session cookies from poorly secured browsers.',
      },
      {
        name: 'Clipboard Hijack',
        desc: 'Watches clipboard for secrets, swaps crypto addresses.',
      },
      {
        name: 'Extension Sniffer',
        desc: 'Enumerates browser extensions to predict weak points.',
      },
    ],
  },
  {
    stage: 'Basic Social Engineering',
    items: [
      {
        name: 'Phishing Email',
        desc: 'Spoofs senders with urgent tone; low effort, wide net.',
      },
      {
        name: 'Fake Login Page',
        desc: 'Pixel-perfect portal clone vacuuming usernames and passwords.',
      },
      {
        name: 'Catfishing Profile',
        desc: 'Builds trust slowly, harvests answers to reset questions.',
      },
      {
        name: 'USB Drop Attack',
        desc: 'Malicious USBs left where curiosity does the rest.',
      },
      {
        name: 'Vishing Call Tree',
        desc: 'Scripts convincing calls; voice carries authority.',
      },
      {
        name: 'Helpdesk Impersonation',
        desc: 'Pretends IT; asks users to ‘verify’ credentials.',
      },
      {
        name: 'Wi-Fi Honeypot',
        desc: 'Free hotspot, man-in-the-middle menu included.',
      },
      {
        name: 'QR Code Trap',
        desc: 'Stickers redirect phones to malicious short links.',
      },
      {
        name: 'Fake Ticket Reply',
        desc: 'Replies on old tickets, rides existing trust chains.',
      },
      {
        name: 'Gift Card Bait',
        desc: 'Classic grift; urgent favors, irreversible codes.',
      },
    ],
  },
  {
    stage: 'Local Exploits',
    items: [
      {
        name: 'Keylogger Installer',
        desc: 'Captures keystrokes at source; plaintext never lies.',
      },
      {
        name: 'Wi-Fi Packet Sniffer',
        desc: 'Collects handshakes; a good wordlist does wonders.',
      },
      {
        name: 'ARP Spoof',
        desc: 'Poisons caches to reroute packets through you.',
      },
      {
        name: 'SMB Share Crawl',
        desc: 'Maps open shares and reads ‘confidential.xlsx’.',
      },
      {
        name: 'Printer Admin Panel',
        desc: 'Forgotten printers, default creds, broad network reach.',
      },
      {
        name: 'Rogue DHCP',
        desc: 'Issues leases with your DNS; all roads lead to you.',
      },
      {
        name: 'Bluetooth MITM',
        desc: 'Hijacks pairings; mice and phones talk too much.',
      },
      {
        name: 'LAN Sniffer Probe',
        desc: 'Lightweight tap for lateral reconnaissance.',
      },
      {
        name: 'Evil Twin AP',
        desc: 'Clones SSIDs; clients migrate for ‘better’ signal.',
      },
      {
        name: 'Wormable USB Payload',
        desc: 'Auto-runs, enumerates, spreads; sneaker-net speed.',
      },
    ],
  },
  {
    stage: 'Botnet Assembly',
    items: [
      {
        name: 'IoT Camera Hijack',
        desc: 'Default creds + exposed RTSP = free minions.',
      },
      {
        name: 'Router Worm',
        desc: 'Hops firmware bugs across neighborhood gateways.',
      },
      {
        name: 'Spray Swarm',
        desc: 'Mass credential spraying with throttled IP pools.',
      },
      { name: 'DDoS Launcher', desc: 'Volumetric floods on rented bandwidth.' },
      {
        name: 'C2 Beacon Seeder',
        desc: 'Plants quiet callbacks in mundane services.',
      },
      {
        name: 'Rapid Propagation',
        desc: 'Self-spreading module targets top CVEs daily.',
      },
      { name: 'Fast-Flux DNS', desc: 'Rotates A records to bury takedowns.' },
      {
        name: 'Headless Browser Farm',
        desc: 'Simulates users to bypass rate limits.',
      },
      {
        name: 'Stuffing Grid',
        desc: 'Distributes stolen creds across target lists.',
      },
      {
        name: 'Zombie Orchestrator',
        desc: 'Schedules tasks; your army obeys.',
      },
    ],
  },
  {
    stage: 'Darknet Hustles',
    items: [
      {
        name: 'Silk Road Clone',
        desc: 'Rolls your own market; escrow is optional.',
      },
      {
        name: 'Credit Dump Seller',
        desc: 'Packages card dumps by BIN and geo.',
      },
      {
        name: 'Ransomware Locker',
        desc: 'Encrypts endpoints, leaves decryption ‘help’ notes.',
      },
      {
        name: 'Crypto Mixer',
        desc: 'Shuffles coins to frustrate chain analysis.',
      },
      {
        name: 'Bulletproof Hosting',
        desc: 'Resists abuse reports with creative jurisdiction.',
      },
      {
        name: 'Mule Recruiter',
        desc: 'Finds couriers to launder physical goods.',
      },
      {
        name: 'Dead Drop Index',
        desc: 'Coordinates anonymous swaps with map pins.',
      },
      {
        name: 'Stealer Log Exchange',
        desc: 'Buys and sells credential stealer outputs.',
      },
      {
        name: 'Fake KYC Mill',
        desc: 'Generates passable selfies and documents.',
      },
      {
        name: 'Exploit Pack Sub',
        desc: 'Monthly bundle of fresh weaponized bugs.',
      },
    ],
  },
  {
    stage: 'Corporate Espionage',
    items: [
      {
        name: 'Fake Vendor Invoice',
        desc: 'Exploits payable workflows with familiar templates.',
      },
      {
        name: 'Internal Email Spoof',
        desc: 'Targets inbox rules and VIP trust paths.',
      },
      { name: 'CEO Fraud Kit', desc: 'Times requests for wired urgency.' },
      {
        name: 'OAuth Hijack',
        desc: 'Steals refresh tokens; permanent quiet access.',
      },
      {
        name: 'Insider Slack Phish',
        desc: 'Drops scopes that look like harmless bots.',
      },
      {
        name: 'MDM Backdoor',
        desc: 'Enrolls rogue devices as ‘corporate-approved’.',
      },
      {
        name: 'SAML Token Replay',
        desc: 'Abuses federated assertions for privilege.',
      },
      { name: 'Build Pipeline Tap', desc: 'Infects artifacts at the source.' },
      {
        name: 'IdP Admin Lure',
        desc: 'Ropes identity admins into approving you.',
      },
      {
        name: 'Privileged Share Crawler',
        desc: 'Scrapes finance and HR folders quietly.',
      },
    ],
  },
  {
    stage: 'Nation-State Malware',
    items: [
      {
        name: 'Stuxnet-Style Payload',
        desc: 'Targets PLCs with crafted instruction sets.',
      },
      {
        name: 'Supply Chain Poison',
        desc: 'Ships backdoors through trusted updates.',
      },
      {
        name: 'SCADA Override',
        desc: 'Edges into control rooms via forgotten modems.',
      },
      { name: 'Remote Wiper', desc: 'Erases evidence and systems alike.' },
      {
        name: 'Air-Gap Bridge',
        desc: 'Leverages acoustics, light, or humans to cross gaps.',
      },
      { name: 'Rogue CA Cert', desc: 'Forged trust opens every door.' },
      { name: 'UEFI Implant', desc: 'Lives below the OS; reinstalls itself.' },
      { name: 'Kernel Hook Suite', desc: 'Hides processes and tampers logs.' },
      { name: 'Diplomatic Cable Siphon', desc: 'Exfiltrates the spicy memos.' },
      {
        name: 'Covert SATCOM Tap',
        desc: 'Rides narrowband links used in crises.',
      },
    ],
  },
  {
    stage: 'AI-Driven Hacking',
    items: [
      {
        name: 'Adaptive Phishing AI',
        desc: 'Tailors lures to personalities and inbox rhythms.',
      },
      {
        name: 'Obfuscation Engine',
        desc: 'ML remixes payloads to dodge signatures.',
      },
      {
        name: 'Exploit Discovery Model',
        desc: 'Fuzzes at scale, learns promising patterns.',
      },
      {
        name: 'Auto Red-Team Agent',
        desc: 'Plans attacks, revises after each failure.',
      },
      {
        name: 'Lateral Movement Planner',
        desc: 'Graphs privileges and picks cheap routes.',
      },
      {
        name: 'Privilege Graph Optimizer',
        desc: 'Suggests least-resistance privilege escalations.',
      },
      {
        name: 'Log-Tamper GAN',
        desc: 'Synthesizes plausible logs to cover tracks.',
      },
      {
        name: 'Payload Morph Tutor',
        desc: 'Co-creates variants that slip EDR traps.',
      },
      {
        name: 'Defender Evasion Chat',
        desc: 'Conversationally probes controls for blind spots.',
      },
      {
        name: 'AI-C2 Dialogue Layer',
        desc: 'Bots negotiate tasks with your bots.',
      },
    ],
  },
  {
    stage: 'Quantum Exploits',
    items: [
      {
        name: 'Quantum Key Sniffer',
        desc: 'Listens for flawed key exchanges in QKD trials.',
      },
      {
        name: 'Qubit Brute Sequencer',
        desc: 'Cycles decoherence windows for side channels.',
      },
      {
        name: 'Entangled Data Theft',
        desc: 'Abuses entanglement leakage under poor isolation.',
      },
      {
        name: 'Post-Quantum Downgrade',
        desc: 'Forces legacy crypto where you win easily.',
      },
      {
        name: 'Quantum RNG Biaser',
        desc: 'Subtly skews hardware randomness sources.',
      },
      {
        name: 'QKD Session Fork',
        desc: 'Splits sessions without tripping alarms.',
      },
      {
        name: 'Cryo-Controller Patch',
        desc: 'Slides hooks into chilled control stacks.',
      },
      {
        name: 'Quantum Tunnel Piggyback',
        desc: 'Sneaks signals along tunneled anomalies.',
      },
      {
        name: 'Superposition Probe',
        desc: 'Extracts state hints without full collapse.',
      },
      {
        name: 'Quantum Side-Channel',
        desc: 'Picks heat and timing traces from qubits.',
      },
    ],
  },
  {
    stage: 'Planetary Hacks',
    items: [
      {
        name: 'Satellite Spoofer',
        desc: 'Feeds false ephemeris to confuse receivers.',
      },
      {
        name: 'GPS Blackout Cell',
        desc: 'Regional jamming to misplace logistics.',
      },
      {
        name: 'Orbital Laser Uplink',
        desc: 'Requests ‘maintenance’ firing schedules.',
      },
      {
        name: 'Marine Cable Tap',
        desc: 'Monitors backbone traffic at wet landings.',
      },
      {
        name: 'Energy Grid Orchestrator',
        desc: 'Subtle phase shifts ripple across grids.',
      },
      {
        name: '5G Core Shim',
        desc: 'Slides filters into mobile cores at scale.',
      },
      {
        name: 'Weather Sat Scraper',
        desc: 'Tweaks sensor weights to fake storms.',
      },
      {
        name: 'Air Traffic Spoof Mesh',
        desc: 'Ghost planes appear, then vanish politely.',
      },
      {
        name: 'Smart City Override',
        desc: 'Signals streetlights like a maestro.',
      },
      { name: 'Global Ad-Net Poison', desc: 'Turns ads into command relays.' },
    ],
  },
  {
    stage: 'Interstellar Exploits',
    items: [
      {
        name: 'Alien Signal Hijack',
        desc: 'Piggybacks on narrowband chatter from afar.',
      },
      {
        name: 'Dyson Sphere Rootkit',
        desc: 'Hides in mega-structure control loops.',
      },
      {
        name: 'Relay Backdoor',
        desc: 'Slips into deep-space relay schedulers.',
      },
      {
        name: 'FTL Ping Spoofer',
        desc: 'Fakes faster-than-light telemetry headers.',
      },
      {
        name: 'Exoplanet Probe Firmware',
        desc: 'Over-the-cosmos updates, unsigned.',
      },
      {
        name: 'Asteroid Miner Console',
        desc: 'Queues off-hours mining on stolen time.',
      },
      { name: 'Deep Antenna Mule', desc: 'Swaps dish beamtime in your favor.' },
      { name: 'Terraformer Tap', desc: 'Nudges atmospheric recipes quietly.' },
      {
        name: 'Starport Dock Scheduler',
        desc: 'Reserves gates under disposable IDs.',
      },
      {
        name: 'Quantum Beacon Grapple',
        desc: 'Locks onto distant beacons for control.',
      },
    ],
  },
  {
    stage: 'Reality Layer Hacks',
    items: [
      {
        name: 'Simulation Backdoor',
        desc: 'Finds the admin panel behind everything.',
      },
      {
        name: 'Probability Manipulator',
        desc: 'Edges outcomes a few sigma your way.',
      },
      {
        name: 'Physics Engine Exploit',
        desc: 'Abuses integration steps for free energy.',
      },
      {
        name: 'Causality Race',
        desc: 'Triggers events slightly before causes.',
      },
      {
        name: 'Entropy Skimmer',
        desc: 'Saves randomness budget for rainy days.',
      },
      {
        name: 'Render Pipeline Swap',
        desc: 'Hot-swaps shaders for the cosmos.',
      },
      {
        name: 'NPC Script Editor',
        desc: 'Rewrites background character routines.',
      },
      { name: 'Time Step Desync', desc: 'Runs your thread two ticks ahead.' },
      {
        name: 'Collision Mesh Noclip',
        desc: 'Walks through rules, literally.',
      },
      {
        name: 'Save-State Fork',
        desc: 'Branches reality, keeps the best result.',
      },
    ],
  },
  {
    stage: 'Multiverse Breaches',
    items: [
      {
        name: 'Parallel Injection',
        desc: 'Posts packets into adjacent timelines.',
      },
      { name: 'Dimensional C2', desc: 'Command server no one can route to.' },
      {
        name: 'Mirror Credential Bridge',
        desc: 'Swaps auth with your luckier self.',
      },
      {
        name: 'Crossover Tunnel',
        desc: 'Tunnels IO through a world next door.',
      },
      {
        name: 'Variant Admin Enumerator',
        desc: 'Finds versions where you’re already admin.',
      },
      {
        name: 'Schrödinger Vault Peek',
        desc: 'Reads contents until observed otherwise.',
      },
      { name: 'Branch Copier', desc: 'Copies only the parts you like.' },
      {
        name: 'Convergence Router',
        desc: 'Merges timelines with minimal screaming.',
      },
      {
        name: 'Alternate Root Trade',
        desc: 'Barters privileges across universes.',
      },
      { name: 'Many-Worlds Merger', desc: 'Combines wins, discards losses.' },
    ],
  },
  {
    stage: 'Cosmic Root',
    items: [
      {
        name: 'Galaxy Kernel Panic',
        desc: 'Crashes stellar clusters into reboot cycles.',
      },
      {
        name: 'Black Hole Bypass',
        desc: 'Skips event horizon authentication checks.',
      },
      { name: 'Quasar Amplifier Tap', desc: 'Rides jets for long-haul power.' },
      { name: 'Dark Matter Reader', desc: 'Treats the unseen as a database.' },
      {
        name: 'Constellation Switchboard',
        desc: 'Rewires navigation of the stars.',
      },
      { name: 'Nebula Obfuscation', desc: 'Hides signals in cosmic dust.' },
      {
        name: 'Pulsar Timing Skimmer',
        desc: 'Steals nanoseconds for free compute.',
      },
      {
        name: 'Singularity Overflow',
        desc: 'Forces kernel overflows in gravity wells.',
      },
      { name: 'Horizon Logger', desc: 'Writes to disks that shouldn’t exist.' },
      {
        name: 'CMB Injector',
        desc: 'Modulates the microwave background for messages.',
      },
    ],
  },
  {
    stage: 'Universe Root Access',
    items: [
      {
        name: 'Big Bang Recompile',
        desc: 'Relinks creation with your preferred flags.',
      },
      {
        name: 'Physics Override',
        desc: 'Edits constants like toggling features.',
      },
      {
        name: 'Universal Admin Panel',
        desc: 'A dashboard for everything, everywhere.',
      },
      { name: 'Entropy GC', desc: 'Collects cosmic garbage; uptime improves.' },
      { name: 'Reality Hot Reload', desc: 'Applies patches without restarts.' },
      {
        name: 'Time Arrow Reverse',
        desc: 'Rolls causality backward on demand.',
      },
      { name: 'Vacuum State Editor', desc: 'Chooses a nicer ground state.' },
      {
        name: 'Constants Registry Write',
        desc: 'Commits changes to fundamental values.',
      },
      {
        name: 'Anthropic Tweaker',
        desc: 'Raises chances that you exist and win.',
      },
      {
        name: 'Universe Root Access',
        desc: 'Full control; no more permissions needed.',
      },
    ],
  },
];

/** Build the 150 GeneratorDef entries with steep scaling */
export const GENERATORS: GeneratorDef[] = (() => {
  // ---- laddered scaling (self-contained) ----
  const STAGE_SIZE = 10;
  const WITHIN_BASE: Record<number, number> = {
    1: 100,
    2: 5.0,
    3: 2.6,
    4: 2.2,
    5: 2.0,
    6: 1.85,
    7: 1.75,
    8: 1.65,
    9: 1.58,
  };
  const withinMultiplier = (stepWithin: number, stageIdx: number) => {
    if (stepWithin === 1)
      return Math.max(1.5, WITHIN_BASE[1] * Math.pow(0.5, stageIdx)); // big pop, halves per stage, min 1.5×
    return Math.max(1.2, WITHIN_BASE[stepWithin] * Math.pow(0.93, stageIdx)); // gentle decay, min 1.2×
  };
  const stageSpike = (stageIdx: number) =>
    stageIdx <= 0 ? 1.0 : Math.max(1.8, 6.0 * Math.pow(0.9, stageIdx - 1));
  const total = STAGES.reduce((a, s) => a + s.items.length, 0);
  const baseCosts: number[] = new Array(total);
  baseCosts[0] = 1; // first generator cost
  for (let n = 2; n <= total; n++) {
    const i0 = n - 1,
      prev = i0 - 1,
      stage = Math.floor(i0 / STAGE_SIZE),
      within = i0 % STAGE_SIZE;
    baseCosts[i0] = Math.round(
      baseCosts[prev] *
        (within === 0 ? stageSpike(stage) : withinMultiplier(within, stage))
    );
  }
  // -------------------------------------------

  const out: GeneratorDef[] = [];
  let id = 1;
  for (let s = 0; s < STAGES.length; s++) {
    const stage = STAGES[s];
    for (let i = 0; i < stage.items.length; i++, id++) {
      const { name, desc } = stage.items[i];
      out.push({
        id,
        name,
        description: desc,
        baseDurationMs: baseDurationMsFor(s, i),
        baseReward: baseRewardFor(id),
        baseCost: baseCosts[id - 1], // <-- new spiky scaling
        growth: growthFor(s, i),
      });
    }
  }
  return out;
})();

// --- Per-generator upgrade cost tuning (steeper than buying generators) ---
export const GEN_UPGRADE_COST_MULT = {
  time: 2.5, // base multiplier × generator baseCost
  eps: 3.0,
  cchance: 4.0,
  cpayout: 4.5,
} as const;

export const GEN_UPGRADE_GROWTH = {
  time: 2.6, // per-level growth (fast)
  eps: 2.8,
  cchance: 3.2,
  cpayout: 3.4,
} as const;
