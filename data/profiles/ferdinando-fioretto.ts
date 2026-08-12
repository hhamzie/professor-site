import { defineProfile } from "./types";

export const ferdinandoFioretto = defineProfile({
  slug: "ferdinando-fioretto",
  name: "Ferdinando Fioretto",
  title: "Assistant Professor",
  department: "Computer Science",
  image:
    "https://engineering.virginia.edu/sites/default/files/styles/square_thumb/public/2025-10/nando.jpg?itok=s8TJhlQ9",
  bio: "Ferdinando Fioretto is an assistant professor of computer science at the University of Virginia and leads the Responsible AI for Science and Engineering group. He develops AI methods that honor constraints, embed scientific and engineering structure, and account for safety, privacy, and fairness when those systems are used in practice.",
  researchInterests: [
    "Artificial Intelligence",
    "Generative AI",
    "Responsible AI",
    "Neuro-symbolic AI",
    "Differential Privacy",
    "Algorithmic Fairness",
    "Decision-Focused Learning",
    "Trustworthy AI",
  ],
  associations: [
    "Responsible AI for Science and Engineering (RAISE)",
    "Artificial Intelligence Journal (AIJ) Editorial Board",
    "Journal of Artificial Intelligence Research (JAIR) Editorial Board",
  ],
  grantHistory: [
    "NSF RI: Small award on constrained generative models ($600,000; 2025-2028).",
    "NSF CAREER award transferred to UVA for foundational research in AI and optimization (2023-2027).",
    "NSF award on physics-informed power flow and constrained learning for energy systems ($224,999; 2023-2026).",
    "NSF Small award on end-to-end learning for constrained decision problems ($350,000; 2023-2026).",
    "NSF SaTC award on privacy and fairness in AI systems ($169,540; 2023-2025).",
    "DARPA cooperative agreement on neuro-symbolic generative diffusion models ($100,000; 2025-2026).",
    "Office of Naval Research award supporting STEM AI SCORE ($180,000; 2025-2028).",
  ],
  industryPartners: [],
  disclosures: [
    "Software disclosure: Constrained Discrete Diffusion Models (UVA disclosure 2025-152; disclosed June 9, 2025).",
    "Software disclosure: Massively Accelerating Large Language Models Inference through Speculative Discrete Diffusion Decoding (UVA disclosure 2025-098; disclosed March 26, 2025).",
  ],
  selectedPapers: [
    {
      title:
        "Global-Decision-Focused Neural ODEs for Proactive Grid Resilience Management",
      url: "https://arxiv.org/abs/2502.18321",
    },
    {
      title:
        "Constrained Diffusion for Protein Design with Hard Structural Constraints",
      url: "https://www.biorxiv.org/content/10.1101/2025.10.15.682365v1",
    },
    {
      title:
        "Gen-DFL: Decision-Focused Generative Learning for Robust Decision Making",
      url: "https://arxiv.org/abs/2502.05468",
    },
    {
      title:
        "Decision-Focused Learning: Foundations, State of the Art, Benchmark and Future Opportunities",
      url: "https://arxiv.org/abs/2307.13565",
    },
  ],
  patents: [
    "Pending patent filing for Constrained Discrete Diffusion Models (first filing June 26, 2025).",
    "Pending patent filing for Massively Accelerating Large Language Models Inference through Speculative Discrete Diffusion Decoding (first filing May 12, 2025).",
  ],
  priorExperience: [
    "Assistant Professor at Syracuse University",
    "Postdoctoral Research Associate at Georgia Institute of Technology",
    "Research Fellow at the University of Michigan",
  ],
  keywords: [
    "artificial intelligence",
    "generative ai",
    "responsible ai",
    "differential privacy",
    "algorithmic fairness",
    "decision-focused learning",
    "optimization",
    "trustworthy ai",
  ],
});
