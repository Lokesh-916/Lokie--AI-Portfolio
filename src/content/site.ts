export const SITE_URL = 'https://lokie-ai-portfolio.vercel.app';
export const EMAIL = 'lokeshbabukolamala@gmail.com';
export const GITHUB = 'https://github.com/Lokesh-916';
export const LINKEDIN = 'https://www.linkedin.com/in/lokeshbabu-kolamala';
export const RESUME = '/Lokesh_Resume.pdf';

export const EXPERIENCE = [
  {
    company: 'Forage AI',
    role: 'AI Developer Intern',
    from: 'Jun 2026',
    to: 'Jun 2027',
    place: 'Remote',
    current: true,
    summary:
      'I work on the agents that pull private equity portfolio data out of web crawler output, and on making their answers trustworthy.',
    points: [
      'Study where extraction fails, then restructure the agent workflow around those failures',
      'Benchmark current LLMs on real extraction jobs to choose what runs in production',
      'Add validation and post-processing that catches hallucinated, duplicate and missing entities',
    ],
    tools: ['Python', 'AutoGen', 'SQL', 'Web crawling'],
  },
  {
    company: 'Infosys SpringBoard',
    role: 'AI Intern',
    from: 'Nov 2025',
    to: 'Jan 2026',
    place: 'Remote',
    summary:
      'An eight-week mentored project. I built MelodAI, which turns a description of a mood into original music.',
    points: ["An LLM expands the visitor's words, then Meta's MusicGen composes the audio"],
    tools: ['PyTorch', 'MusicGen', 'Transformers', 'Flask'],
    project: 'melodai',
  },
  {
    company: 'Samsung Innovation Campus',
    role: 'AI Intern',
    from: 'Dec 2024',
    to: 'Mar 2025',
    place: 'Kurnool',
    summary:
      'Training in machine learning and deep learning, finished with a capstone that recognises who is speaking.',
    points: ['Turned one-second audio segments into MFCC features and classified them with an LSTM'],
    tools: ['Python', 'TensorFlow', 'NumPy', 'Pandas'],
    project: 'speaker-recognition',
  },
];

interface School { school: string; course: string; from: string; to: string; place: string; score?: string; scoreLabel?: string; subjects: string[] }

export const EDUCATION: School[] = [
  {
    school: 'IIITDM Kurnool',
    course: 'B.Tech in Artificial Intelligence and Data Science',
    from: '2023',
    to: '2027',
    place: 'Kurnool, Andhra Pradesh',
    score: '8.85',
    scoreLabel: 'CGPA so far',
    subjects: ['AI and ML', 'Data mining', 'Probability and statistics', 'Operating systems', 'Databases', 'Computer networks', 'Compiler design', 'Data structures and algorithms'],
  },
  {
    school: 'Krishna Chaitanya Junior College',
    course: 'Class XII',
    from: '2021',
    to: '2023',
    place: 'Nellore, Andhra Pradesh',
    score: '96.5%',
    scoreLabel: 'Final score',
    subjects: ['Mathematics', 'Physics', 'Chemistry'],
  },
  {
    school: "Dr. KKR's Gowtham School",
    course: 'Classes 9 and 10',
    from: '2019',
    to: '2021',
    place: 'Nellore, Andhra Pradesh',
    score: '599/600',
    scoreLabel: 'Class 10 marks',
    subjects: [],
  },
  {
    school: 'Little Angels Public School',
    course: 'Classes 3 to 8',
    from: '2013',
    to: '2019',
    place: 'Chillakur, Andhra Pradesh',
    subjects: [],
  },
  {
    school: "N. St. Mathew's Public School",
    course: 'LKG to Class 2',
    from: '2009',
    to: '2013',
    place: 'Patamata, Vijayawada',
    subjects: [],
  },
];

export const SKILLS = [
  { name: 'AI systems', items: ['Agents and tool calling', 'RAG', 'LangChain', 'AutoGen', 'CrewAI', 'Hugging Face', 'Ollama', 'FAISS', 'Pinecone', 'Weaviate'] },
  { name: 'Machine learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'Transformers', 'OpenCV', 'NumPy', 'Pandas', 'Computer vision', 'NLP'] },
  { name: 'Full stack', items: ['Python', 'TypeScript', 'JavaScript', 'FastAPI', 'Flask', 'Node.js', 'Express', 'React', 'Next.js', 'MongoDB', 'MySQL'] },
  { name: 'Learning now', items: ['Docker', 'Linux', 'DevOps', 'Cloud infrastructure'] },
];

// Told while the camera flies through the valley on the home page
export const CLIMB = [
  { title: 'A demo is the easy part', text: 'It works once, on a clean example, with someone friendly at the keyboard.' },
  { title: 'Then the fog rolls in', text: 'Messy data. Answers with no source. Agents that lose the thread halfway.' },
  { title: 'I find out why it fails', text: 'I take the system apart, fix the cause and test it on the real job.' },
  { title: 'And I build the whole way up', text: 'Models, retrieval, tools, backend and the screen people actually touch.' },
];

// Inner ring, middle ring, outer ring
export const ORBITS = [
  ['Python', 'PyTorch', 'LangChain', 'Hugging Face', 'FastAPI'],
  ['React', 'TypeScript', 'TensorFlow', 'Ollama', 'CrewAI', 'MongoDB', 'Docker', 'Next.js'],
  ['Node.js', 'scikit-learn', 'OpenCV', 'Flask', 'NumPy', 'Pandas', 'Linux', 'Git', 'MySQL', 'JavaScript', 'Streamlit', 'Tailwind'],
];

export const CURVE = 'agents \u2022 retrieval \u2022 tool calling \u2022 computer vision \u2022 FastAPI \u2022 React \u2022 PyTorch \u2022 evaluation \u2022 ';
