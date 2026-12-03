export type Exam = {
  slug: string;
  name: string;
  category: string;
  description: string;
  subjects: string[];
};

export type ExamGuide = {
  overview: string;
  conductingBody: string;
  examLevel: string;
  subjectTopics: Record<string, string[]>;
  examPattern?: {
    rows: Array<{
      paper: string;
      sections: string;
      questions: string;
      marks: string;
      duration: string;
      negativeMarking: string;
    }>;
    note: string;
  };
  stages: Array<{ name: string; detail: string }>;
  preparationSteps: Array<{ title: string; detail: string }>;
};

type CompleteExamGuide = ExamGuide & { examPattern: NonNullable<ExamGuide["examPattern"]> };

export type TestSeries = {
  slug: string;
  title: string;
  exam: string;
  tests: number;
  language: string;
  price: number;
  free: boolean;
  description: string;
  trending?: boolean;
  rating?: number;
  attempts?: number;
};

export const examCategories = [
  { name: "Civil Services", description: "UPSC and state civil services examinations", icon: "01" },
  { name: "SSC & Railways", description: "SSC CGL, CHSL, MTS and Railway exams", icon: "02" },
  { name: "Banking", description: "SBI, IBPS and RBI exam preparation", icon: "03" },
  { name: "Defence", description: "NDA, CDS and AFCAT practice", icon: "04" },
  { name: "Teaching", description: "CTET, STET and state TET exams", icon: "05" },
  { name: "State & Police", description: "State PCS, police and government exams", icon: "06" },
];

export const exams: Exam[] = [
  { slug: "upsc", name: "UPSC Civil Services", category: "Civil Services", description: "Build a steady preparation routine for the Civil Services Examination with structured practice.", subjects: ["General Studies", "History", "Geography", "Polity", "Economy"] },
  { slug: "bpsc", name: "BPSC", category: "Civil Services", description: "Practice for Bihar Public Service Commission examinations with focused tests.", subjects: ["General Studies", "History", "Geography", "Bihar Special"] },
  { slug: "ssc-cgl", name: "SSC CGL", category: "SSC & Railways", description: "Practice quantitative aptitude, reasoning, English, and general awareness.", subjects: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"] },
  { slug: "ssc-chsl", name: "SSC CHSL", category: "SSC & Railways", description: "Build speed and accuracy across the CHSL examination subjects.", subjects: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"] },
  { slug: "railway-ntpc", name: "Railway NTPC", category: "SSC & Railways", description: "Prepare with focused practice for Railway NTPC examinations.", subjects: ["Mathematics", "Reasoning", "General Awareness"] },
  { slug: "sbi-po", name: "SBI PO", category: "Banking", description: "Strengthen core banking examination skills through regular practice.", subjects: ["Quantitative Aptitude", "Reasoning", "English", "Banking Awareness"] },
  { slug: "nda", name: "NDA", category: "Defence", description: "Prepare for NDA with subject-focused practice and mock tests.", subjects: ["Mathematics", "General Ability Test"] },
  { slug: "ctet", name: "CTET", category: "Teaching", description: "Review pedagogy and subject knowledge with structured practice.", subjects: ["Child Development", "Language", "Mathematics", "Environmental Studies"] },
  { slug: "state-pcs", name: "State PCS", category: "State & Police", description: "Explore state public service exam preparation and practice.", subjects: ["General Studies", "State-specific Studies"] },
];

const examGuides: Record<string, ExamGuide> = {
  upsc: {
    overview: "The Civil Services Examination is a multi-stage national selection process for a range of public-service roles. Build a broad understanding of the syllabus, connect current issues with core subjects, and use previous papers to practise the style of questions.",
    conductingBody: "Union Public Service Commission",
    examLevel: "National",
    subjectTopics: {
      "General Studies": ["Governance and public policy", "Environment and science", "Current national and global issues"],
      History: ["Ancient and medieval India", "Modern India and the freedom movement", "Culture and heritage"],
      Geography: ["Physical geography", "Resources and human geography", "Indian and world maps"],
      Polity: ["Constitutional framework", "Parliament and public institutions", "Rights and governance"],
      Economy: ["Economic fundamentals", "Public finance and development", "Indian economy"],
    },
    stages: [
      { name: "Preliminary examination", detail: "Objective screening papers assess breadth of knowledge and aptitude; consult the current notification for paper rules." },
      { name: "Main examination", detail: "Written papers assess in-depth understanding, analysis and clear structured answers." },
      { name: "Personality test", detail: "The final interaction assesses suitability for public service as described in the official process." },
    ],
    preparationSteps: [
      { title: "Map the syllabus", detail: "Break each subject into weekly topics and keep a short list of concepts to revisit." },
      { title: "Connect news to concepts", detail: "Make concise notes that link current affairs to the relevant static subject." },
      { title: "Practise both formats", detail: "Alternate timed objective practice with answer writing, then review errors and clarity." },
    ],
  },
  bpsc: {
    overview: "BPSC examinations assess general awareness and knowledge relevant to public-service roles in Bihar. Preparation is strongest when core general studies is paired with regular revision of Bihar-specific history, geography, economy and governance.",
    conductingBody: "Bihar Public Service Commission",
    examLevel: "State",
    subjectTopics: {
      "General Studies": ["Indian history and national movement", "Polity and economy", "Science and current affairs"],
      History: ["Bihar's historical heritage", "Modern India", "Important regional movements"],
      Geography: ["Physical geography", "Indian resources and agriculture", "Bihar geography"],
      "Bihar Special": ["State history and culture", "Bihar economy and development", "Geography and administration of Bihar"],
    },
    stages: [
      { name: "Written examination", detail: "The subjects, paper structure and marking rules depend on the specific BPSC recruitment notification." },
      { name: "Further selection", detail: "Interview, document verification or other stages may apply to a post; verify the notice for your exam." },
    ],
    preparationSteps: [
      { title: "Build core concepts", detail: "Cover general studies foundations before expanding into detail-heavy state topics." },
      { title: "Create Bihar revision notes", detail: "Keep maps, timelines, schemes and state facts in a compact, regularly updated notebook." },
      { title: "Practise under time limits", detail: "Use mock questions and previous papers where available; review accuracy and time spent." },
    ],
  },
  "ssc-cgl": {
    overview: "SSC CGL recruits candidates for graduate-level posts across Government of India departments and offices. A balanced routine across quantitative aptitude, reasoning, English and general awareness helps build both accuracy and speed.",
    conductingBody: "Staff Selection Commission",
    examLevel: "National",
    subjectTopics: {
      "Quantitative Aptitude": ["Arithmetic and number systems", "Algebra and geometry", "Data interpretation"],
      Reasoning: ["Analogy and classification", "Series and coding", "Logical and spatial reasoning"],
      English: ["Grammar and usage", "Vocabulary and comprehension", "Sentence correction"],
      "General Awareness": ["History, geography and polity", "Economy and general science", "Current events"],
    },
    examPattern: {
      rows: [
        { paper: "Tier I", sections: "General Intelligence & Reasoning", questions: "25", marks: "50", duration: "15 minutes", negativeMarking: "−0.50 per wrong answer" },
        { paper: "Tier I", sections: "General Awareness", questions: "25", marks: "50", duration: "15 minutes", negativeMarking: "−0.50 per wrong answer" },
        { paper: "Tier I", sections: "Quantitative Aptitude", questions: "25", marks: "50", duration: "15 minutes", negativeMarking: "−0.50 per wrong answer" },
        { paper: "Tier I", sections: "English Comprehension", questions: "25", marks: "50", duration: "15 minutes", negativeMarking: "−0.50 per wrong answer" },
        { paper: "Tier II · Paper I (compulsory)", sections: "Mathematical Abilities (30), Reasoning & General Intelligence (30), English Language & Comprehension (45), General Awareness (25), Computer Knowledge Test (20; qualifying), and DEST (qualifying)", questions: "150 MCQs + DEST", marks: "450 total; computer test is qualifying", duration: "2 hours 30 minutes, including DEST", negativeMarking: "−1 per wrong MCQ in Sections I–III" },
        { paper: "Tier II · Paper II (post-specific)", sections: "Statistics; for Junior Statistical Officer / Statistical Investigator Grade-II posts", questions: "100", marks: "200", duration: "2 hours", negativeMarking: "−0.50 per wrong answer" },
        { paper: "Tier II · Paper III (if notified)", sections: "Finance & Economics; for Assistant Audit Officer / Assistant Accounts Officer posts", questions: "100", marks: "200", duration: "2 hours", negativeMarking: "−0.50 per wrong answer" },
      ],
      note: "Tier I is qualifying. Tier II Paper I is compulsory; Paper II and Paper III depend on the post and recruitment cycle. Check the latest SSC notification for the applicable papers, timings, and marking rules.",
    },
    stages: [
      { name: "Tier I", detail: "A computer-based screening stage covering the subjects listed in the current SSC notification." },
      { name: "Tier II", detail: "Further computer-based papers assess role-relevant skills; paper combinations and qualifying rules can vary by post." },
      { name: "Post allocation", detail: "Allocation follows the notified requirements, candidate preferences, merit and applicable eligibility conditions." },
    ],
    preparationSteps: [
      { title: "Set a subject-wise baseline", detail: "Take a short diagnostic test in each subject and track accuracy as well as time." },
      { title: "Practise daily in timed sets", detail: "Rotate quantitative, reasoning and English drills; reserve time for general awareness revision." },
      { title: "Review every mock", detail: "Tag errors by concept, calculation or rushing, and repeat weak topics before the next test." },
    ],
  },
  "ssc-chsl": {
    overview: "SSC CHSL is a national recruitment examination for posts notified at the 10+2 level. Preparation typically rewards a combination of sound fundamentals, careful reading and efficient timed practice.",
    conductingBody: "Staff Selection Commission",
    examLevel: "National",
    subjectTopics: {
      "Quantitative Aptitude": ["Arithmetic fundamentals", "Basic algebra and geometry", "Charts and data interpretation"],
      Reasoning: ["Verbal and non-verbal reasoning", "Series and coding-decoding", "Problem solving"],
      English: ["Grammar and vocabulary", "Reading comprehension", "Sentence and passage correction"],
      "General Awareness": ["Indian history and geography", "Polity and general science", "Current events"],
    },
    stages: [
      { name: "Computer-based examination", detail: "The notified papers assess the subjects and skills specified for the recruitment cycle." },
      { name: "Skill or typing test", detail: "A qualifying skill or typing assessment may apply depending on the post and current notification." },
      { name: "Document verification", detail: "Candidates must meet the post-specific eligibility and document requirements in the official notice." },
    ],
    preparationSteps: [
      { title: "Strengthen fundamentals", detail: "Revise core arithmetic, grammar rules and common reasoning patterns before increasing speed." },
      { title: "Use short timed drills", detail: "Practise small question sets to improve pace without sacrificing accuracy." },
      { title: "Include skill practice", detail: "If your preferred post requires it, start typing or skill-test practice early and consistently." },
    ],
  },
  "railway-ntpc": {
    overview: "Railway NTPC recruitment covers notified non-technical posts in Indian Railways. Candidates should prepare the common subject areas while checking the post-wise requirements and selection stages in the relevant recruitment notice.",
    conductingBody: "Railway Recruitment Boards",
    examLevel: "National",
    subjectTopics: {
      Mathematics: ["Number system and arithmetic", "Algebra and geometry", "Data interpretation"],
      Reasoning: ["Analytical reasoning", "Series and coding", "Puzzles and spatial skills"],
      "General Awareness": ["History, geography and polity", "General science", "Current affairs and railway awareness"],
    },
    stages: [
      { name: "Computer-based tests", detail: "Computer-based stages assess the notified subjects; the number and rules are set by the recruitment notice." },
      { name: "Post-specific assessment", detail: "A typing skill test or aptitude test may be required for certain posts." },
      { name: "Verification and medical", detail: "Document checks and medical standards depend on the post and the official recruitment rules." },
    ],
    preparationSteps: [
      { title: "Cover the common syllabus", detail: "Build a weekly plan around mathematics, reasoning and general awareness." },
      { title: "Revise with mixed quizzes", detail: "Mix topics in timed practice to build familiarity with switching between sections." },
      { title: "Check post requirements", detail: "Identify any applicable skill test or medical standard from the official notice before planning." },
    ],
  },
  "sbi-po": {
    overview: "SBI PO is a recruitment examination for Probationary Officers at State Bank of India. Candidates need a strong base in aptitude, reasoning and English, alongside awareness of banking and current affairs.",
    conductingBody: "State Bank of India",
    examLevel: "National",
    subjectTopics: {
      "Quantitative Aptitude": ["Arithmetic and data analysis", "Number series", "Tables, charts and caselets"],
      Reasoning: ["Logical reasoning", "Puzzles and seating arrangements", "Critical reasoning"],
      English: ["Reading comprehension", "Grammar and usage", "Vocabulary and verbal ability"],
      "Banking Awareness": ["Banking and financial basics", "RBI and monetary policy", "Current economic developments"],
    },
    stages: [
      { name: "Preliminary examination", detail: "An initial online assessment covers the subjects and qualifying rules in the current notice." },
      { name: "Main examination", detail: "The next stage assesses broader aptitude and may include descriptive or other components as notified." },
      { name: "Final assessment", detail: "Further assessment and final merit criteria are defined by SBI for each recruitment cycle." },
    ],
    preparationSteps: [
      { title: "Practise timed aptitude", detail: "Use short sectional drills to improve question selection and reduce avoidable errors." },
      { title: "Read and summarise", detail: "Build English comprehension and maintain concise notes on banking and economic developments." },
      { title: "Simulate full tests", detail: "Take complete mocks under exam-like conditions and analyse the time spent per section." },
    ],
  },
  nda: {
    overview: "The NDA and Naval Academy examination is an entry route for candidates seeking officer training in the armed forces. Alongside academic preparation, candidates should understand the notified eligibility, physical and selection requirements.",
    conductingBody: "Union Public Service Commission",
    examLevel: "National",
    subjectTopics: {
      Mathematics: ["Algebra and trigonometry", "Calculus and coordinate geometry", "Statistics and probability"],
      "General Ability Test": ["English comprehension and grammar", "Physics, chemistry and general science", "History, geography and current affairs"],
    },
    stages: [
      { name: "Written examination", detail: "The written papers cover mathematics and general ability; confirm the latest syllabus and scheme in the notice." },
      { name: "Services selection", detail: "Candidates qualifying in the written stage are considered for the Services Selection Board process." },
      { name: "Medical and final merit", detail: "Medical fitness and final selection follow the notified standards and available vacancies." },
    ],
    preparationSteps: [
      { title: "Revise school-level concepts", detail: "Build accuracy in mathematics and the science topics named in the current syllabus." },
      { title: "Read broadly", detail: "Practise English comprehension and revise history, geography and current events regularly." },
      { title: "Prepare beyond the written test", detail: "Understand the selection process and maintain a healthy, consistent routine." },
    ],
  },
  ctet: {
    overview: "CTET assesses eligibility-related teaching knowledge for candidates seeking teaching roles covered by the Central Teacher Eligibility Test. Select the paper aligned with the intended teaching level and use the official bulletin to confirm its subjects and rules.",
    conductingBody: "Central Board of Secondary Education",
    examLevel: "National",
    subjectTopics: {
      "Child Development": ["Child growth and development", "Learning and inclusive education", "Teaching-learning processes"],
      Language: ["Language comprehension", "Communication skills", "Language pedagogy"],
      Mathematics: ["Number and measurement concepts", "Problem solving", "Mathematics pedagogy"],
      "Environmental Studies": ["Family and community", "Natural and social environment", "EVS pedagogy"],
    },
    stages: [
      { name: "Choose the relevant paper", detail: "Paper choice depends on the teaching level sought; review the CTET bulletin before applying." },
      { name: "Written test", detail: "The paper assesses child development and pedagogy alongside language and subject components." },
      { name: "Eligibility use", detail: "Qualifying CTET is one eligibility condition; recruitment bodies may set additional requirements." },
    ],
    preparationSteps: [
      { title: "Understand the paper", detail: "Confirm the relevant paper, subject combination and syllabus from the latest bulletin." },
      { title: "Focus on pedagogy", detail: "Study concepts through classroom examples and practise applying them to learner scenarios." },
      { title: "Practise comprehension", detail: "Use regular language and subject questions, then revisit the concepts behind mistakes." },
    ],
  },
  "state-pcs": {
    overview: "State PCS examinations recruit for civil-service roles within a state. The structure, state-specific syllabus and eligibility are set by the relevant State Public Service Commission, so use this guide alongside that commission's current notification.",
    conductingBody: "Relevant State Public Service Commission",
    examLevel: "State",
    subjectTopics: {
      "General Studies": ["Indian history and polity", "Geography, economy and science", "Current affairs"],
      "State-specific Studies": ["State history and culture", "State geography and economy", "Government programmes and administration"],
    },
    stages: [
      { name: "Preliminary stage", detail: "Many state commissions use a screening examination; papers and qualifying rules vary." },
      { name: "Main stage", detail: "Written papers may assess general studies and state-specific topics in greater depth." },
      { name: "Further assessment", detail: "Interview or other assessment may apply according to the particular commission's rules." },
    ],
    preparationSteps: [
      { title: "Find your commission's syllabus", detail: "Use the official state commission notice to identify the exact papers and state topics." },
      { title: "Pair national and state study", detail: "Study core subjects alongside state history, geography, economy and governance." },
      { title: "Practise and update notes", detail: "Use timed tests and keep current-affairs notes focused on both national and state developments." },
    ],
  },
};

function getDefaultExamPattern(exam: Exam, stages: ExamGuide["stages"]): NonNullable<ExamGuide["examPattern"]> {
  return {
    rows: stages.map((stage) => ({
      paper: stage.name,
      sections: exam.subjects.length ? exam.subjects.join(", ") : stage.detail,
      questions: "See official notification",
      marks: "See official notification",
      duration: "See official notification",
      negativeMarking: "See official notification",
    })),
    note: "Paper structure, subject combinations, question counts, marks, timings, and negative marking vary by exam and recruitment cycle. Confirm the latest official notification for exact details.",
  };
}

export function getExamGuide(exam: Exam): CompleteExamGuide {
  const guide = examGuides[exam.slug];
  if (guide) {
    return {
      ...guide,
      examPattern: guide.examPattern ?? getDefaultExamPattern(exam, guide.stages),
      subjectTopics: Object.fromEntries(
        exam.subjects.map((subject) => [
          subject,
          guide.subjectTopics[subject] ?? ["Review the official syllabus", "Practise core concepts", "Revise with topic-wise questions"],
        ]),
      ),
    };
  }

  return {
    overview: `${exam.name} is listed under ${exam.category}. Use the latest notice from the responsible recruiting authority to confirm the exam structure, eligibility and syllabus before planning your preparation.`,
    conductingBody: "See the latest official notification",
    examLevel: exam.category,
    subjectTopics: Object.fromEntries(
      exam.subjects.map((subject) => [subject, ["Review the published syllabus", "Build core concepts", "Practise and revise by topic"]]),
    ),
    examPattern: getDefaultExamPattern(exam, [
      { name: "Exam stages and papers", detail: "Check the notification for the paper structure and selection rules." },
    ]),
    stages: [
      { name: "Review the notification", detail: "Confirm the official exam stages, paper scheme, dates and eligibility for this recruitment cycle." },
      { name: "Prepare the listed subjects", detail: "Use the published syllabus as your source of truth and divide it into manageable weekly goals." },
      { name: "Complete required assessments", detail: "Check whether any further test, skill assessment, interview or verification applies to this exam." },
    ],
    preparationSteps: [
      { title: "Start with the official syllabus", detail: "List every topic and mark your current confidence before setting a study schedule." },
      { title: "Practise consistently", detail: "Use focused topic quizzes and timed mixed tests to build familiarity and speed." },
      { title: "Review and revise", detail: "Analyse mistakes after each practice session and revisit weak topics at regular intervals." },
    ],
  };
}

export const series: TestSeries[] = [
  { slug: "upsc-prelims-free", title: "UPSC Prelims Starter Test", exam: "UPSC Civil Services", tests: 1, language: "English & Hindi", price: 0, free: true, description: "A free sample test to explore the RANKBOOK practice experience.", trending: true, rating: 4.7, attempts: 1463 },
  { slug: "upsc-practice-pack", title: "UPSC Practice Pack", exam: "UPSC Civil Services", tests: 1, language: "English", price: 499, free: false, description: "A focused practice pack with a server-evaluated test and result review.", trending: true, rating: 4.6, attempts: 11834 },
  { slug: "ssc-cgl-foundation", title: "SSC CGL (Tier I + Tier II) 2026 Mock Test Series", exam: "SSC CGL", tests: 12, language: "English & Hindi", price: 499, free: false, description: "Structured practice across the core SSC CGL subjects.", trending: true, rating: 4.8, attempts: 62183 },
  { slug: "bpsc-practice-pack", title: "Bihar PSC CET Group C 2026 Mock Test Series", exam: "BPSC", tests: 10, language: "English & Hindi", price: 399, free: false, description: "Focused practice for BPSC with general studies and Bihar topics.", trending: true, rating: 4.2, attempts: 62983 },
  { slug: "banking-speed-builder", title: "SBI PO Pre + Mains Speed Builder", exam: "SBI PO", tests: 8, language: "English", price: 349, free: false, description: "Build speed and accuracy with timed banking practice.", trending: true, rating: 4.5, attempts: 23106 },
  { slug: "railway-ntpc-mock-series", title: "RRB NTPC 2026 Mock Test Series", exam: "Railway NTPC", tests: 10, language: "English & Hindi", price: 399, free: false, description: "Full-length Railway NTPC practice for mathematics, reasoning and general awareness.", trending: true, rating: 4.6, attempts: 48215 },
  { slug: "rrb-group-d-mock-series", title: "RRB Group D 2026 Practice Series", exam: "Railways", tests: 8, language: "English & Hindi", price: 299, free: false, description: "Topic-wise and full mock tests for the RRB Group D examination.", trending: true, rating: 4.5, attempts: 39740 },
];

export const sampleQuestions = [
  {
    id: "q1",
    prompt: "Which part of the Indian Constitution deals with Fundamental Rights?",
    options: ["Part II", "Part III", "Part IV", "Part V"],
    answer: 1,
    explanation: "Fundamental Rights are contained in Part III of the Constitution of India.",
    subject: "Polity",
  },
  {
    id: "q2",
    prompt: "The idea of a written Constitution is most closely associated with which feature?",
    options: ["A codified set of governing rules", "An unwritten convention only", "A temporary executive order", "A local administrative circular"],
    answer: 0,
    explanation: "A written Constitution sets out governing principles and institutional rules in a formal document.",
    subject: "Polity",
  },
  {
    id: "q3",
    prompt: "Which body is responsible for conducting elections to the Lok Sabha?",
    options: ["Union Public Service Commission", "Election Commission of India", "Finance Commission", "NITI Aayog"],
    answer: 1,
    explanation: "The Election Commission of India conducts elections to Parliament and state legislatures.",
    subject: "Governance",
  },
];

export const currentAffairs = [
  { slug: "weekly-review", title: "Weekly Current Affairs Review", date: "November 24, 2026", category: "Weekly Review", summary: "A concise revision checklist for important national and international developments." },
  { slug: "economy-brief", title: "Understanding key economic indicators", date: "November 21, 2026", category: "Economy", summary: "A learner-friendly overview of commonly discussed economic indicators." },
  { slug: "science-notes", title: "Science and technology: concepts to revise", date: "November 18, 2026", category: "Science", summary: "A short topic guide to help structure your science and technology revision." },
];
