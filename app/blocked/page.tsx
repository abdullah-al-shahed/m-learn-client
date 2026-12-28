"use client";

import Link from "next/link";
import { ArrowLeft, Lock, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSiteSettings } from "@/lib/useSiteSettings";

export default function BlockedPage() {
  const settings = useSiteSettings();
  const teacherName = settings.teacher.name || "your teacher";
  const whatsapp = settings.contact.whatsapp;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-5 py-14">
        <div className="card animate-fade-up w-full max-w-lg p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-danger">
            <Lock size={30} />
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold text-ink sm:text-3xl">
            Your account is blocked
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            You can&apos;t access your classes or exams right now. Please contact{" "}
            {teacherName} to find out why and to get your account restored.
          </p>

          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline mt-6 w-full sm:w-auto"
            >
              <MessageCircle size={18} /> Message {teacherName}
            </a>
          )}

          <div className="mt-6">
            <Link href="/" className="btn btn-primary w-full sm:w-auto">
              <ArrowLeft size={18} /> Back to home
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
