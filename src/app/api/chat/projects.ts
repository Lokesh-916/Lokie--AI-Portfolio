interface ProjectNotes {
  name: string;
  aliases: RegExp;
  notes: string;
}

// Detailed notes stay out of the base prompt and are added only when a project comes up,
// which keeps each request small enough for the free daily token quota.
const PROJECTS: ProjectNotes[] = [
  {
    name: 'AdaptIQ',
    aliases: /adapt\s?iq/i,
    notes: `Team project. Adaptive learning and career guidance platform.
- Problem: learning paths are usually one-size-fits-all.
- Flow: onboarding builds a profile, AI-generated quizzes adjust topic and difficulty to performance, a mentor chat gives context-aware guidance, and a dashboard suggests the next best action.
- Career roadmaps and skill trees are drawn with Mermaid.js. Past learning can be imported from ChatGPT or Gemini exports.
- Long chats use rolling summaries inside a 1500-token window, so the profile persists without bloating the context.
- Stack: React 19, Vite, Tailwind CSS, Express, MongoDB, Groq.
- Code: https://github.com/karthikpappala/AdaptIQ`,
  },
  {
    name: 'AbleEat',
    aliases: /able\s?eat/i,
    notes: `Food analysis app for people with allergies, dietary restrictions or health goals.
- Two modes: packed food, where Google Vision OCR reads the ingredient label, and fresh produce, where an image classifier recognises 36 kinds of fruit and vegetables.
- An LLM checks ingredients against the user's allergies and goals, and a chat assistant answers using the profile and the latest scan.
- Works with a live phone camera or an uploaded photo.
- Stack: React, Vite, Tailwind CSS, Flask, Google Vision API, Hugging Face Transformers, Groq.
- Code: https://github.com/Lokesh-916/AbleEat`,
  },
  {
    name: 'Croporia',
    aliases: /croporia|farm(er|ing)|agricultur|crop/i,
    notes: `Team project. Farming platform for Indian farmers.
- Three services: a React app, an Express and MongoDB API, and a FastAPI service for AI.
- Farm assistant: RAG with LangChain and a FAISS index over a curated Indian farming knowledge base.
- Leaf photos are checked for disease through the Plant.id API.
- Also has 43+ crop profiles, a yield predictor, a climate simulator, a 14-day hold-or-sell price forecast, a crop marketplace, a community feed and expert messaging.
- Stack: React 19, Tailwind CSS, Express, MongoDB, FastAPI, LangChain, FAISS, LLaMA 3.3 70B on Groq.
- Code: https://github.com/Lokesh-916/Croporia`,
  },
  {
    name: 'SevaSetu',
    aliases: /seva\s?setu|government (form|certificate)/i,
    notes: `Team project. Helps Indian citizens avoid having government applications rejected.
- Covers 10 Andhra Pradesh certificates, such as income, caste, residence and land records, with required documents, common rejection reasons and typical times.
- Validates uploaded documents with EasyOCR, fills forms from an ID, and flags likely rejection reasons before submission.
- Answers in 9 Indian languages, accepts voice input, and hands over to a human officer when it is unsure.
- Retrieval uses sentence-transformers over the certificate knowledge base.
- Stack: React, TypeScript, FastAPI, SQLAlchemy, EasyOCR, scikit-learn, AWS Bedrock, Groq, Docker.
- Live demo: https://sevasetu-demo.vercel.app/
- Code: https://github.com/jahnaviyakkala/SevaSetu`,
  },
  {
    name: 'EventHive',
    aliases: /event\s?hive|volunteer/i,
    notes: `Team project. Event operations platform for organizers, volunteers and clients.
- Organizers create events, negotiate client offers, approve volunteers, and track expenses and analytics.
- Volunteers enroll in roles and earn XP, ranks and badges. Clients send offers and rate organizers.
- The frontend is plain JavaScript on purpose, with no framework. Every backend route has role-based access control.
- Stack: Node.js, Express, MongoDB, JWT, Tailwind CSS.
- Live demo: https://eventhive-8yfl.onrender.com (free hosting, so the first load can take around 20 seconds)
- Code: https://github.com/Lokesh-916/EventHive`,
  },
  {
    name: 'DineAssist',
    aliases: /dine\s?assist|restaurant/i,
    notes: `Restaurant assistant built during the OpenAI Hackathon.
- Answers menu questions with RAG over a FAISS index of the menu, and suggests dishes by craving, diet and price.
- An agent decides when the menu is not enough and falls back to web search.
- Stack: LangChain, FAISS, Groq, Flask.
- Code: https://github.com/Lokesh-916/DineAssist`,
  },
  {
    name: 'Deep Dehazing',
    aliases: /dehaz|haz[ey]/i,
    notes: `Team project from a datathon. Removes haze from photos, motivated by North Indian winter smog and road safety.
- U-Net with a MiT-B3 transformer encoder, trained with a mix of reconstruction and perceptual loss so it restores detail instead of inventing it.
- Results: 20.53 dB PSNR and 0.9109 SSIM, at about 580 ms per image on a CPU.
- The Flask app can dehaze a photo, add synthetic haze to a clean one, or score a result against the ground truth.
- Code: https://github.com/karthikpappala/Deep-Dehazing`,
  },
  {
    name: 'MR. Video',
    aliases: /mr\.?[\s-]?video|long videos?/i,
    notes: `A big data project for understanding long videos, built with MapReduce on a two-node cluster. It follows the MR. Video paper's idea of MapReduce for long video understanding.
- Map: the video is cut into 10-second clips, shared between the nodes, and an 11B vision model (Llama 3.2 Vision on Ollama) describes each clip. faster-whisper transcribes speech.
- Reduce: descriptions are merged so characters keep the same name through the whole video.
- For each question, a second pass finds the relevant scenes and a third re-examines them closely before answering.
- My improved version took 577 s against 761 s for my baseline on the same video, about 24% less, and scored 73.3% against 66.7% on a small 15-question test.
- The biggest bottleneck was the vision model returning invalid JSON and retrying, fixed by enforcing JSON at the engine level. Clips that are too dense are split into 5-second pieces and retried.
- Low-motion filtering and removing repeated captions avoid needless vision model calls.
- Stack: Python, Llama 3.2 Vision, Llama 3, Ollama, OpenCV, faster-whisper, asyncio, SSH-based cluster manager.
- Code: https://github.com/Lokesh-916/MR-Video`,
  },
  {
    name: 'GPU Kernel Execution Time Prediction',
    aliases: /gpu|sgemm|kernel/i,
    notes: `Predicts how long a 2048x2048 SGEMM kernel takes from 14 tuning parameters, without running it.
- Compared linear regression, decision tree, random forest, SVM, XGBoost and polynomial regression.
- Random forest was best, with an R² of 0.9994 on log-transformed runtime. Linear regression only reached 0.56, because the relationship is far from linear.
- Stack: Python, scikit-learn, Pandas, NumPy.
- Code: https://github.com/Lokesh-916/GPU-Kernel-Execution-Time-Prediction`,
  },
  {
    name: 'Voice-Based Speaker Recognition',
    aliases: /speaker|voice[\s-]based|samsung/i,
    notes: `Capstone project at Samsung Innovation Campus. Identifies who is speaking.
- Audio is resampled, split into 1-second segments and turned into MFCC features.
- An LSTM layer with 128 units feeds a dense layer and a softmax over the speakers. LSTMs suited a small sequential dataset better than a transformer.
- Stack: Python, TensorFlow, Librosa.
- Code: https://github.com/Lokesh-916/SIC-AI-Project`,
  },
  {
    name: 'MelodAI',
    aliases: /melod\s?ai|music|infosys/i,
    notes: `Built during the Infosys SpringBoard internship. Turns a plain-English description into original music.
- An LLM expands the description, then Meta's MusicGen composes the audio.
- Includes 8 moods, context tags, controls for length and creativity, audio effects and export to several formats.
- Stack: React, TypeScript, Flask, PyTorch, AudioCraft.
- Code: https://github.com/Lokesh-916/MelodAI`,
  },
  {
    name: 'Case Diary',
    aliases: /case\s?diary|lawyer|legal|court|hearing/i,
    notes: `Team project. A memory agent for Indian litigation lawyers, who often carry 80 to 200 live matters.
- Asked to prepare for a hearing, it recalls every past hearing in that matter, and how the judge and opposing counsel behaved in other matters.
- Every line in the brief cites the hearing it came from, and citations that were not recalled are dropped.
- Stack: Python, FastAPI, Hindsight for memory, gpt-oss-120b on Groq.
- Code: https://github.com/jahnaviyakkala/case-diary`,
  },
  {
    name: 'First Light',
    aliases: /first\s?light|placement|job[\s-]search|telegram/i,
    notes: `A Telegram bot that sends my batch one message every morning with tech jobs, paid internships, hackathons and events.
- Reads the career pages of 95 companies plus several platforms, and narrows roughly 14,000 postings to about 300 that are in India, technical and open to freshers.
- When the lab GPU is free, a local LLM reads each posting and notes eligibility, pay and deadline.
- Stack: Python.
- Code: https://github.com/Lokesh-916/Job-Search-Agent`,
  },
  {
    name: 'ProtoFlow',
    aliases: /proto\s?flow|compiler/i,
    notes: `Turns a plain-English app idea into consistent UI, API, database and auth schemas, working like a compiler.
- Seven stages, each with one job and a typed output, so a failure in one does not corrupt the rest.
- A validator checks the layers against each other, and only the broken part is repaired instead of regenerating everything.
- It always asks the user at least one clarifying question instead of guessing features.
- Code: https://github.com/Lokesh-916/ProtoFlow`,
  },
];

const MAX_PROJECTS = 2;
const RECENT_MESSAGES = 4;

// Look at the newest messages first, so "tell me more" keeps the project being discussed
export function findProjectNotes(messages: { content: string }[]) {
  const found: ProjectNotes[] = [];
  for (const message of messages.slice(-RECENT_MESSAGES).reverse()) {
    for (const project of PROJECTS) {
      if (found.length === MAX_PROJECTS) return format(found);
      if (!found.includes(project) && project.aliases.test(message.content)) {
        found.push(project);
      }
    }
  }
  return format(found);
}

function format(projects: ProjectNotes[]) {
  if (projects.length === 0) return '';
  const notes = projects.map(({ name, notes }) => `### ${name}\n\n${notes}`).join('\n\n');
  return `\n## Details on the projects being discussed\n\n${notes}\n`;
}
