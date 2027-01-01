import ExamListView from "@/components/exam/ExamListView";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function WrittenExamsPage() {
  return (
    <>
      <Navbar />
      <ExamListView kind="written" />
      <Footer />
    </>
  );
}
