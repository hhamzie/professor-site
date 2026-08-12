import { defineProfile } from "./types";

export const bentonHCalhoun = defineProfile({
  slug: "benton-h-calhoun",
  name: "Benton H. Calhoun",
  title: "Professor",
  department: "Electrical and Computer Engineering",
  image:
    "https://engineering.virginia.edu/sites/default/files/styles/square_thumb/public/2024-05/BCalhoun_headshot_2021.jpg?h=9760a2c3&itok=53X6EX8u",
  bio: "Benton H. Calhoun is a professor of electrical and computer engineering at the University of Virginia and leads the Robust Low Power VLSI Group in Link Lab. His work connects ultra-low-power circuit design with wearable sensing, battery-free systems, and energy harvesting for embedded devices that operate in the real world.",
  researchInterests: [
    "Internet of Things",
    "Low Power Design",
    "VLSI Design",
    "Embedded Systems",
    "Energy Harvesting",
    "Battery-Free Wearable Sensing",
  ],
  associations: [
    "Robust Low Power VLSI Group",
    "Link Lab",
    "NSF ASSIST Center",
    "National Academy of Inventors, Senior Member",
    "IEEE Fellow",
  ],
  grantHistory: [
    "NSF ASSIST Center award on advanced self-powered systems for integrated sensor technologies (2012-2022, via NC State).",
    "IARPA contract through Nautilus Defense on low-power hardware and basic research systems (2023-2027).",
    "IARPA contract through Leidos on applied low-power hardware research (2023-2026).",
    "Sandia National Laboratories award on monolithic ultra-low-power chemical sensing (2022-2024).",
    "DARPA-supported project through the University of Michigan on fully autonomous SoC synthesis using synthesizable analog circuits (2018-2022).",
    "U.S. Air Force award through MIT on the NanoSIF nanowatt system-in-fiber program (2020-2023).",
    "U.S. Department of Energy project on improving the energy efficiency of wireless communication circuitry in miscellaneous electric loads (2018-2019).",
    "Novo Nordisk project on an ultra-low-power BLE-connected system for smart insulin pens (2018-2020).",
  ],
  industryPartners: ["Everactive (formerly PsiKick)", "Novo Nordisk"],
  disclosures: [
    "2026 disclosure for a 93%-efficient buck converter designed to handle variable embroidered-yarn inductance in battery-powered in-textile systems.",
    "2025 disclosure for a temperature-stable reference generation technique using switch-free time-domain resistor modulation.",
    "2025 disclosure for THReaD, a fault-tolerant high-speed network architecture for e-textiles with cooperative power management.",
    "2025 disclosure for distributed energy-harvesting and power-management units that support self-powered in-fabric sensing networks.",
    "2025 disclosure for TexCAC, a direct-textile-attachable microcontroller with integrated MRAM for command and control in advanced smart textiles.",
    "2025 disclosure for a compact, power-efficient I2C-to-SPI converter for distributed e-textile systems.",
    "2025 disclosure for TAuC-SoC, a tiny low-power audio compression SoC for in-yarn e-textile recording.",
    "2025 disclosure for kNOTs, a millimeter-scale network-on-textiles architecture for wearable computing with direct die-to-yarn integration.",
    "2025 disclosure for ISPI, a 2-wire serial interface with automatic routing for distributed in-textile computing and storage.",
    "2025 disclosure for a fully on-chip switched-capacitor voltage regulator for distributed power management in textile networks.",
  ],
  selectedPapers: [
    {
      title:
        "kNOT: A 2-D Distributed Network-on-Textile Architecture With Direct Die-to-Yarn Integration of 0.6 x 2.15 mm2 SoC and bySPI Chiplets for Wearable Computing",
      url: "https://doi.org/10.1109/JSSC.2025.3624099",
    },
    {
      title:
        "A 10-Channel, 120 nW/Channel, Reconfigurable Capacitance-to-Digital Converter for Sub-uW Robust Wearable Sensing",
      url: "https://pubmed.ncbi.nlm.nih.gov/38949939/",
    },
    {
      title:
        "A 194nW Energy-Performance-Aware IoT SoC Employing a 5.2nW 92.6% Peak Efficiency Power Management Unit for System Performance Scaling, Fast DVFS and Energy Minimization",
      url: "https://rlpvlsi.ece.virginia.edu/194nw-energy-performance-aware-iot-soc-employing-52nw-926-peak-efficiency-power-management-unit",
    },
    {
      title:
        "A Self-Powered SoC with Distributed Cooperative Energy Harvesting and Multi-Chip Power Management for System-in-Fiber",
      url: "https://rlpvlsi.ece.virginia.edu/self-powered-soc-distributed-cooperative-energy-harvesting-and-multi-chip-power-management-system",
    },
  ],
  patents: [
    "Samplifier Receivers: 8 patent filings, 3 granted patents, and licensing activity with Everactive.",
    "Self-powered System for Batteryless, Continuous Operation with Intermittent Harvesting: 4 patent filings, 2 granted patents, and an ASSIST licensing deal.",
    "Trans-threshold delay correlations test methodology: 2 patent filings, 1 granted patent, and multiple licensing agreements with ASSIST and Everactive.",
    "Distributed self-powered system-on-chip for system-in-fiber: 3 patent filings with one pending filing and one published application.",
    "Cooperative on-chip switched-capacitor voltage regulator for distributed textile power management: pending 2025 patent filing.",
  ],
  priorExperience: [
    "University of Virginia faculty member since 2006",
    "Ph.D. in Electrical Engineering, Massachusetts Institute of Technology",
    "M.S. in Electrical Engineering, Massachusetts Institute of Technology",
    "B.S. in Electrical Engineering with a concentration in Computer Science, University of Virginia",
  ],
  keywords: [
    "internet of things",
    "low power design",
    "vlsi",
    "embedded systems",
    "energy harvesting",
    "battery-free sensors",
    "wearables",
    "psikick",
  ],
});
