import ExamListView from "@/components/exam/ExamListView";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function ExamsPage() {
  return (
    <>
      <Navbar />
      <ExamListView kind="mcq" />
      <Footer />
    </>
  );
}
