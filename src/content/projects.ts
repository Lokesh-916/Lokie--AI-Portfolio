export interface Project {
  slug: string;
  name: string;
  line: string;
  kind: string;
  team?: boolean;
  problem: string;
  /** Each step lights up its own part of the diagram */
  how: { name: string; text: string }[];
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
      { name: 'Map', text: 'The video is cut into ten-second clips and shared between the nodes. On each node an 11B vision model describes what it sees, while speech is transcribed alongside.' },
      { name: 'Reduce', text: 'The descriptions are merged into one story, so the same person keeps the same name from the first minute to the last.' },
      { name: 'Ask', text: 'A question starts two more passes. One finds the scenes that matter, the next looks at them again closely, and only then does it answer.' },
      { name: 'Stop the retries', text: 'The vision model kept returning broken JSON, and every retry cost time. In my second version the engine itself enforces the format, so it is right the first time.' },
      { name: 'Heal the hard clips', text: 'A clip that is too dense for the model is split into five-second pieces and tried again, without stopping the run.' },
    ],
    facts: [{ value: '24%', label: 'less time than my baseline, on the same video' }, { value: '3', label: 'MapReduce passes per question' }, { value: '73.3%', label: 'on a 15-question test, up from 66.7%' }],
    stack: ['Python', 'MapReduce', 'Llama 3.2 Vision', 'Ollama', 'faster-whisper', 'Linux'],
    code: 'https://github.com/Lokesh-916/MR-Video',
  },
  {
    slug: 'case-diary', name: 'Case Diary', kind: 'Agents', team: true,
    line: 'A memory agent that prepares lawyers for their next hearing',
    problem: 'A litigation lawyer in India often carries 80 to 200 live matters. Before each hearing they have to rebuild the whole story from old notes.',
    how: [
      { name: 'Recall the case', text: 'Ask it to prepare for a hearing and it pulls back every past hearing in that matter: what the judge asked for, what is still pending and what was promised.' },
      { name: 'Look across other cases', text: 'In parallel it recalls how the same judge and the same opposing counsel behaved in every other matter. A paper diary cannot do that.' },
      { name: 'Write the brief', text: 'The model gets only the recalled facts, and every line it writes has to cite the hearing it came from.' },
      { name: 'Check every citation', text: 'Each citation is checked against what was actually recalled. If a line points at something that was not, the line is dropped.' },
      { name: 'Remember today', text: 'Log the hearing and the diary grows. When a new fact contradicts an old one, the old one is marked as replaced and stays on record.' },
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
      { name: 'Open the model up', text: 'Text goes through Gemma-2-2B. A sparse autoencoder turns one layer of its activity into thousands of features, many of which a person can interpret.' },
      { name: 'Find the risky features', text: 'Comparing hazardous text with ordinary text shows which features belong to the knowledge that should go.' },
      { name: 'Step in only when needed', text: 'The published method, Dynamic SAE Guardrails by Muhamed and co-authors, acts only when enough of those features fire. Ordinary questions pass untouched.' },
      { name: 'Test what is left', text: "We reproduced the paper's main results on the WMDP benchmark. The project is ongoing, so newer findings will appear here once they are public." },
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
      { name: 'Ask before guessing', text: 'The first stage reads the idea and always asks at least one question. What it still has to assume is written down.' },
      { name: 'Design, then split the work', text: 'One stage plans the architecture. Then the database, API, screens and access rules are written side by side, each with a typed output.' },
      { name: 'Check the layers against each other', text: 'A validator looks for mismatches, like a screen that calls a route nobody wrote. Only the broken part is repaired, never the whole app.' },
      { name: 'Run it on paper', text: 'The last stages walk a request from screen to API to database and back, then draw the diagrams.' },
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
      { name: 'Ask in your language', text: 'Type or speak in any of nine Indian languages. The answer comes from a knowledge base of ten Andhra Pradesh certificates, with their rules and common reasons for rejection.' },
      { name: 'Read the documents', text: 'Upload an ID or an income proof. OCR reads it and checks that it is legible, complete and right for that form.' },
      { name: 'Fill the form', text: 'Name, date of birth and address move from the document into the form, and the applicant confirms them.' },
      { name: 'Warn before the queue', text: 'Office rules and past rejections give a risk score with reasons, before anyone stands in line. When the AI is unsure, a human officer takes over.' },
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
      { name: 'Ask the assistant', text: 'Questions are matched against a curated Indian farming knowledge base, and the answer is written from what was found there.' },
      { name: 'Scan a leaf', text: 'A photo goes to the Plant.id API, which names the disease, how bad it is and how to treat it.' },
      { name: 'Hold or sell', text: 'A 14-day price forecast suggests whether to take the harvest to market now or wait.' },
      { name: 'Meet the others', text: 'A marketplace, a community feed and messages to agronomists sit beside the tools, so advice does not stop at a chatbot.' },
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
      { name: 'Understand the photo', text: 'A MiT-B3 transformer encoder shrinks the hazy photo step by step, keeping what matters about the scene.' },
      { name: 'Keep the edges', text: 'Skip connections carry fine detail straight across the network, so signs and outlines stay where they were.' },
      { name: 'Rebuild it clear', text: 'The decoder grows the picture back. Training mixes pixel loss with perceptual loss, so it restores detail and does not make it up.' },
      { name: 'Prove it', text: 'The app clears a photo, adds haze to a clean one, or scores a result against the original with PSNR and SSIM.' },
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
      { name: 'Fourteen dials', text: 'Tile sizes, workgroup shapes, vector widths, loop unrolling and memory flags. Together they make more than a million possible settings.' },
      { name: 'Tame the numbers', text: 'Some settings run many times longer than others, so the models learn the logarithm of the runtime.' },
      { name: 'Let the models compete', text: 'Six models on 2048 by 2048 matrix runs. Linear regression reached only 0.56, because the relationship is far from a straight line. Random forest won.' },
      { name: 'Know before you run', text: 'Turn the dials and the predicted time appears, without touching a GPU.' },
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
      { name: 'Packed food', text: 'Point the camera at a packet and Google Vision reads the ingredient label.' },
      { name: 'Fresh food', text: 'An apple has no label. A pretrained image classifier recognises 36 kinds of fruit and vegetables.' },
      { name: 'Check it against you', text: 'An LLM compares what was found with your allergies, your diet and your goals.' },
      { name: 'Ask a follow-up', text: 'The chat remembers your profile and the last scan, so “can I have two?” makes sense.' },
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
      { name: 'Start with who you are', text: 'Onboarding builds a learner profile: what you know, what you want and how you like to learn.' },
      { name: 'Quiz, then adjust', text: 'Every quiz moves the path. Do well and it climbs, struggle and it explains again more simply.' },
      { name: 'A mentor that remembers', text: 'Long chats are folded into rolling summaries inside a 1,500-token window, so the mentor keeps the thread.' },
      { name: 'See the road ahead', text: 'Career roadmaps and skill trees are drawn as diagrams.' },
    ],
    stack: ['React', 'Express', 'MongoDB', 'Groq', 'Mermaid'],
    code: 'https://github.com/karthikpappala/AdaptIQ',
    extra: { src: '/work/adaptiq.webp', width: 600, height: 400, alt: 'AdaptIQ logo' },
  },
  {
    slug: 'eventhive', name: 'EventHive', kind: 'Full stack', team: true,
    line: 'Runs an event for organizers, volunteers and clients',
    problem: 'Event teams juggle offers, volunteers and expenses in separate chats and sheets.',
    how: [
      { name: 'Clients ask', text: 'They browse organizers, send an offer with a budget and a date, and rate the work afterwards.' },
      { name: 'Organizers run it', text: 'They negotiate the offer, create the event, approve volunteers and track every expense.' },
      { name: 'Volunteers make it happen', text: 'They pick a role in one click, and earn points, ranks and badges for showing up.' },
      { name: 'One gate for everyone', text: 'Every backend route checks the role of the caller. The frontend is plain JavaScript on purpose.' },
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
      { name: 'Understand the mood', text: 'An LLM pulls mood, energy, tempo and instruments out of a plain sentence. If it fails, a keyword parser takes over.' },
      { name: 'Write a better prompt', text: 'Mood templates and energy words turn those settings into a description that a music model understands.' },
      { name: 'Compose', text: "Meta's MusicGen writes the audio from scratch. Higher energy gives it more freedom." },
      { name: 'Finish the track', text: 'Set the length, add effects and export the file.' },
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
      { name: 'Take the order', text: 'A diner asks the way they would ask a waiter: by craving, by diet or by price.' },
      { name: 'Look at the menu', text: 'The question is matched against the menu with FAISS, so suggestions are dishes that are really on it.' },
      { name: 'Know when to leave the table', text: 'An agent decides whether the menu is enough. If not, it searches the web.' },
      { name: 'Answer like a waiter', text: 'What was found becomes one short reply.' },
    ],
    stack: ['LangChain', 'FAISS', 'Groq', 'Flask'],
    code: 'https://github.com/Lokesh-916/DineAssist',
  },
  {
    slug: 'speaker-recognition', name: 'Speaker Recognition', kind: 'Machine learning',
    line: 'Tells who is speaking from one second of audio',
    problem: 'My capstone at Samsung Innovation Campus.',
    how: [
      { name: 'Cut it into seconds', text: 'Recordings are brought to one sample rate, trimmed and split into one-second pieces.' },
      { name: 'Turn sound into a picture', text: 'Each second becomes MFCC features, a compact fingerprint of how a voice is shaped.' },
      { name: 'Listen in order', text: 'A 128-unit LSTM reads the features one after another and remembers what came before. With so little data it suited the job better than a transformer.' },
      { name: 'Name the voice', text: 'The last layer gives every known speaker a probability, and the highest one wins.' },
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
      { name: 'Read everything', text: 'Each morning the bot reads 95 company career pages and several job platforms, about 14,000 postings.' },
      { name: 'Three filters', text: 'In India, technical and open to freshers. It reads the job description as well as the title, because titles lie.' },
      { name: 'A second reading', text: 'When the lab GPU is free, a local LLM notes eligibility, pay and deadline. Nothing leaves our own machine.' },
      { name: 'One message', text: 'My batch wakes up to one message with jobs, paid internships, hackathons and events.' },
    ],
    facts: [{ value: '95', label: 'career pages read' }, { value: '~14,000', label: 'postings found' }, { value: '~300', label: 'left after filtering' }],
    stack: ['Python', 'Telegram', 'Local LLM'],
    code: 'https://github.com/Lokesh-916/Job-Search-Agent',
  },
];
