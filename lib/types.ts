export type Role = "student" | "admin";

export type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  studentId?: string;
  guardianPhone?: string;
  avatar?: string;
};

export type SignUpData = {
  name: string;
  email: string;
  phone: string;
  guardianPhone?: string;
  password: string;
};

export type Course = {
  _id: string;
  title: string;
  subject: string;
  level: string;
  fee: number;
  description: string;
  image: string;
  status: "active" | "closed";
};

export type Lesson = {
  _id: string;
  title: string;
  order: number;
  youtubeId?: string;
  pdfLink?: string;
};
export type Exam = {
  _id: string;
  title: string;
  course: { _id: string; title: string } | null;
  courseName?: string;
  startAt: string;
  endAt: string;
  durationMin: number;
  totalMarks: number;
  passMarks: number;
  attemptLimit: number;
  isPublished: boolean;
};
export type QuestionType = "mcq" | "truefalse" | "short";

export type Question = {
  _id: string;
  exam: string;
  text: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
  marks: number;
};

export type ExamQuestion = {
  _id: string;
  text: string;
  type: "mcq" | "truefalse" | "short";
  options: string[];
  marks: number;
};
export type ResultSummary = {
  attemptId: string;
  exam: { _id: string; title: string; passMarks: number } | null;
  score: number;
  totalMarks: number;
  needsReview: boolean;
  passed: boolean | null; // null while short answers wait for marking
  submittedAt: string;
};
export type ResultQuestion = {
  questionId: string;
  text: string;
  type: "mcq" | "truefalse" | "short";
  options: string[];
  marks: number;
  yourAnswer: string;
  marksObtained: number | null; // null = short answer waiting for the teacher
  correctAnswer?: string; // only present after the exam closes
};

export type ResultDetail = {
  attemptId: string;
  exam: { _id: string; title: string; passMarks: number };
  submittedAt: string;
  score: number;
  totalMarks: number;
  needsReview: boolean;
  passed: boolean | null;
  correctAnswersVisible: boolean;
  questions: ResultQuestion[];
};

export type ExamResultRow = {
  attemptId: string;
  student: {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    studentId?: string;
  } | null;
  score: number;
  totalMarks: number;
  needsReview: boolean;
  passed: boolean | null;
  submittedAt: string;
};

export type ExamResultsResponse = {
  exam: { _id: string; title: string; passMarks: number; totalMarks: number };
  count: number;
  results: ExamResultRow[];
};
export type ReviewDetail = ResultDetail & {
  student: {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    studentId?: string;
  } | null;
};
export type AdminStats = {
  todayVisitors: number;
  activeNow: number;
  totalStudents: number;
  totalCourses: number;
  publishedExams: number;
  needsMarking: number;
};
export type AdminCourse = Course & { 
  status?: "active" | "closed" 
};

export type StudentRow = {
  _id: string;
  studentId: string | null;
  name: string;
  phone: string;
  guardianPhone: string | null;
  email: string | null;
  isBlocked: boolean;
  blockedReason: string | null;
  blockedAt: string | null;
  lastActiveAt: string | null;
  isOnline: boolean;
  createdAt: string;
};

export type StudentsResponse = {
  students: StudentRow[];
  page: number;
  pages: number;
  total: number;
};

export type Review = {
  _id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  type: "guardian" | "student";
  isVisible: boolean;
  order: number;
  createdAt: string;
};

export type Faq = {
  _id: string;
  question: string;
  answer: string;
  isVisible: boolean;
  order: number;
  createdAt: string;
};

export type Notice = {
  _id: string;
  title: string;
  body: string;
  isImportant: boolean;
  isVisible: boolean;
  createdAt: string;
};

export type LinkItem = { label: string; href: string };
export type WhyCard = { title: string; body: string };

export type SiteSettings = {
  siteName: string;
  tagline: string;
  logoUrl: string;
  heroImageUrl: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: LinkItem;
  heroSecondaryCta: LinkItem;
  stats: { value: string; label: string }[];
  why: {
    title: string;
    subtitle: string;
    cards: WhyCard[];
  };
  teacher: {
    name: string;
    title: string;
    bio: string;
    photoUrl: string;
  };
  teacherSection: {
    title: string;
    subtitle: string;
  };
  cta: {
    title: string;
    body: string;
    joinLabel: string;
    whatsappLabel: string;
  };
  footerLinks: LinkItem[];
  sections: {
    coursesTitle: string;
    coursesSubtitle: string;
    guardianTitle: string;
    guardianSubtitle: string;
    storiesTitle: string;
    storiesSubtitle: string;
    faqTitle: string;
    faqSubtitle: string;
  };
  authBrand: {
    headline: string;
    body: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    hours: string;
  };
  social: {
    facebook: string;
    youtube: string;
  };
};

export type ResourceCategory = "book" | "question_paper" | "note" | "other";

export type Resource = {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  subject: string;
  url: string;
  createdAt: string;
};

export type AdminResource = Resource & {
  isPublished: boolean;
  isSample: boolean;
  updatedAt: string;
};

export type StudentSummary = {
  liveExams: number;
  upcomingExams: number;
  completedExams: number;
  courses: number;
  newNotices: number;
  resources: number;
  latestNotice: { id: string; title: string; important: boolean; createdAt: string } | null;
};
