export const clients = [
  {
    name: "Al Noor Hypermarket",
    contact: "Rahman",
    phone: "+91 98470 11223",
    type: "Active",
    owner: "Shafeek",
    due: "Follow-up today",
  },
  {
    name: "BluePeak Interiors",
    contact: "Nisha",
    phone: "+91 97455 88771",
    type: "Lead",
    owner: "Anas",
    due: "Proposal pending",
  },
  {
    name: "Metro Dental Care",
    contact: "Dr. Vivek",
    phone: "+91 98950 44012",
    type: "Subscription",
    owner: "Favas",
    due: "Renewal in 7 days",
  },
];

export const projects = [
  {
    name: "Main road LED signboard",
    client: "Al Noor Hypermarket",
    manager: "Shafeek",
    status: "Active",
    due: "Jul 18, 2026",
  },
  {
    name: "Corporate website redesign",
    client: "BluePeak Interiors",
    manager: "Anas",
    status: "Waiting for client",
    due: "Jul 22, 2026",
  },
  {
    name: "Clinic branding refresh",
    client: "Metro Dental Care",
    manager: "Favas",
    status: "Planned",
    due: "Aug 02, 2026",
  },
];

export const tasks = [
  {
    title: "Prepare signboard measurement sheet",
    project: "Main road LED signboard",
    owner: "Shafeek",
    priority: "High",
    status: "Due today",
  },
  {
    title: "Send homepage approval message",
    project: "Corporate website redesign",
    owner: "Anas",
    priority: "Normal",
    status: "Waiting",
  },
  {
    title: "Collect vendor quote for acrylic work",
    project: "Clinic branding refresh",
    owner: "Favas",
    priority: "High",
    status: "Tomorrow",
  },
];

export const followUps = [
  {
    client: "Al Noor Hypermarket",
    type: "Call",
    owner: "Shafeek",
    time: "10:30 AM",
    note: "Confirm invoice email and installation date.",
  },
  {
    client: "BluePeak Interiors",
    type: "WhatsApp",
    owner: "Anas",
    time: "02:00 PM",
    note: "Ask for content approval.",
  },
  {
    client: "Metro Dental Care",
    type: "Email",
    owner: "Favas",
    time: "04:30 PM",
    note: "Send subscription renewal reminder.",
  },
];
