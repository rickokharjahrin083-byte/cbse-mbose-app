import "./globals.css";
export const metadata = {
  title: "CBSE & MBOSE Exam Prep",
  description: "Board Exam Question Bank & Study Assistant",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
