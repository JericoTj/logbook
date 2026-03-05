import "./globals.css";

export const metadata = {
  title: "Assignment LogBook",
  description: "Track and manage your assignments",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
