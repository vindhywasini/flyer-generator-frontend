import './globals.css'

export const metadata = {
  title: "Ultra-Light Flyer Generator",
  description: "Gemini-powered flyer text generator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100">{children}</body>
    </html>
  );
}
