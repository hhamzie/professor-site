import { defineProfile } from "./types";

export const amandaWatson = defineProfile({
  slug: "amanda-watson",
  name: "Amanda Watson",
  title: "Assistant Professor",
  department: "Electrical and Computer Engineering",
  image:
    "https://engineering.virginia.edu/sites/default/files/styles/square_thumb/public/2024-06/avatar.png?itok=Ss-BxWsT",
  bio: "Amanda Watson is an assistant professor of electrical and computer engineering and computer science at the University of Virginia. Her research focuses on wearable technology for healthcare and athletic performance, combining sensing and machine learning to build practical systems for monitoring human movement and physiology.",
  researchInterests: [
    "Wearable Technology for Healthcare",
    "Wearable Technology for Athletic Performance",
    "Human Movement Sensing",
    "Machine Learning for Biosignals",
    "Digital Health",
  ],
  associations: [],
  grantHistory: [],
  industryPartners: [],
  disclosures: [],
  selectedPapers: [
    {
      title: "Lumos: An Open-Source Device for Wearable Spectroscopy Research",
      url: "https://doi.org/10.1145/3569502",
    },
    {
      title: "Drug Overdose Vital-Signs Evaluator Using Machine Learning",
      url: "https://www.ijcai.org/proceedings/2024/814",
    },
    {
      title:
        "LAX-Score: Quantifying Team Performance in Lacrosse and Exploring IMU Features towards Performance Enhancement",
      url: "https://doi.org/10.1145/3478076",
    },
    {
      title: "Magneto: Joint Motion Analysis Using an Electromagnet-Based Sensing Method",
      url: "https://doi.org/10.1145/3412382.3458253",
    },
  ],
  patents: [],
  priorExperience: [
    "Postdoctoral Fellow, PRECISE Center, University of Pennsylvania",
    "Researcher, LENS Lab",
    "Ph.D. in Computer Science, College of William and Mary, 2020",
    "M.S. in Computer Science, College of William and Mary, 2016",
    "B.A. in Computer Science and Mathematics, Drury University, 2014",
  ],
  keywords: [
    "amanda watson",
    "wearable technology",
    "digital health",
    "athletic performance",
    "biomedical sensing",
    "machine learning",
    "human movement",
    "healthcare wearables",
  ],
});
