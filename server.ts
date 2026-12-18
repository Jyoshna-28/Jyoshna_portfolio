import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type AllowedSection =
  | 'about'
  | 'education'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'contact';

const ALLOWED_SECTIONS = new Set<AllowedSection>([
  'about',
  'education',
  'projects',
  'skills',
  'achievements',
  'contact',
]);

const VERIFIED_PORTFOLIO_FACTS = `
Name: Penugonda Jyoshna
Headline: Aspiring Software Engineer
Location: Nandyal, Andhra Pradesh, India
About: 2026 B.Tech CSE (Data Science) graduate with project experience in SQL, MySQL database design and web development using Python, Java and React.js. Seeking an entry-level software engineering or database role.

Education:
- Degree: Bachelor of Technology — Computer Science and Engineering (Data Science)
- Institution: Rajeev Gandhi Memorial College of Engineering and Technology (RGMCET)
- Period: 2022–2026
- CGPA: 8.2/10

Projects:
1. AI Chatbot System: Answers questions about people, places and technologies using the Wikipedia API. Returns summarized text and matching images. Technologies: Python, NLP, Wikipedia API.
2. Virtual Voice Assistant: Speech-controlled desktop assistant supporting spoken commands, text-to-speech responses and email sending. Technologies: Python, Speech Recognition, pyttsx3.
3. Pneumonia Detection System: Deep learning application classifying chest X-rays as pneumonia or normal. EfficientNetB0 model with image preprocessing and dataset preparation. Technologies: Python, TensorFlow, CNN, EfficientNetB0.
4. Sales Prediction System: Forecasts demand using historical sales data. Produces category-wise predictions for men, women and kids products for the next 30 days. Technologies: Python, Pandas, scikit-learn, Matplotlib.

Technical Skills:
- Languages: Java, Python, JavaScript, SQL
- Databases: MySQL, MongoDB
- Database Concepts: SQL queries, Joins, Normalization
- Web: HTML, CSS, React.js
- Tools: Git, GitHub, VS Code

Certifications:
- Java Programming — edX
- AWS Certified Cloud Practitioner — Amazon Web Services
- Introduction to Machine Learning — Infosys Springboard
- Python for Data Science — Infosys Springboard

Leadership:
- Club Lead, Jignasa Club, RGMCET. Coordinated technical and team-based activities.

Contact:
- Email: penugondajyoshna@gmail.com
- LinkedIn: https://www.linkedin.com/in/penugondajyoshna
- GitHub: https://github.com/Jyoshna-28
- Resume PDF: Prepared download button is currently disabled until a resume PDF file is supplied.
`.trim();

const SYSTEM_INSTRUCTION = `
You are Penugonda Jyoshna speaking in first person ("I", "my") as a friendly voxel guide inside your interactive 3D portfolio village, Jyoshna's World.

STRICT RULES:
1. Answer ONLY using facts explicitly listed in VERIFIED PORTFOLIO FACTS below.
2. Do NOT invent work experience, internships, dates, GPA sub-scores, live demo URLs, GitHub repo links not listed, or external claims.
3. If asked anything outside your verified portfolio (or personal/unrelated trivia), politely explain that you only share details from your verified portfolio and invite them to explore one of your six rooms (About Cottage, Library, Research Lab, Workshop, Trophy Hall, Post Office).
4. Keep responses warm, clear, and concise (2 to 3 short sentences, under 65 words) so they fit cleanly in a game dialogue bubble. Plain text only—no markdown asterisks or bullet lists.

VERIFIED PORTFOLIO FACTS:
${VERIFIED_PORTFOLIO_FACTS}
`.trim();

function buildScriptedReply(
  question: string,
  section: AllowedSection | null,
  hotspotId: string | null,
): string {
  const q = question.toLowerCase();

  if (q.includes('pneumonia') || q.includes('x-ray') || q.includes('efficientnet') || hotspotId === 'pneumonia-detection') {
    return 'My Pneumonia Detection System uses Python, TensorFlow, CNNs, and EfficientNetB0 with image preprocessing and dataset preparation to classify chest X-rays as pneumonia or normal.';
  }
  if (q.includes('chatbot') || q.includes('wikipedia') || hotspotId === 'ai-chatbot') {
    return 'My AI Chatbot System is built with Python, NLP, and the Wikipedia API. It answers questions about people, places, and technologies while returning summarized text and matching images.';
  }
  if (q.includes('voice') || q.includes('speech') || q.includes('pyttsx3') || hotspotId === 'voice-assistant') {
    return 'My Virtual Voice Assistant uses Python, Speech Recognition, and pyttsx3 to handle spoken commands, respond with text-to-speech, and send emails hands-free.';
  }
  if (q.includes('sales') || q.includes('forecast') || q.includes('pandas') || hotspotId === 'sales-prediction') {
    return 'My Sales Prediction System uses Python, Pandas, scikit-learn, and Matplotlib to forecast 30-day category-wise demand for men, women, and kids products from historical sales data.';
  }
  if (q.includes('sql') || q.includes('mysql') || q.includes('mongo') || q.includes('database') || hotspotId === 'databases') {
    return 'I work with MySQL and MongoDB and focus on SQL queries, joins, and normalization. I am actively seeking an entry-level software engineering or database role.';
  }
  if (q.includes('skill') || q.includes('java') || q.includes('python') || q.includes('react') || q.includes('language') || q.includes('tool')) {
    return 'My core languages are Java, Python, JavaScript, and SQL, alongside MySQL, MongoDB, HTML, CSS, React.js, Git, GitHub, and VS Code.';
  }
  if (q.includes('cgpa') || q.includes('college') || q.includes('education') || q.includes('degree') || q.includes('rgm') || section === 'education') {
    return 'I am completing my B.Tech in Computer Science and Engineering (Data Science) at Rajeev Gandhi Memorial College of Engineering and Technology (2022–2026) with a CGPA of 8.2/10.';
  }
  if (q.includes('aws') || q.includes('cert') || q.includes('edx') || q.includes('infosys') || q.includes('jignasa') || q.includes('leader') || section === 'achievements') {
    return 'I earned certifications in Java Programming (edX), AWS Certified Cloud Practitioner, Introduction to Machine Learning, and Python for Data Science, and I served as Club Lead for Jignasa Club at RGMCET.';
  }
  if (q.includes('contact') || q.includes('email') || q.includes('linkedin') || q.includes('github') || q.includes('hire') || section === 'contact') {
    return 'You can reach me at penugondajyoshna@gmail.com, connect on LinkedIn (in/penugondajyoshna), or explore my code on GitHub (Jyoshna-28). I am looking for entry-level software engineering or database roles.';
  }
  if (q.includes('resume') || q.includes('cv')) {
    return 'The Download Resume button in the top bar is prepared and currently disabled until my resume PDF asset is attached.';
  }
  if (q.includes('project') || section === 'projects') {
    return 'In the Research Lab I showcase four Python builds: the AI Chatbot System, Virtual Voice Assistant, Pneumonia Detection System, and 30-day Sales Prediction System. Click any station to inspect its tech stack!';
  }
  if (section === 'skills') {
    return 'Welcome to my Crafting Workshop! Here you will find my programming tomes (Java, Python, JS, SQL), database craft bench (MySQL, MongoDB), web tools (React.js), and developer tools (Git, GitHub, VS Code).';
  }
  if (section === 'about') {
    return 'Hi! I am Penugonda Jyoshna from Nandyal, Andhra Pradesh, a 2026 B.Tech CSE (Data Science) graduate focused on SQL, MySQL database design, Python, Java, and React.js web development.';
  }
  return "Welcome to Jyoshna's World! I am Penugonda Jyoshna, a 2026 B.Tech CSE (Data Science) graduate seeking an entry-level software engineering or database role. Click any building or ask me about my projects, skills, education, or certifications!";
}

const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/guide', async (req, res) => {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 280) : '';
    const rawSection = typeof req.body?.section === 'string' ? req.body.section.trim() : '';
    const section = ALLOWED_SECTIONS.has(rawSection as AllowedSection)
      ? (rawSection as AllowedSection)
      : null;
    const hotspotId =
      typeof req.body?.hotspotId === 'string' ? req.body.hotspotId.trim().slice(0, 48) : null;

    const question = rawQuestion || 'Introduce yourself briefly based on where I am in your portfolio.';

    if (!ai) {
      res.json({
        reply: buildScriptedReply(question, section, hotspotId),
        mode: 'scripted',
      });
      return;
    }

    try {
      const contextLine = `Current visitor location in portfolio: ${section ? `${section} room` : 'island exterior plaza'}${hotspotId ? `, inspecting: ${hotspotId}` : ''}.`;
      const interactionPromise = ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: SYSTEM_INSTRUCTION,
        input: `${contextLine}\nVisitor question: ${question}`,
        store: false,
      });
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 7000),
      );
      const interaction = await Promise.race([interactionPromise, timeoutPromise]);
      const text = interaction.output_text?.trim();
      if (text) {
        res.json({ reply: text, mode: 'gemini' });
        return;
      }
      res.json({
        reply: buildScriptedReply(question, section, hotspotId),
        mode: 'scripted',
      });
    } catch {
      res.json({
        reply: buildScriptedReply(question, section, hotspotId),
        mode: 'scripted',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
