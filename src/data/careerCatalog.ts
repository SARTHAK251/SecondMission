import type { CareerDefinition } from "@/types/career";

/**
 * Curated civilian career catalogue for military veterans transitioning
 * into the civilian workforce (Operations, Supply Chain, Tech, Security, Management).
 */
export const CAREER_CATALOG: CareerDefinition[] = [
  // 1. Operations
  {
    id: "operations-manager",
    title: "Operations Manager",
    industry: "Operations",
    seniority_level: "Mid",
    min_education_rank: 4, // Bachelor's
    core_competencies: [
      "Operational Planning",
      "Process Optimization",
      "Resource Allocation",
      "Cross-Functional Leadership",
      "Performance Monitoring",
    ],
    matched_categories: [
      "Operations Management",
      "Operational Planning",
      "Resource Management",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: [
      "Lean Six Sigma Green/Black Belt",
      "PMP (Project Management Professional)",
    ],
    summary:
      "Leads business workflows, staffing capacity, performance KPIs, and multi-team productivity across daily facility operations.",
    required_skills: [
      "Process Improvement",
      "Team Leadership",
      "Operational Execution",
      "Inventory & Asset Control",
    ],
  },
  {
    id: "operations-supervisor",
    title: "Operations Supervisor",
    industry: "Operations",
    seniority_level: "Entry",
    min_education_rank: 2, // Technical Academy / Diploma
    core_competencies: [
      "Shift Supervision",
      "Standard Operating Procedures (SOP)",
      "Safety Compliance",
      "Team Coordination",
    ],
    matched_categories: [
      "Operations Management",
      "Combat Arms & Tactical Field Operations",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: ["OSHA 30", "Lean Six Sigma"],
    summary:
      "Directs frontline operational shifts, ensures workplace adherence to safety and SOP standards, and mentors junior personnel.",
    required_skills: [
      "Team Supervision",
      "Workplace Safety",
      "Daily Operational Reporting",
      "Escalation Management",
    ],
  },
  {
    id: "quality-compliance-officer",
    title: "Quality Assurance & Process Compliance Officer",
    industry: "Operations",
    seniority_level: "Mid",
    min_education_rank: 3, // Associate / Technical
    core_competencies: [
      "Regulatory Compliance",
      "Quality Assurance",
      "Audit & Inspection",
      "Process Standardization",
    ],
    matched_categories: [
      "Compliance & Quality",
      "Operations Management",
      "Engineering, Maintenance & Ordnance",
    ],
    preferred_certifications: ["Lean Six Sigma Green/Black Belt", "ISO Auditor", "OSHA 30"],
    summary:
      "Conducts rigorous operational inspections, enforces statutory compliance, and designs standardized quality frameworks.",
    required_skills: [
      "Quality Control",
      "Root Cause Analysis",
      "Safety Auditing",
      "Compliance Documentation",
    ],
  },

  // 2. Logistics & Supply Chain
  {
    id: "logistics-supply-chain-coordinator",
    title: "Logistics & Supply Chain Coordinator",
    industry: "Logistics and Supply Chain",
    seniority_level: "Entry",
    min_education_rank: 3, // Associate / Diploma
    core_competencies: [
      "Inventory Management",
      "Freight & Route Coordination",
      "Dispatch Scheduling",
      "Vendor Tracking",
    ],
    matched_categories: [
      "Logistics",
      "Supply Chain",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: ["CDL-A Commercial Driver", "Lean Six Sigma"],
    summary:
      "Coordinates material movements, monitors dispatch timelines, tracks shipment milestones, and verifies warehouse receipt records.",
    required_skills: [
      "Inventory Tracking",
      "Material Handling",
      "Dispatch Management",
      "Documentation & Invoicing",
    ],
  },
  {
    id: "warehouse-distribution-manager",
    title: "Warehouse & Distribution Hub Manager",
    industry: "Logistics and Supply Chain",
    seniority_level: "Mid",
    min_education_rank: 3,
    core_competencies: [
      "Warehouse Operations",
      "Inventory Accountability",
      "Material Handling Equipment",
      "Distribution Staging",
    ],
    matched_categories: [
      "Logistics",
      "Supply Chain Operations",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: ["OSHA 30", "Lean Six Sigma", "APICS CLTD"],
    summary:
      "Directs high-throughput warehousing facilities, oversees inventory staging, enforces 100% material accountability, and optimizes throughput.",
    required_skills: [
      "Inventory Staging",
      "Stock Reconciliation",
      "Warehouse Safety",
      "Staff Coordination",
    ],
  },
  {
    id: "fleet-transportation-manager",
    title: "Fleet & Transportation Operations Manager",
    industry: "Logistics and Supply Chain",
    seniority_level: "Mid",
    min_education_rank: 2,
    core_competencies: [
      "Fleet Maintenance",
      "Transit Route Planning",
      "Vehicle Safety Compliance",
      "Driver Oversight",
    ],
    matched_categories: [
      "Logistics",
      "Transport Operations",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: ["CDL-A Commercial Driver", "OSHA 30"],
    summary:
      "Manages commercial vehicular fleets, coordinates multimodal transit, monitors preventative vehicle maintenance, and enforces transit regulations.",
    required_skills: [
      "Route Optimization",
      "Preventative Maintenance",
      "Driver Scheduling",
      "Transit Safety",
    ],
  },
  {
    id: "procurement-vendor-specialist",
    title: "Procurement & Vendor Relations Specialist",
    industry: "Logistics and Supply Chain",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: [
      "Supplier Negotiations",
      "Contract Lifecycle Management",
      "Purchase Order Reconciliation",
      "Vendor Risk Evaluation",
    ],
    matched_categories: [
      "Procurement & Purchasing",
      "Logistics",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: ["CSCP", "Lean Six Sigma", "CIPS"],
    summary:
      "Sources critical materials, evaluates supplier reliability, negotiates corporate vendor contracts, and manages supply chain continuity.",
    required_skills: [
      "Vendor Management",
      "Contract Negotiation",
      "Cost Optimization",
      "Purchase Reconciliation",
    ],
  },

  // 3. Project Management
  {
    id: "project-manager-pmo",
    title: "Project / Program Manager",
    industry: "Project Management",
    seniority_level: "Senior",
    min_education_rank: 4,
    core_competencies: [
      "Milestone Scheduling",
      "Cross-Departmental Stakeholder Alignment",
      "Budget Oversight",
      "Risk Mitigation Planning",
    ],
    matched_categories: [
      "Project Management",
      "Strategic Planning",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: [
      "PMP (Project Management Professional)",
      "Scrum Master (CSM)",
      "Lean Six Sigma Green/Black Belt",
    ],
    summary:
      "Orchestrates enterprise projects from kickoff to completion, controlling scopes, schedules, risk mitigations, and cross-functional teams.",
    required_skills: [
      "Project Governance",
      "Stakeholder Communication",
      "Risk Mitigation",
      "Scope & Timeline Management",
    ],
  },
  {
    id: "project-coordinator-associate",
    title: "Project Coordinator & Delivery Associate",
    industry: "Project Management",
    seniority_level: "Entry",
    min_education_rank: 3,
    core_competencies: [
      "Task Tracking",
      "Status Reporting",
      "Meeting Facilitation",
      "Deliverable Monitoring",
    ],
    matched_categories: [
      "Project Management",
      "Operations Management",
      "Administration",
    ],
    preferred_certifications: ["CAPM", "Scrum Master (CSM)"],
    summary:
      "Supports project leads by tracking sub-deliverables, documenting meeting outcomes, consolidating status dashboards, and unblocking daily dependencies.",
    required_skills: [
      "Timeline Tracking",
      "Meeting Documentation",
      "Action Item Follow-up",
      "Status Dashboards",
    ],
  },

  // 4. Corporate Security and Risk
  {
    id: "corporate-security-manager",
    title: "Corporate Security & Asset Protection Manager",
    industry: "Corporate Security and Risk",
    seniority_level: "Senior",
    min_education_rank: 3,
    core_competencies: [
      "Physical Security Infrastructure",
      "Threat Assessment",
      "Access Control Protocols",
      "Emergency Evacuation Planning",
    ],
    matched_categories: [
      "Security & Asset Protection",
      "Security, Law Enforcement & Intelligence",
      "Combat Arms & Tactical Field Operations",
    ],
    preferred_certifications: ["CPP (Certified Protection Professional)", "PSP", "OSHA 30"],
    summary:
      "Protects enterprise corporate personnel, corporate campuses, data centers, and physical assets against physical and unauthorized access breaches.",
    required_skills: [
      "Physical Security Surveys",
      "Access Control Management",
      "Guard Force Supervision",
      "Incident Investigation",
    ],
  },
  {
    id: "loss-prevention-specialist",
    title: "Physical Security & Loss Prevention Specialist",
    industry: "Corporate Security and Risk",
    seniority_level: "Entry",
    min_education_rank: 1, // High School
    core_competencies: [
      "Perimeter Surveillance",
      "Incident Reporting",
      "CCTV Monitoring",
      "Patrol Oversight",
    ],
    matched_categories: [
      "Security & Protection",
      "Security, Law Enforcement & Intelligence",
      "Combat Arms & Tactical Field Operations",
    ],
    preferred_certifications: ["Security Guard License", "First Aid / CPR"],
    summary:
      "Conducts perimeter monitoring, verifies visitor credentials, investigates asset loss, and responds immediately to physical safety alarms.",
    required_skills: [
      "CCTV & Access Review",
      "Perimeter Patrol",
      "Emergency Escalation",
      "Incident Documentation",
    ],
  },
  {
    id: "crisis-continuity-lead",
    title: "Crisis Management & Business Continuity Lead",
    industry: "Corporate Security and Risk",
    seniority_level: "Senior",
    min_education_rank: 4,
    core_competencies: [
      "Crisis Response Protocols",
      "Business Continuity Planning",
      "Disaster Recovery Coordination",
      "Executive Briefings",
    ],
    matched_categories: [
      "Risk & Crisis Management",
      "Security, Law Enforcement & Intelligence",
      "Strategic Planning",
    ],
    preferred_certifications: ["CBCP", "ISO 22301 Lead Auditor", "PMP"],
    summary:
      "Develops organizational contingency plans, conducts simulated crisis drills, and coordinates emergency response during natural or operational disruptions.",
    required_skills: [
      "Emergency Protocol Design",
      "Business Impact Analysis",
      "Crisis Simulation Drills",
      "Executive Advisory",
    ],
  },
  {
    id: "risk-compliance-analyst",
    title: "Enterprise Risk & Compliance Analyst",
    industry: "Corporate Security and Risk",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: [
      "Risk Assessment",
      "Internal Audit Verification",
      "Policy Enforcement",
      "Compliance Governance",
    ],
    matched_categories: [
      "Risk & Compliance",
      "Security, Law Enforcement & Intelligence",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: ["CRISC", "CISM", "Lean Six Sigma"],
    summary:
      "Audits operational and security procedures against regulatory frameworks, quantifies risk exposures, and provides remediation roadmaps.",
    required_skills: [
      "Risk Identification",
      "Policy Auditing",
      "Reporting & Metrics",
      "Corrective Action Tracking",
    ],
  },

  // 5. Information Technology
  {
    id: "it-systems-administrator",
    title: "IT Support & Systems Administrator",
    industry: "Information Technology",
    seniority_level: "Mid",
    min_education_rank: 3,
    core_competencies: [
      "Operating System Administration",
      "Hardware Troubleshooting",
      "User Account Provisioning",
      "Network Connectivity Diagnostics",
    ],
    matched_categories: [
      "IT Infrastructure",
      "Communications, IT & Cybersecurity",
    ],
    preferred_certifications: [
      "CompTIA Network+",
      "CompTIA Security+",
      "Microsoft Certified: Azure Fundamentals",
    ],
    summary:
      "Maintains enterprise endpoints, server infrastructure, directory services, and hardware stability for corporate end-users.",
    required_skills: [
      "System Configuration",
      "Troubleshooting",
      "Active Directory / Identity",
      "Network Support",
    ],
  },
  {
    id: "cybersecurity-operations-analyst",
    title: "Cybersecurity Operations Analyst",
    industry: "Information Technology",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: [
      "Security Information & Event Management (SIEM)",
      "Vulnerability Scanning",
      "Security Incident Response",
      "Firewall & Endpoint Monitoring",
    ],
    matched_categories: [
      "Cybersecurity",
      "Communications, IT & Cybersecurity",
      "Security, Law Enforcement & Intelligence",
    ],
    preferred_certifications: [
      "CompTIA Security+",
      "CISSP",
      "CEH (Certified Ethical Hacker)",
    ],
    summary:
      "Monitors network telemetry for anomalies, investigates intrusion alerts, patches security vulnerabilities, and protects digital perimeter defenses.",
    required_skills: [
      "Threat Hunting",
      "Log Analysis",
      "Incident Containment",
      "Security Controls Implementation",
    ],
  },
  {
    id: "network-operations-specialist",
    title: "Network Operations Center (NOC) Specialist",
    industry: "Information Technology",
    seniority_level: "Entry",
    min_education_rank: 2,
    core_competencies: [
      "Network Monitoring",
      "Router & Switch Diagnostics",
      "Telecommunication Link Maintenance",
      "Outage Escalation",
    ],
    matched_categories: [
      "Telecommunications",
      "Communications, IT & Cybersecurity",
    ],
    preferred_certifications: ["CompTIA Network+", "CCNA"],
    summary:
      "Monitors high-availability network backbones 24/7, detects packet loss and hardware disconnects, and coordinates restoration workorders.",
    required_skills: [
      "Ping / Traceroute Diagnostics",
      "Telemetry Monitoring",
      "Network Incident Ticketing",
      "Hardware Reset Protocols",
    ],
  },

  // 6. Administration and Facilities
  {
    id: "facilities-infrastructure-manager",
    title: "Facilities & Campus Operations Manager",
    industry: "Administration and Facilities",
    seniority_level: "Senior",
    min_education_rank: 3,
    core_competencies: [
      "Building Automation & HVAC",
      "Facility Safety Audits",
      "Vendor Contractor Management",
      "Space Utilization Planning",
    ],
    matched_categories: [
      "Facilities & Maintenance",
      "Engineering, Maintenance & Ordnance",
      "Operations, Logistics & Supply Chain",
    ],
    preferred_certifications: ["OSHA 30", "FMP (Facility Management Professional)"],
    summary:
      "Oversees corporate facility operations, manages vendor maintenance contracts, coordinates building systems, and ensures workplace safety compliance.",
    required_skills: [
      "Physical Plant Oversight",
      "Contractor Management",
      "Energy & Utility Management",
      "Workplace Safety Inspections",
    ],
  },
  {
    id: "administrative-operations-lead",
    title: "Administrative & Office Operations Lead",
    industry: "Administration and Facilities",
    seniority_level: "Mid",
    min_education_rank: 3,
    core_competencies: [
      "Office Budget Tracking",
      "Records & Documentation Systems",
      "Administrative Workflow Optimization",
      "Executive Support Coordination",
    ],
    matched_categories: [
      "Administration",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: ["Lean Six Sigma", "PMP"],
    summary:
      "Directs daily general administration, streamlines internal documentation, supervises clerical staff, and manages office supply channels.",
    required_skills: [
      "Document Governance",
      "Office Procurement",
      "Internal Communications",
      "Schedule Coordination",
    ],
  },
  {
    id: "maintenance-utilities-supervisor",
    title: "Equipment Maintenance & Utilities Supervisor",
    industry: "Administration and Facilities",
    seniority_level: "Mid",
    min_education_rank: 2,
    core_competencies: [
      "Preventative Maintenance Schedules",
      "Electrical & Mechanical Troubleshooting",
      "Equipment Asset Tagging",
      "Tooling & Spares Accountability",
    ],
    matched_categories: [
      "Equipment Maintenance",
      "Engineering, Maintenance & Ordnance",
    ],
    preferred_certifications: ["OSHA 30", "Certified Maintenance & Reliability Tech"],
    summary:
      "Supervises technicians executing planned equipment maintenance, minimizes downtime on critical utilities, and tracks replacement spares.",
    required_skills: [
      "Diagnostic Troubleshooting",
      "Spares Inventory Control",
      "Maintenance Workorders",
      "Workshop Safety Protocol",
    ],
  },

  // 7. Training and Human Resources
  {
    id: "corporate-training-specialist",
    title: "Corporate Trainer & Instructional Specialist",
    industry: "Training and Human Resources",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: [
      "Instructional Design",
      "Curriculum Delivery",
      "Cohort Performance Evaluation",
      "Training Needs Analysis",
    ],
    matched_categories: [
      "Training & Instruction",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: ["PMP", "Certified Professional in Learning & Performance"],
    summary:
      "Designs and conducts corporate onboarding, technical training modules, and leadership upskilling cohorts for enterprise staff.",
    required_skills: [
      "Classroom & Digital Facilitation",
      "Learning Material Authoring",
      "Skills Gap Assessment",
      "Feedback Surveys & Metrics",
    ],
  },
  {
    id: "hr-operations-specialist",
    title: "Human Resources Operations Specialist",
    industry: "Training and Human Resources",
    seniority_level: "Mid",
    min_education_rank: 4,
    core_competencies: [
      "Personnel Records Management",
      "Onboarding & Offboarding Lifecycle",
      "Workforce Policy Implementation",
      "Employee Relations",
    ],
    matched_categories: [
      "Human Resources",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: ["SHRM-CP", "PHR"],
    summary:
      "Manages HR operational workflows, employee data compliance, statutory documentation, and benefits onboarding support.",
    required_skills: [
      "HRIS Administration",
      "Onboarding Coordination",
      "Policy Compliance",
      "Employee Inquiry Resolution",
    ],
  },
  {
    id: "leadership-development-lead",
    title: "Leadership & Team Development Lead",
    industry: "Training and Human Resources",
    seniority_level: "Senior",
    min_education_rank: 4,
    core_competencies: [
      "Mentorship Program Management",
      "Executive Coaching",
      "Organizational Culture Programs",
      "Team Dynamics Coaching",
    ],
    matched_categories: [
      "Leadership Development",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: ["PMP", "ICF Coaching", "Lean Six Sigma"],
    summary:
      "Mentors frontline and mid-level corporate managers in team accountability, resilient decision-making, and high-performance team culture.",
    required_skills: [
      "Leadership Mentoring",
      "Change Management",
      "Cross-Functional Team Culture",
      "Talent Retention Planning",
    ],
  },

  // 8. Business Management
  {
    id: "general-operations-manager",
    title: "General Business Operations Lead",
    industry: "Business Management",
    seniority_level: "Senior",
    min_education_rank: 4,
    core_competencies: [
      "Strategic Business Execution",
      "P&L Operational Review",
      "Departmental Resource Coordination",
      "Cross-Functional Governance",
    ],
    matched_categories: [
      "Business Operations",
      "Operations Management",
      "Executive Leadership & Personnel Administration",
    ],
    preferred_certifications: [
      "PMP (Project Management Professional)",
      "Lean Six Sigma Green/Black Belt",
    ],
    summary:
      "Oversees multi-departmental business execution, monitors operational spend, enforces policy compliance, and ensures departmental delivery targets.",
    required_skills: [
      "Operational Governance",
      "Executive Reporting",
      "Resource Optimization",
      "Team Leadership",
    ],
  },
  {
    id: "field-service-operations-lead",
    title: "Field Service & Technical Support Operations Lead",
    industry: "Business Management",
    seniority_level: "Mid",
    min_education_rank: 3,
    core_competencies: [
      "Field Dispatch Management",
      "Client Service Level Agreements (SLA)",
      "Technician Routing",
      "Customer Escalation Handling",
    ],
    matched_categories: [
      "Field Services",
      "Operations, Logistics & Supply Chain",
      "Engineering, Maintenance & Ordnance",
    ],
    preferred_certifications: ["OSHA 30", "Lean Six Sigma"],
    summary:
      "Directs mobile field support technicians, ensures stringent SLA compliance for on-site client equipment repairs, and resolves escalated service tickets.",
    required_skills: [
      "SLA Management",
      "Field Technician Coordination",
      "Incident Escalation",
      "Customer Satisfaction Tracking",
    ],
  },
];
