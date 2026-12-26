export type Role = "student" | "admin";

export type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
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
  course: { _id: string; title: string };
  startAt: string;
  endAt: string;
  durationMin: number;
  totalMarks: number;
  passMarks: number;
  attemptLimit: number;
  isPublished: boolean;
};