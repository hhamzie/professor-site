import { defineProfile } from "./types";

export const chrisPaolucci = defineProfile({
  slug: "chris-paolucci",
  name: "Chris Paolucci",
  title: "Associate Professor",
  department: "Chemical Engineering",
  image: "/images/professors/chris-paolucci.jpg",
  bio: "Chris Paolucci is an associate professor of chemical engineering at the University of Virginia. His group uses computational chemistry and multiscale simulation to study catalytic reactions at interfaces, material synthesis, and catalyst deactivation, bridging quantum, classical, and machine-learning methods with experimental validation.",
  researchInterests: [
    "Computational Catalysis",
    "Quantum Chemical Calculations",
    "Modeling of Material Synthesis and Deactivation",
    "Molecular Dynamics",
    "Monte Carlo Simulation",
  ],
  associations: [],
  grantHistory: [],
  industryPartners: [],
  disclosures: [],
  selectedPapers: [
    {
      title: "Dynamic multinuclear sites formed by mobilized copper ions in NOx selective catalytic reduction",
      url: "https://doi.org/10.1126/science.aan5630",
    },
    {
      title:
        "Catalysis in a Cage: Condition-Dependent Speciation and Dynamics of Exchanged Cu Cations in SSZ-13 Zeolites",
      url: "https://doi.org/10.1021/jacs.6b02651",
    },
  ],
  patents: [],
  priorExperience: [
    "Postdoctoral Researcher, Stanford University, 2017-2018",
    "Ph.D. in Chemical Engineering, University of Notre Dame, 2017",
    "B.S. in Chemical Engineering, University of Notre Dame, 2012",
  ],
  keywords: [
    "chris paolucci",
    "computational catalysis",
    "chemical reactions at interfaces",
    "molecular dynamics",
    "monte carlo",
    "catalyst deactivation",
    "quantum chemistry",
  ],
});
