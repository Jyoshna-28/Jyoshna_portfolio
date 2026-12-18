export type SectionId =
  | 'about'
  | 'education'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'contact';

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  details: string[];
  technologies: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export interface BuildingConfig {
  id: SectionId;
  label: string;
  buildingName: string;
  subtitle: string;
  position: [number, number, number];
  signPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  entranceCameraPosition: [number, number, number];
  entranceCameraTarget: [number, number, number];
  doorwayPassPosition: [number, number, number];
  walkPath: [number, number, number][];
  interiorGuideSpot: [number, number, number];
  accentHex: string;
}

export const PORTFOLIO_DATA = {
  name: 'Penugonda Jyoshna',
  worldTitle: "Jyoshna's World",
  worldSubtitle: 'A Tech Portfolio',
  headline: 'Aspiring Software Engineer',
  location: 'Nandyal, Andhra Pradesh, India',
  about:
    '2026 B.Tech CSE (Data Science) graduate with project experience in SQL, MySQL database design and web development using Python, Java and React.js. Seeking an entry-level software engineering or database role.',
  education: {
    degree: 'Bachelor of Technology — Computer Science and Engineering (Data Science)',
    institution: 'Rajeev Gandhi Memorial College of Engineering and Technology',
    period: '2022–2026',
    cgpa: '8.2/10',
    cgpaDisplay: '8.2 / 10',
  },
  projects: [
    {
      id: 'ai-chatbot',
      title: 'AI Chatbot System',
      summary:
        'Answers questions about people, places and technologies using the Wikipedia API.',
      details: [
        'Answers questions about people, places and technologies using the Wikipedia API.',
        'Returns summarized text and matching images.',
      ],
      technologies: ['Python', 'NLP', 'Wikipedia API'],
    },
    {
      id: 'voice-assistant',
      title: 'Virtual Voice Assistant',
      summary:
        'Speech-controlled desktop assistant supporting spoken commands, text-to-speech responses and email sending.',
      details: [
        'Speech-controlled desktop assistant supporting spoken commands, text-to-speech responses and email sending.',
      ],
      technologies: ['Python', 'Speech Recognition', 'pyttsx3'],
    },
    {
      id: 'pneumonia-detection',
      title: 'Pneumonia Detection System',
      summary:
        'Deep learning application classifying chest X-rays as pneumonia or normal.',
      details: [
        'Deep learning application classifying chest X-rays as pneumonia or normal.',
        'EfficientNetB0 model with image preprocessing and dataset preparation.',
      ],
      technologies: ['Python', 'TensorFlow', 'CNN', 'EfficientNetB0'],
    },
    {
      id: 'sales-prediction',
      title: 'Sales Prediction System',
      summary:
        'Forecasts demand using historical sales data across apparel categories.',
      details: [
        'Forecasts demand using historical sales data.',
        'Produces category-wise predictions for men, women and kids products for the next 30 days.',
      ],
      technologies: ['Python', 'Pandas', 'scikit-learn', 'Matplotlib'],
    },
  ] as ProjectItem[],
  skills: [
    {
      category: 'Languages',
      items: ['Java', 'Python', 'JavaScript', 'SQL'],
    },
    {
      category: 'Databases',
      items: ['MySQL', 'MongoDB'],
    },
    {
      category: 'Database Concepts',
      items: ['SQL queries', 'Joins', 'Normalization'],
    },
    {
      category: 'Web',
      items: ['HTML', 'CSS', 'React.js'],
    },
    {
      category: 'Tools',
      items: ['Git', 'GitHub', 'VS Code'],
    },
  ] as SkillGroup[],
  certifications: [
    {
      title: 'Java Programming',
      issuer: 'edX',
    },
    {
      title: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
    },
    {
      title: 'Introduction to Machine Learning',
      issuer: 'Infosys Springboard',
    },
    {
      title: 'Python for Data Science',
      issuer: 'Infosys Springboard',
    },
  ] as CertificationItem[],
  leadership: {
    role: 'Club Lead, Jignasa Club, RGMCET',
    description: 'Coordinated technical and team-based activities.',
  },
  contact: {
    email: 'penugondajyoshna@gmail.com',
    linkedin: 'https://www.linkedin.com/in/penugondajyoshna',
    github: 'https://github.com/Jyoshna-28',
  },
  summaryStats: {
    cgpa: '8.2 / 10',
    projectsCount: '04',
    certificationsCount: '04',
  },
};

export const PLAZA_HOME_SPOT: [number, number, number] = [0, 0.31, 5.1];

export const DEFAULT_CAMERA = {
  position: [-5.6, 15.6, 29.8] as [number, number, number],
  target: [-5.2, 1.5, -0.3] as [number, number, number],
};

export const MOBILE_CAMERA = {
  position: [0, 22.8, 45.5] as [number, number, number],
  target: [0, 1.5, 0.2] as [number, number, number],
};

export const BUILDING_CONFIGS: BuildingConfig[] = [
  {
    id: 'about',
    label: 'About Me',
    buildingName: 'Welcoming Cottage',
    subtitle: 'Profile & Background',
    position: [0, 2.0, -5.6],
    signPosition: [0, 6.25, -4.3],
    cameraPosition: [1.8, 7.6, 2.6],
    cameraTarget: [0, 3.6, -5.4],
    entranceCameraPosition: [0.0, 4.15, -0.6],
    entranceCameraTarget: [0.0, 3.25, -5.0],
    doorwayPassPosition: [0.0, 3.35, -3.75],
    walkPath: [
      [0, 0.31, 5.1],
      [0, 0.35, 2.3],
      [0, 1.28, -0.5],
      [0, 2.25, -3.05],
      [0, 2.42, -3.72],
    ],
    interiorGuideSpot: [-1.45, 0.04, -0.15],
    accentHex: '#f472b6',
  },
  {
    id: 'education',
    label: 'Education',
    buildingName: 'Village Library',
    subtitle: 'Academic Foundation',
    position: [-6.8, 1.0, -2.9],
    signPosition: [-6.8, 5.15, -1.8],
    cameraPosition: [-3.2, 6.4, 5.4],
    cameraTarget: [-6.8, 2.6, -2.9],
    entranceCameraPosition: [-6.2, 2.95, 0.95],
    entranceCameraTarget: [-6.8, 2.2, -2.05],
    doorwayPassPosition: [-6.8, 2.25, -1.45],
    walkPath: [
      [0, 0.31, 5.1],
      [0, 0.78, 1.0],
      [-2.2, 1.32, -1.2],
      [-4.9, 1.32, -1.65],
      [-6.8, 1.35, -1.2],
    ],
    interiorGuideSpot: [-1.55, 0.04, -0.6],
    accentHex: '#f59e0b',
  },
  {
    id: 'projects',
    label: 'Projects',
    buildingName: 'Technology Research Lab',
    subtitle: 'Engineering & ML Builds',
    position: [6.8, 1.0, -2.8],
    signPosition: [6.8, 5.25, -1.7],
    cameraPosition: [4.2, 6.4, 5.6],
    cameraTarget: [6.8, 2.6, -2.8],
    entranceCameraPosition: [6.8, 3.1, 1.7],
    entranceCameraTarget: [6.8, 2.25, -2.0],
    doorwayPassPosition: [6.8, 2.28, -1.25],
    walkPath: [
      [0, 0.31, 5.1],
      [0, 0.78, 1.0],
      [2.2, 1.32, -1.2],
      [4.9, 1.32, -1.65],
      [6.8, 1.35, -1.15],
    ],
    interiorGuideSpot: [-0.95, 0.04, -0.35],
    accentHex: '#38bdf8',
  },
  {
    id: 'skills',
    label: 'Skills',
    buildingName: 'Crafting Workshop',
    subtitle: 'Languages, Databases & Tools',
    position: [-6.2, 0.5, 3.0],
    signPosition: [-6.2, 4.65, 4.0],
    cameraPosition: [-2.0, 5.8, 11.4],
    cameraTarget: [-6.2, 2.0, 3.0],
    entranceCameraPosition: [-6.65, 2.65, 7.2],
    entranceCameraTarget: [-6.65, 1.72, 3.8],
    doorwayPassPosition: [-6.65, 1.8, 4.5],
    walkPath: [
      [0, 0.31, 5.1],
      [-2.5, 0.38, 4.2],
      [-4.3, 0.8, 3.7],
      [-6.65, 0.85, 4.65],
    ],
    interiorGuideSpot: [-1.45, 0.04, -0.1],
    accentHex: '#fb923c',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    buildingName: 'Trophy & Certification Hall',
    subtitle: 'Certifications & Leadership',
    position: [3.6, 0.5, 0.2],
    signPosition: [3.6, 4.65, 1.3],
    cameraPosition: [0.8, 5.8, 8.8],
    cameraTarget: [3.6, 2.0, 0.2],
    entranceCameraPosition: [3.6, 2.65, 4.4],
    entranceCameraTarget: [3.6, 1.75, 0.9],
    doorwayPassPosition: [3.6, 1.82, 1.6],
    walkPath: [
      [0, 0.31, 5.1],
      [2.0, 0.4, 3.2],
      [3.4, 0.8, 1.9],
      [3.6, 0.85, 1.65],
    ],
    interiorGuideSpot: [-1.35, 0.04, -0.25],
    accentHex: '#c084fc',
  },
  {
    id: 'contact',
    label: 'Contact',
    buildingName: 'Village Post Office',
    subtitle: 'Connect & Reach Out',
    position: [7.6, 0.0, 5.0],
    signPosition: [7.6, 4.15, 6.0],
    cameraPosition: [3.8, 5.4, 13.0],
    cameraTarget: [7.6, 1.5, 5.0],
    entranceCameraPosition: [7.6, 2.05, 9.2],
    entranceCameraTarget: [7.6, 1.2, 5.8],
    doorwayPassPosition: [7.6, 1.22, 6.55],
    walkPath: [
      [0, 0.31, 5.1],
      [2.9, 0.35, 5.0],
      [4.7, 0.86, 5.0],
      [6.8, 0.35, 5.4],
      [7.6, 0.35, 6.65],
    ],
    interiorGuideSpot: [-1.45, 0.04, 0.2],
    accentHex: '#fb7185',
  },
];

export const BUILDING_MAP: Record<SectionId, BuildingConfig> = BUILDING_CONFIGS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SectionId, BuildingConfig>,
);
