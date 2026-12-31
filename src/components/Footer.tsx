import { REG_NO, STUDENT_NAME } from "@/lib/student";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-ink/15 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-5 text-sm text-ink/70">
        <p data-testid="footer-identity">{STUDENT_NAME} - {REG_NO}</p>
        <p>CSC337 Advanced Web Technologies, Lab Final Term</p>
      </div>
    </footer>
  );
}
