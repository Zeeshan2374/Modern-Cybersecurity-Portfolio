export const profile = {
  name: "Zeeshan Alam",
  title: "Cyber Security Analyst",
  company: "Noventiq India",
  city: "Bengaluru, India",
  availability: "Open to Global Opportunities",
  regions:
    "India, UAE, Saudi Arabia, Qatar, Bahrain, Kuwait, Singapore and Europe",
  email: "zalam5577@gmail.com",
  phone: process.env.NEXT_PUBLIC_PHONE,
  linkedin: "https://www.linkedin.com/in/zeeshanalam21/",
  github: "https://github.com/Zeeshan2374",
  pdf: "/resume/Zeeshan_Alam_SOC_Analyst.pdf",
  photo: "/images/zeeshan.webp",
  roles: [
    "SOC Analyst",
    "Microsoft Sentinel Analyst",
    "Threat Detection Enthusiast",
    "Incident Response Analyst",
    "Blue Team Practitioner",
    "KQL Detection Developer",
  ],
  summary:
    "I investigate security alerts, develop KQL detections, and analyze identity and endpoint activity to help organizations identify and respond to cyber threats.",
  about:
    "At Noventiq India, I use Microsoft Sentinel to investigate identity and Microsoft 365 alerts. I check indicators against account activity, prioritize incidents and record the evidence in Freshservice so the next analyst can pick up the investigation.",
  interests:
    "Outside work, I build SOC and digital forensics labs with AWS, Elastic Stack, Splunk, Sysmon and Suricata. I’m particularly interested in detection engineering, threat hunting, cloud security and incident response.",
};
export const jobs = [
  [
    "Noventiq India",
    "Cyber Security Analyst",
    "Jul 2026 – Present",
    "Bengaluru, India",
    "Monitor Sentinel alerts, validate incidents and set severity and priority. Escalate findings using SOC playbooks and track response times against SLAs.",
    "Write and tune KQL across identity and Microsoft 365 logs. Correlate timestamps, IP addresses, accounts and indicators, then record findings and actions in Freshservice.",
    "Microsoft Sentinel · KQL · Freshservice · Microsoft 365 · Azure · Microsoft Defender",
  ],
  [
    "VIEH Group",
    "Cybersecurity Intern, SOC",
    "May – Nov 2026",
    "Remote",
    "Led an intern team working on SIEM deployment, threat detection and incident response.",
    "Coordinated assignments, helped troubleshoot implementations and reviewed research and documentation.",
    "SIEM · Security monitoring · Incident response",
  ],
  [
    "Turbotic Services Pvt. Ltd.",
    "Security Intern",
    "Jan – Mar 2026",
    "Remote",
    "Validated HCL AppScan web findings and documented confirmed issues separately from false positives.",
    "Developed an AI prototype to classify and prioritize SOC alerts. The project placed second in the Turbotic AI Hackathon.",
    "HCL AppScan · Web security · Alert classification",
  ],
];
export const skills = [
  [
    "SIEM & monitoring",
    "Microsoft Sentinel,Splunk,Elastic Stack,Kibana,Suricata IDS/IPS",
    "Build a view of authentication activity and pivot into the underlying events.",
    0,
  ],
  [
    "Security operations",
    "Alert Triage,Incident Investigation,IOC Analysis,Incident Validation,Incident Escalation,Threat Hunting,Threat Detection,Incident Response,Log Analysis,Severity Prioritization,SLA Monitoring",
    "Validate the alert, scope affected entities and record why escalation is warranted.",
    2,
  ],
  [
    "Cloud & identity",
    "Microsoft Azure,Microsoft Defender,Active Directory,Microsoft 365,AWS,Windows Event Logs",
    "Compare identity activity with device evidence and cloud audit history.",
    0,
  ],
  [
    "Queries & scripting",
    "KQL,SPL,Python,Bash,PowerShell",
    "Group related events and turn repeatable checks into detection logic.",
    2,
  ],
  [
    "Security tools",
    "Sysmon,Wireshark,Nmap,Burp Suite,Metasploit,HCL AppScan,Freshservice",
    "Collect evidence, validate security findings and document the investigation.",
    1,
  ],
  [
    "Systems & networks",
    "Windows,Linux,TCP/IP,DNS,VPN,OSI Model",
    "Connect host timelines with network flows and name resolution.",
    1,
  ],
  [
    "Frameworks",
    "MITRE ATT&CK,NIST CSF,OWASP Top 10,Cyber Kill Chain",
    "Organize findings by behavior, risk and response stage.",
    0,
  ],
] as const;
export const projects = [
  {
    title: "Cloud SOC & DFIR Lab",
    stack: "AWS · Elastic Stack · Fleet · Kibana · Sysmon · Windows Defender",
    summary:
      "A centralized view of Windows and Linux activity, from raw endpoint logs to authentication dashboards.",
    problem:
      "How can an analyst distinguish a failed login burst from activity that needs a deeper device investigation?",
    nodes: [
      "AWS hosts",
      "Windows + Linux",
      "Elastic Agent",
      "Elastic Stack",
      "Kibana",
      "Detection",
    ],
    steps: [
      "Group the lab endpoints in a cloud environment.",
      "Collect Windows logons, Sysmon and Defender events alongside Linux SSH logs.",
      "Manage agent policies in Fleet and forward selected telemetry.",
      "Index records with consistent host and timestamp fields.",
      "Compare SSH and RDP failures to successful sign-ins on the same hosts.",
      "Review simulated brute-force alerts against MITRE ATT&CK T1110.",
    ],
    result:
      "Built authentication dashboards and mapped simulated login detections to ATT&CK. A failure count becomes more useful when the analyst can immediately inspect the next successful session.",
  },
  {
    title: "Operation ShadowTrace",
    stack: "AWS · Suricata · Wireshark · PCAP · Windows forensics",
    summary:
      "A cloud-hosted investigation CTF connecting a phishing alert to network callbacks, PowerShell activity and lateral movement.",
    problem:
      "Which host events and network flows belong to the same incident? Explore a synthetic reconstruction in UTC.",
    nodes: [
      "Alert",
      "Collect",
      "Network",
      "Endpoint",
      "Correlate",
      "Findings",
      "Contain",
      "Report",
    ],
    steps: [
      "09:10 • Mail filter flags a link sent to ivy@example.org.",
      "09:12 • Preserve message headers, the PCAP and WS-07 process events. Record collection times.",
      "09:14 • PCAP summary shows five evenly spaced TLS connections to 192.0.2.44. Encrypted content is unknown.",
      "09:15 • WS-07 logged a browser child process launching PowerShell outside the maintenance window.",
      "09:17 • A new network logon from WS-07 to WS-12 used the recipient’s account.",
      "09:20 • Evidence supports suspected command and control and possible lateral movement. Data loss remains unconfirmed.",
      "09:22 • Recommend authorized isolation of WS-07, session review and evidence preservation on WS-12.",
      "09:30 • Escalate both devices and one identity. Attach the flow times and process ancestry. Request a scope review for other recipients.",
    ],
    result:
      "The CTF brings packet analysis and endpoint investigation into one timeline. Regular connections alone cannot establish intent.",
  },
  {
    title: "SOC Alert Investigation Playbook",
    stack: "Microsoft Sentinel · KQL · Microsoft 365",
    summary:
      "Searchable investigation guides for identity, email, network and threat intelligence alerts.",
    problem: "How can the next analyst reproduce a triage decision?",
    nodes: ["Trigger", "Evidence", "Disposition"],
    steps: [
      "Identify the alert rule and affected entities.",
      "Query the relevant logs and test a benign explanation.",
      "Record scope, confidence and next action.",
    ],
    result:
      "Reusable checklists pair detection logic with false-positive checks and escalation criteria. A useful handover records what is still unknown.",
    url: profile.github + "/SOC-Alert-Investigation-Playbook",
  },
];
type Cert = {
  code: string;
  name: string;
  issuer: string;
  status: string;
  skills: string;
  issued?: string;
  expires?: string;
  url?: string;
  pdf?: string;
};
export const certs: Cert[] = [
  {
    code: "SC-200",
    name: "Security Operations Analyst Associate",
    issuer: "Microsoft",
    status: "Earned",
    skills: "Microsoft Sentinel, incident investigation and threat hunting",
  },
  {
    code: "CEH v13",
    name: "Certified Ethical Hacker",
    issuer: "EC-Council",
    status: "Earned",
    skills: "Vulnerability assessment, network and web security",
  },
  {
    code: "SC-500",
    name: "Cloud and AI Security Engineer Associate",
    issuer: "Microsoft",
    status: "Pending confirmation",
    skills: "Cloud and AI security • certification status unconfirmed",
  },
];
export const degree = [
  "Bachelor of Engineering",
  "Computer Science and Engineering",
  "Visvesvaraya Technological University, India",
  "2022 – 2025",
  "8.33/10 CGPA",
];
export const wins = [
  "Runner-up • Turbotic AI Hackathon",
  "Built an AI prototype to classify and prioritize SOC alerts.",
  "Led cybersecurity interns at VIEH Group.",
  "Built practical SOC labs and mapped detections to ATT&CK.",
  "Documented alert investigations in reusable playbooks.",
];
export const nav = {
  home: "Home",
  about: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  lab: "SOC Lab",
  certifications: "Certifications",
  education: "Education",
  achievements: "Achievements",
  github: "GitHub",
  terminal: "Terminal",
  resume: "Resume",
  contact: "Contact",
};
