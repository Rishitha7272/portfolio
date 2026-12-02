const gh = (slug) => `https://github.com/Rishitha7272${slug ? '/' + slug : ''}`;

export const PROJECTS = [
  {
    id: 'p01',
    icon: 'heart',
    category: 'AI · HEALTHCARE',
    stat: '2nd',
    statLabel: 'INNOVATRON 2026',
    title: 'MediConnect.AI',
    subtitle: 'HEALTHCARE PLATFORM',
    description: 'Video consults, lab reports, pharmacy and a RAG symptom chatbot.',
    tech: 'Python · React.js · Gemini API',
    github: gh('MediConnect.AI')
  },
  {
    id: 'p02',
    icon: 'chart',
    category: 'ANALYTICS',
    stat: '4',
    statLabel: 'ANALYSIS AREAS',
    title: 'CapacityCare',
    subtitle: 'HOSPITAL ANALYTICS',
    description: 'Interactive views of resources, staff, disease trends and treatment cost.',
    tech: 'React.js · Node.js · MongoDB',
    github: gh('CapacityCare')
  },
  {
    id: 'p03',
    icon: 'pin',
    category: 'COMPUTER VISION',
    stat: 'Winner',
    statLabel: 'FUTURE 6.0 HOSUR',
    title: 'MARGAURA',
    subtitle: 'AI ROAD INTELLIGENCE',
    description: 'Detects road hazards on Android and shows AR retrofit views.',
    tech: 'Android · Computer vision · AR',
    github: gh('MARGAURA')
  },
  {
    id: 'p04',
    icon: 'pulse',
    category: 'DEEP LEARNING',
    stat: '3',
    statLabel: 'DATA SOURCES FUSED',
    title: 'CAN-Guardian',
    subtitle: 'CLINICAL DECISION SUPPORT',
    description: 'Fuses clinical data, ECG and R-R intervals to classify 4 disease stages.',
    tech: 'Python · Transformer · SHAP',
    github: gh('CAN-Guardian')
  },
  {
    id: 'p05',
    icon: 'leaf',
    category: 'SOCIAL IMPACT',
    stat: '6',
    statLabel: 'TEAM MEMBERS',
    title: 'SurplusLink',
    subtitle: 'FOOD RESCUE NETWORK',
    description: 'Connects surplus food with people in need.',
    tech: 'Team project · Prototype',
    github: gh('SurplusLink')
  },
  {
    id: 'p06',
    icon: 'layers',
    category: 'TOOLBOX',
    stat: '10',
    statLabel: 'TOOLS',
    title: 'Tech stack',
    subtitle: 'BUILT WITH',
    description: 'Python, SQL, React.js, Node.js, MongoDB, Supabase, LangChain, FAISS, Gemini API and Git.',
    tech: '',
    github: gh('')
  },
  {
    id: 'p07',
    icon: 'trophy',
    category: 'AWARDS',
    stat: '2',
    statLabel: 'PODIUM FINISHES',
    title: 'Recognition',
    subtitle: 'HACKATHONS AND FINALES',
    description: 'Winner at Future 6.0 among 5,500+ students. 2nd of 50 teams at Innovatron.',
    tech: '',
    github: gh('')
  },
  {
    id: 'p08',
    icon: 'users',
    category: 'LEADERSHIP',
    stat: '400+',
    statLabel: 'STUDENTS REACHED',
    title: 'ACM Student Chapter',
    subtitle: 'SECRETARY AND WEB DEVELOPER',
    description: 'Onboards members, coordinates events and built the chapter site in React.js.',
    tech: '',
    github: gh('')
  },
  {
    id: 'p09',
    icon: 'cap',
    category: 'EDUCATION',
    stat: '9.67',
    statLabel: 'CGPA OUT OF 10',
    title: 'B.Tech, AI and DS',
    subtitle: 'KALASALINGAM UNIVERSITY',
    description: 'Gold Medalist, Dept. of Artificial Intelligence and Data Science.',
    tech: '',
    github: gh('')
  },
  {
    id: 'p10',
    icon: 'spark',
    category: 'CORE SKILLS',
    stat: '7',
    statLabel: 'AI AND ML SKILLS',
    title: 'AI and ML',
    subtitle: 'WHAT I BUILD WITH',
    description: 'RAG pipelines, LangChain, FAISS, Pinecone, Gemini API, computer vision and deep learning.',
    tech: '',
    github: gh('')
  }
];
