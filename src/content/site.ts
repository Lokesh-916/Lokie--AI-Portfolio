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

export const EDUCATION = [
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
];

export const SKILLS = [
  { name: 'AI systems', items: ['Agents and tool calling', 'RAG', 'LangChain', 'AutoGen', 'CrewAI', 'FAISS, Pinecone, Weaviate'] },
  { name: 'Machine learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'Transformers', 'Computer vision', 'NLP'] },
  { name: 'Full stack', items: ['Python', 'JavaScript', 'SQL', 'FastAPI', 'Flask', 'Node.js', 'React', 'MongoDB'] },
  { name: 'Learning now', items: ['DevOps', 'Cloud infrastructure'] },
];

// The parts of the wheel on the home page, front to back
export const ANATOMY = [
  { name: 'Guardrails', text: 'The brakes. If a claim has no source behind it, it does not reach the reader.' },
  { name: 'The model', text: 'The hub that everything turns around. I choose it by testing on the real job, not on a leaderboard.' },
  { name: 'Retrieval and tools', text: 'The spokes. They tie the model to facts and actions it does not have by itself.' },
  { name: 'The backend', text: 'The rim. APIs, data and access rules that hold the shape when the load gets heavy.' },
  { name: 'The interface', text: 'The tyre. It is the only part that touches the road, so it has to grip.' },
];

export const CURVE = 'agents \u2022 retrieval \u2022 tool calling \u2022 computer vision \u2022 FastAPI \u2022 React \u2022 PyTorch \u2022 evaluation \u2022 ';
