import type { Profile } from "@/data/profiles";

export const PLACEHOLDER_PROFILE_VIDEO_ID = "placeholder-video";

export type ProfilePresentationSection = {
  title: string;
  items: string[];
};

export type ProfileVideoPresentation = {
  youtubeId: string;
  title: string;
  description: string;
  isPlaceholder: boolean;
};

export type ProfileDetailLink = {
  url: string;
  label?: string;
};

export type ProfileDetailLinks = Partial<
  Record<
    "associations" | "grantHistory" | "industryPartners" | "patents",
    Record<string, ProfileDetailLink>
  >
>;

export type ProfilePresentation = {
  summary: string;
  sections: ProfilePresentationSection[];
  video: ProfileVideoPresentation;
  detailLinks: ProfileDetailLinks;
};

type ProfilePresentationOverride = {
  summary?: string;
  sections?: ProfilePresentationSection[];
  video?: Omit<ProfileVideoPresentation, "isPlaceholder">;
  detailLinks?: ProfileDetailLinks;
};

function withFallback(items: string[], fallback: string) {
  return items.length > 0 ? items : [fallback];
}

function getDegreeSectionItems(profile: Profile) {
  const degreePattern =
    /\b(ph\.d\.|doctorate|m\.s\.|m\.e\.|master|b\.s\.|b\.a\.|b\.e\.|bachelor|diploma)\b/i;

  return profile.priorExperience.filter((item) => degreePattern.test(item));
}

function buildDefaultSections(profile: Profile): ProfilePresentationSection[] {
  const degreeItems = getDegreeSectionItems(profile);

  return [
    {
      title: "Current Work",
      items: withFallback(
        profile.researchInterests.slice(0, 4),
        "Current work details are not listed in this catalog yet."
      ),
    },
    {
      title: "Degrees",
      items: withFallback(
        degreeItems,
        "Degree details are not listed in this catalog yet."
      ),
    },
  ];
}

function buildDefaultVideo(profile: Profile): ProfileVideoPresentation {
  return {
    youtubeId: PLACEHOLDER_PROFILE_VIDEO_ID,
    title: `${profile.name} overview video`,
    description: "",
    isPlaceholder: true,
  };
}

function createSections(
  currentWork: string[],
  degrees: string[]
): ProfilePresentationSection[] {
  return [
    {
      title: "Current Work",
      items: currentWork,
    },
    {
      title: "Degrees",
      items: degrees,
    },
  ];
}

const profilePresentationOverrides: Record<string, ProfilePresentationOverride> = {
  "amanda-watson": {
    sections: createSections(
      [
        "Develops wearable technologies for healthcare and athletic performance, with an emphasis on systems that can operate outside tightly controlled lab settings.",
        "Builds sensing and machine-learning methods for measuring movement, physiology, and performance, including wearable spectroscopy and motion-analysis platforms.",
        "Works across electrical and computer engineering, computer science, and UVA's Link Lab to turn cyber-physical systems research into practical human-centered wearables.",
      ],
      [
        "B.A. in Computer Science and Mathematics, Drury University, 2014.",
        "M.S. in Computer Science, College of William and Mary, 2016.",
        "Ph.D. in Computer Science, College of William and Mary, 2020.",
      ]
    ),
  },
  "benton-h-calhoun": {
    sections: [
      {
        title: "Current Work",
        items: [
          "Leads the Robust Low Power VLSI Group in Link Lab.",
          "Builds ultra-low-power integrated circuits, battery-free sensors, and energy-harvesting systems for wearable and embedded platforms.",
          "Contributes to wearable health and environmental monitoring through the NSF ASSIST Center.",
        ],
      },
      {
        title: "Degrees",
        items: [
          "B.S. in Electrical Engineering with a concentration in Computer Science, University of Virginia.",
          "M.S. in Electrical Engineering, Massachusetts Institute of Technology.",
          "Ph.D. in Electrical Engineering, Massachusetts Institute of Technology.",
        ],
      },
    ],
    detailLinks: {
      grantHistory: {
        "NSF ASSIST Center work on advanced self-powered systems for integrated sensor technologies.":
          {
            url: "https://engineering.virginia.edu/labs-groups/robust-low-power-vlsi/research/body-sensor-networks",
          },
        "Air Force-supported NanoSIF system-in-fiber research with MIT.": {
          url: "https://patents.google.com/patent/WO2025024006A2/en",
        },
      },
      patents: {
        "Self-powered System for Batteryless, Continuous Operation with Intermittent Harvesting: 4 patent filings, 2 granted patents, and an ASSIST licensing deal.":
          {
            url: "https://patents.google.com/patent/US20200106305A1/en",
          },
        "Trans-threshold delay correlations test methodology: 2 patent filings, 1 granted patent, and multiple licensing agreements with ASSIST and Everactive.":
          {
            url: "https://patents.google.com/patent/US20190074229A1/en",
          },
        "Distributed self-powered system-on-chip for system-in-fiber: 3 patent filings with one pending filing and one published application.":
          {
            url: "https://patents.google.com/patent/WO2025024006A2/en",
          },
        "Cooperative on-chip switched-capacitor voltage regulator for distributed textile power management: pending 2025 patent filing.":
          {
            url: "https://www.esserc2025.org/_files/ugd/aa54ce_db08ab6d78604be1a4e2a60484c80069.pdf",
          },
      },
    },
  },
  "chris-paolucci": {
    sections: createSections(
      [
        "Uses computer simulations to study chemical reactions at interfaces, especially in catalytic systems where molecular-level behavior determines macroscopic performance.",
        "Focuses on computational catalysis and on modeling material synthesis and deactivation for catalysts and other solid materials.",
        "Combines quantum and classical simulation with new hybrid methods, including machine learning and Monte Carlo approaches, and works closely with experimental collaborators to validate predictions.",
      ],
      [
        "B.S. in Chemical Engineering, University of Notre Dame, 2012.",
        "Ph.D. in Chemical Engineering, University of Notre Dame, 2017.",
        "Postdoctoral research, Stanford University, 2017-2018.",
      ]
    ),
  },
  "christopher-goyne": {
    sections: createSections(
      [
        "Leads hypersonics research at UVA as director of the Aerospace Research Laboratory, with work centered on air-breathing propulsion and ultra-high-speed flight systems.",
        "Studies hypersonic air-breathing propulsion, supersonic aerodynamics, and hypersonic ground and flight test techniques for aerospace applications.",
        "Develops diagnostic and measurement techniques alongside controls and advanced manufacturing capabilities that support experimental hypersonics programs.",
      ],
      [
        "B.Eng. in Mechanical Engineering, University of Queensland, 1991.",
        "Ph.D. in Mechanical Engineering, University of Queensland, 1999.",
      ]
    ),
  },
  "ferdinando-fioretto": {
    sections: [
      {
        title: "Current Work",
        items: [
          "Leads the Responsible AI for Science and Engineering (RAISE) group.",
          "Builds AI systems that can work with hard constraints, physical principles, and decision-making objectives rather than ignoring them.",
          "Applies trustworthy AI methods across scientific and engineering problems where privacy, fairness, and safety matter.",
        ],
      },
      {
        title: "Degrees",
        items: [
          "B.S., University of Parma.",
          "Dual Ph.D. in Computer Science, University of Udine and New Mexico State University.",
        ],
      },
    ],
    video: {
      youtubeId: "Z2sPsB_T4TE",
      title: "Industry Engagement Program talk",
      description:
        "A featured talk connected to Fioretto's industry engagement and research translation work.",
    },
    detailLinks: {
      grantHistory: {
        "NSF RI: Small award for constrained generative models ($600,000; 2025-2028).":
          {
            url: "https://par.nsf.gov/biblio/10494483",
          },
        "NSF CAREER award active at UVA (2023-2027).": {
          url: "https://ecs.syracuse.edu/about/news/electrical-engineering-and-computer-science-professor-ferdinando-fioretto-receives-national-science-foundation-nsf-career-award",
        },
        "NSF small grant on end-to-end learning for constrained decision problems ($350,000; 2023-2026).":
          {
            url: "https://openreview.net/forum?id=ptbCobFKtX",
          },
        "DARPA cooperative agreement on neuro-symbolic generative diffusion models ($100,000; 2025-2026).":
          {
            url: "https://proceedings.mlr.press/v288/christopher25a.html",
          },
      },
    },
  },
  "jonathan-l-goodall": {
    sections: createSections(
      [
        "Advances hydroinformatics by using data and computational sciences to improve the understanding, forecasting, and management of water systems.",
        "Works with the Hydroinformatics Research Group to adapt artificial intelligence, machine learning, and cyber-physical systems for real-time flood mitigation and stronger flood resilience.",
        "Directs the UVA Engineering Link Lab while continuing research on water resources, stormwater, flooding, and infrastructure challenges in smart-city settings.",
      ],
      [
        "B.S. in Civil Engineering, University of Virginia, 2001.",
        "M.S. in Civil Engineering, University of Texas at Austin, 2003.",
        "Ph.D. in Civil Engineering, University of Texas at Austin, 2005.",
      ]
    ),
  },
  "madhur-behl": {
    sections: createSections(
      [
        "Leads research in robotics, autonomous systems, and cyber-physical systems, with particular emphasis on physical AI, autonomous driving, and high-speed decision making.",
        "Founded and serves as team principal for UVA's Cavalier Autonomous Racing team, using autonomous racing as a testbed for safe and agile vehicle autonomy.",
        "Extends this work through platforms such as F1TENTH and related autonomy competitions that connect fundamental methods to real-time autonomous system deployment.",
      ],
      [
        "B.S., PEC University of Technology, India, 2009.",
        "M.S. in Electrical and Systems Engineering, University of Pennsylvania, 2012.",
        "Ph.D. in Electrical and Systems Engineering, University of Pennsylvania, 2015.",
      ]
    ),
  },
  "mircea-r-stan": {
    sections: createSections(
      [
        "Serves as UVA's director of computer engineering while continuing research in AI hardware, processing in memory, cyber-physical systems, computational RFID, low-power design, spintronics, and nanoelectronics.",
        "Leads the High-Performance Low-Power (HPLP) lab, where he works on hardware systems that improve performance and energy efficiency together rather than treating them as separate goals.",
        "Also contributes to UVA's cross-disciplinary computing infrastructure as an associate director of the Center for Automata Processing (CAP).",
      ],
      [
        "Diploma, Politehnica University of Bucharest, Romania, 1984.",
        "M.S., University of Massachusetts Amherst, 1994.",
        "Ph.D., University of Massachusetts Amherst, 1996.",
      ]
    ),
  },
  "natasha-diba-sheybani": {
    sections: createSections(
      [
        "Leads the Sheybani Lab in developing focused-ultrasound-based tools that aim to make cancer management less invasive, less toxic, more effective, and more personalized.",
        "Advances focused ultrasound for non-surgical tumor debulking, immunomodulation, and delivery of therapies such as antibodies and engineered T cells in aggressive cancers including metastatic breast cancer and brain tumors.",
        "Combines focused ultrasound with liquid biopsy, MRI, immuno-PET, and other serial surveillance methods, and as research director of UVA's FUSION Center helps translate these approaches toward clinical use.",
      ],
      [
        "B.S. in Biomedical Engineering with honors, Virginia Commonwealth University, 2015.",
        "Ph.D. in Biomedical Engineering, University of Virginia, 2020.",
        "Postdoctoral fellowship in Oncology, Radiology, and Biomedical Data Science, Stanford University, 2020-2021.",
      ]
    ),
  },
  "nikhil-shukla": {
    sections: createSections(
      [
        "Studies emerging devices and circuits for energy-efficient computing and storage, especially where new device physics can reshape computing architectures.",
        "Works on device and circuit solutions for large-scale data storage and on integrating novel materials with conventional devices for broader functionality.",
        "Explores Boolean and non-Boolean computing through co-design of emerging devices, circuits, and system architecture to enable new computing paradigms.",
      ],
      [
        "B.S. in Electronics and Telecommunications, University of Mumbai, India, 2010.",
        "Ph.D. in Electrical Engineering, University of Notre Dame, 2017.",
      ]
    ),
  },
  "patrick-e-hopkins": {
    sections: createSections(
      [
        "Studies energy transport and coupled photonic interactions across condensed matter, soft materials, liquids, vapors, plasmas, and their interfaces.",
        "Uses optical thermometry-based experiments to measure thermal conductivity, thermal boundary conductance, thermal accommodation, strain propagation, sound speed, optical properties, and scattering mechanisms.",
        "Investigates how heat and related transport processes behave in bulk materials and nanosystems across temperatures ranging from cryogenic to ultrahigh.",
      ],
      [
        "B.S. in Mechanical Engineering, University of Virginia, 2004.",
        "B.A. in Physics, University of Virginia, 2004.",
        "Ph.D. in Mechanical and Aerospace Engineering, University of Virginia, 2008.",
        "Harry S. Truman Postdoctoral Fellow, Sandia National Laboratories, 2008-2011.",
      ]
    ),
  },
  "prasanna-balachandran": {
    sections: createSections(
      [
        "Leads materials-informatics research that combines density functional theory, machine learning, Bayesian inference, and optimal design methods.",
        "Uses data-driven approaches to accelerate the search and discovery of novel 2D materials, metallic alloys, ferroic materials, and electronic materials.",
        "Builds computational workflows for targeted materials design, including active-learning strategies that guide experiments and simulations toward the most informative candidates.",
      ],
      [
        "Bachelor's degree in Metallurgical Engineering, Anna University, India, 2007.",
        "Ph.D. in Materials Science and Engineering, Iowa State University, 2011.",
        "Postdoctoral research at Drexel University and Los Alamos National Laboratory before joining UVA.",
      ]
    ),
  },
};

export function getProfilePresentation(profile: Profile): ProfilePresentation {
  const override = profilePresentationOverrides[profile.slug];
  const video = override?.video
    ? {
        ...override.video,
        isPlaceholder: false,
      }
    : buildDefaultVideo(profile);

  return {
    summary: override?.summary ?? profile.bio,
    sections: override?.sections ?? buildDefaultSections(profile),
    video,
    detailLinks: override?.detailLinks ?? {},
  };
}
