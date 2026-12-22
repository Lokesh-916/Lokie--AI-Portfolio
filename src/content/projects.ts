export interface Project {
  slug: string;
  name: string;
  line: string;
  kind: string;
  team?: boolean;
  problem: string;
  how: string[];
  facts?: { value: string; label: string }[];
  stack: string[];
  code?: string;
  live?: string;
  liveNote?: string;
  image?: { src: string; width: number; height: number; alt: string };
  extra?: { src: string; width: number; height: number; alt: string };
}

export const PROJECTS: Project[] = [
  {
    slug: 'mr-video', name: 'MR. Video', kind: 'Big data',
    line: 'Splits a long video across a cluster, then answers questions about it',
    problem: 'A vision model cannot watch a long video in one go. It loses track of who did what, and when. MR. Video treats the video as a big data problem: map every clip in parallel, reduce the results into one story, then reason over that.',
    how: [
      'Map: the video is cut into ten-second clips and shared between the nodes, where an 11B vision model describes each one. Speech is transcribed alongside.',
      'Reduce: the descriptions are merged so the same person keeps the same name from the first minute to the last.',
      'For each question, a second MapReduce pass finds the scenes that matter, and a third looks at them again closely before answering.',
      'My second version removes the slowest part. The vision model kept returning broken JSON and retrying, so I made the engine enforce the format.',
      'A clip that is too dense for the model is split into five-second pieces and tried again, without stopping the run.',
    ],
    facts: [{ value: '24%', label: 'less time than my baseline, on the same video' }, { value: '3', label: 'MapReduce passes per question' }, { value: '73.3%', label: 'on a 15-question test, up from 66.7%' }],
    stack: ['Python', 'MapReduce', 'Llama 3.2 Vision', 'Ollama', 'OpenCV', 'faster-whisper', 'Linux'],
    code: 'https://github.com/Lokesh-916/MR-Video',
  },
  {
    slug: 'case-diary', name: 'Case Diary', kind: 'Agents', team: true,
    line: 'A memory agent that prepares lawyers for their next hearing',
    problem: 'A litigation lawyer in India often carries 80 to 200 live matters. Before each hearing they have to rebuild the whole story from old notes.',
    how: [
      'Ask it to prepare for a hearing and it recalls every past hearing in that matter.',
      'It also recalls how the same judge and opposing counsel behaved in other matters.',
      'Every line of the brief cites the hearing it came from. A citation that was not actually recalled is dropped.',
    ],
    facts: [{ value: '52', label: 'matters in the demo diary' }, { value: '505', label: 'hearings it can recall' }],
    stack: ['Python', 'FastAPI', 'Hindsight', 'gpt-oss-120b', 'Groq'],
    code: 'https://github.com/jahnaviyakkala/case-diary',
    image: { src: '/work/case-diary.webp', width: 1400, height: 615, alt: 'Case Diary docket listing upcoming hearings' },
    extra: { src: '/work/case-diary-brief.webp', width: 1031, height: 1400, alt: 'A hearing brief with a citation beside each line' },
  },
  {
    slug: 'unlearning', name: 'Model Unlearning', kind: 'Machine learning', team: true,
    line: 'Does a language model forget, or does it only stay quiet?',
    problem: 'My final-year project, with two teammates. Some methods claim to remove hazardous knowledge from a model. We wanted to know whether it is really gone.',
    how: [
      'We started from Dynamic SAE Guardrails, published by Muhamed and co-authors, which watches interpretable features inside Gemma-2-2B.',
      "We reproduced the paper's main results on the WMDP benchmark.",
      'The project is ongoing, so its newer findings will appear here once they are public.',
    ],
    stack: ['PyTorch', 'TransformerLens', 'SAE Lens', 'Gemma'],
    code: 'https://github.com/Lokesh-916/Model-Unlearning-Using-SAEs',
    image: { src: '/work/unlearning.webp', width: 1362, height: 666, alt: 'Diagram of the guardrail pipeline around Gemma-2-2B' },
  },
  {
    slug: 'protoflow', name: 'ProtoFlow', kind: 'Agents',
    line: 'Turns an app idea into schemas that agree with each other',
    problem: 'Ask a model for a whole app and the screens, API and database rarely match. ProtoFlow treats the job like a compiler does.',
    how: [
      'Seven stages each do one job and hand over a typed output, so a failure in one does not corrupt the rest.',
      'A validator checks the layers against each other, and only the broken part is repaired.',
      'It asks at least one clarifying question instead of guessing features.',
    ],
    facts: [{ value: '7', label: 'compiler-style stages' }],
    stack: ['LLM pipelines', 'Typed schemas'],
    code: 'https://github.com/Lokesh-916/ProtoFlow',
  },
  {
    slug: 'sevasetu', name: 'SevaSetu', kind: 'Full stack', team: true,
    line: 'Catches mistakes in government applications before they are rejected',
    problem: 'Applications for certificates are often rejected over a missing document or a mismatched detail, and the applicant only finds out weeks later.',
    how: [
      'Covers ten Andhra Pradesh certificates, with their documents, usual rejection reasons and typical times.',
      'Reads uploaded documents with OCR, fills the form from an ID and flags what is likely to be rejected.',
      'Answers in nine Indian languages, takes voice input, and hands over to a human officer when it is unsure.',
    ],
    facts: [{ value: '10', label: 'certificates covered' }, { value: '9', label: 'Indian languages' }],
    stack: ['React', 'TypeScript', 'FastAPI', 'EasyOCR', 'AWS Bedrock', 'Groq', 'Docker'],
    code: 'https://github.com/jahnaviyakkala/SevaSetu', live: 'https://sevasetu-demo.vercel.app/',
    image: { src: '/work/sevasetu.webp', width: 1400, height: 713, alt: 'SevaSetu home page' },
  },
  {
    slug: 'croporia', name: 'Croporia', kind: 'Full stack', team: true,
    line: 'A farming platform that answers, diagnoses and forecasts',
    problem: 'Farmers have to piece together advice on disease, weather and prices from many places, and little of it is specific to Indian farming.',
    how: [
      'The farm assistant answers from a curated Indian farming knowledge base using retrieval.',
      'A photo of a leaf is checked for disease through the Plant.id API.',
      'A 14-day price forecast suggests whether to hold or sell, beside a marketplace and expert messaging.',
    ],
    facts: [{ value: '43+', label: 'crop profiles' }, { value: '14 days', label: 'price forecast' }],
    stack: ['React', 'Express', 'MongoDB', 'FastAPI', 'LangChain', 'FAISS', 'Groq'],
    code: 'https://github.com/Lokesh-916/Croporia',
    image: { src: '/work/croporia.webp', width: 1400, height: 708, alt: 'Croporia home page' },
  },
  {
    slug: 'deep-dehazing', name: 'Deep Dehazing', kind: 'Machine learning', team: true,
    line: 'Clears haze from photos without inventing detail',
    problem: 'Winter smog in North India makes roads hard to see. Built in a datathon to recover a clear image from a hazy one.',
    how: [
      'A U-Net with a MiT-B3 transformer encoder.',
      'Training mixes reconstruction and perceptual loss, so it restores detail instead of making it up.',
      'The app can clear a photo, add haze to a clean one, or score a result against the original.',
    ],
    facts: [{ value: '20.53 dB', label: 'PSNR' }, { value: '0.9109', label: 'SSIM' }, { value: '580 ms', label: 'per image on a CPU, about' }],
    stack: ['PyTorch', 'U-Net', 'MiT-B3', 'Flask'],
    code: 'https://github.com/karthikpappala/Deep-Dehazing',
    image: { src: '/work/dehaze.webp', width: 1400, height: 730, alt: 'Diagram of an image dehazing network' },
  },
  {
    slug: 'gpu-kernel-prediction', name: 'GPU Kernel Prediction', kind: 'Machine learning',
    line: 'Predicts how long a GPU kernel takes without running it',
    problem: 'Tuning a matrix multiplication kernel means running thousands of settings. This predicts the runtime from 14 tuning parameters instead.',
    how: [
      'Compared six models on 2048 by 2048 SGEMM runs.',
      'Random forest was the most accurate. Linear regression reached only 0.56, because the relationship is far from linear.',
    ],
    facts: [{ value: '0.9994', label: 'R² on log runtime' }, { value: '14', label: 'tuning parameters' }],
    stack: ['Python', 'scikit-learn', 'XGBoost', 'Pandas'],
    code: 'https://github.com/Lokesh-916/GPU-Kernel-Execution-Time-Prediction',
    image: { src: '/work/sgemm.webp', width: 1400, height: 713, alt: 'Kernel time predictor with dials for each parameter' },
  },
  {
    slug: 'ableeat', name: 'AbleEat', kind: 'Full stack',
    line: 'Scans food and flags what is not safe for you',
    problem: 'Checking an ingredient label against an allergy or a diet is slow, and fresh produce has no label at all.',
    how: [
      'For packed food, OCR reads the ingredient label.',
      'For fresh produce, a pretrained image classifier recognises 36 kinds of fruit and vegetables.',
      'An LLM checks the result against your allergies and goals, and you can ask follow-up questions.',
    ],
    facts: [{ value: '36', label: 'kinds of produce recognised' }],
    stack: ['React', 'Flask', 'Google Vision', 'Hugging Face', 'Groq'],
    code: 'https://github.com/Lokesh-916/AbleEat',
  },
  {
    slug: 'adaptiq', name: 'AdaptIQ', kind: 'Full stack', team: true,
    line: 'Learning paths that adjust to how you are doing',
    problem: 'Most learning paths treat every student the same. AdaptIQ changes topic and difficulty as you go.',
    how: [
      'Onboarding builds a profile, and quizzes adapt to performance.',
      'A mentor chat keeps context over long conversations with rolling summaries inside a 1,500-token window.',
      'Career roadmaps and skill trees are drawn as diagrams.',
    ],
    stack: ['React', 'Express', 'MongoDB', 'Groq', 'Mermaid'],
    code: 'https://github.com/karthikpappala/AdaptIQ',
    image: { src: '/work/adaptiq.webp', width: 600, height: 400, alt: 'AdaptIQ logo' },
  },
  {
    slug: 'eventhive', name: 'EventHive', kind: 'Full stack', team: true,
    line: 'Runs an event for organizers, volunteers and clients',
    problem: 'Event teams juggle offers, volunteers and expenses in separate chats and sheets.',
    how: [
      'Organizers create events, negotiate offers, approve volunteers and track expenses.',
      'Volunteers take roles and earn ranks. Clients send offers and rate organizers.',
      'The frontend is plain JavaScript on purpose, and every backend route checks the role of the caller.',
    ],
    stack: ['Node.js', 'Express', 'MongoDB', 'JWT'],
    code: 'https://github.com/Lokesh-916/EventHive', live: 'https://eventhive-8yfl.onrender.com', liveNote: 'Free hosting, so the first load takes about 20 seconds',
    image: { src: '/work/eventhive.webp', width: 1400, height: 715, alt: 'EventHive home page' },
  },
  {
    slug: 'melodai', name: 'MelodAI', kind: 'Machine learning',
    line: 'Describe a mood, get original music',
    problem: 'Built during my Infosys SpringBoard internship, for people who can describe the music they want but cannot compose it.',
    how: [
      "An LLM expands the description, then Meta's MusicGen composes the audio.",
      'You can set the mood, length and creativity, add effects and export the result.',
    ],
    facts: [{ value: '8', label: 'moods' }],
    stack: ['React', 'TypeScript', 'Flask', 'PyTorch', 'AudioCraft'],
    code: 'https://github.com/Lokesh-916/MelodAI',
  },
  {
    slug: 'dineassist', name: 'DineAssist', kind: 'Agents',
    line: 'A restaurant assistant that knows the menu',
    problem: 'Built during the OpenAI Hackathon to answer the questions a diner would ask a waiter.',
    how: [
      'Answers from the menu using retrieval, and suggests dishes by craving, diet and price.',
      'An agent decides when the menu is not enough and searches the web instead.',
    ],
    stack: ['LangChain', 'FAISS', 'Groq', 'Flask'],
    code: 'https://github.com/Lokesh-916/DineAssist',
  },
  {
    slug: 'speaker-recognition', name: 'Speaker Recognition', kind: 'Machine learning',
    line: 'Tells who is speaking from one second of audio',
    problem: 'My capstone at Samsung Innovation Campus.',
    how: [
      'Audio is cut into one-second segments and turned into MFCC features.',
      'An LSTM suited the small, sequential dataset better than a transformer.',
    ],
    stack: ['Python', 'TensorFlow', 'Librosa'],
    code: 'https://github.com/Lokesh-916/SIC-AI-Project',
    image: { src: '/work/speaker.webp', width: 800, height: 531, alt: 'Waveform, spectrogram and MFCC plots of a voice sample' },
  },
  {
    slug: 'first-light', name: 'First Light', kind: 'Agents',
    line: 'One Telegram message each morning with the jobs worth applying to',
    problem: 'Openings for final-year students are scattered across company career pages, and most of what a search returns is the wrong country, the wrong level or not technical.',
    how: [
      'A bot reads company career pages and several job platforms, then removes everything that is not in India, technical and open to freshers.',
      'When the lab GPU is free, a local LLM reads each posting and notes eligibility, pay and deadline.',
      'My batch gets the result as one message covering jobs, paid internships, hackathons and events.',
    ],
    facts: [{ value: '95', label: 'career pages read' }, { value: '~14,000', label: 'postings found' }, { value: '~300', label: 'left after filtering' }],
    stack: ['Python', 'Telegram', 'Local LLM'],
    code: 'https://github.com/Lokesh-916/Job-Search-Agent',
  },
];

export const FEATURED = ['mr-video', 'case-diary', 'unlearning', 'protoflow', 'sevasetu', 'croporia'].map(
  (slug) => PROJECTS.find((p) => p.slug === slug)!
);
