import "./globals.css";

export const metadata = {
  title: "Agri-Soil Smart Manager",
  description: "Smart soil monitoring and agricultural decision support system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}