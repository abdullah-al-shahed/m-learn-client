export type Role = "student" | "admin";

export type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
};