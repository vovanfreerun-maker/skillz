export const metadata = { title: "SKILLZ", description: "Web napojený na Supabase" };
export default function RootLayout({ children }) {
  return (
    <html lang="cs">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#0b0b0f", color: "#f2f2f2" }}>
        {children}
      </body>
    </html>
  );
}
