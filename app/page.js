import { supabase } from "../lib";
export const dynamic = "force-dynamic";

export default async function Home() {
  const { error } = await supabase.from("courses").select("id", { head: true, count: "exact" });
  const ok = !error;
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "96px 24px" }}>
      <h1 style={{ fontSize: 48, margin: 0 }}>Web běží 🚀</h1>
      <p style={{ opacity: 0.75, fontSize: 18 }}>Next.js na Vercelu, napojený na Supabase.</p>
      <p style={{ marginTop: 32, padding: 16, borderRadius: 12, background: ok ? "#123d23" : "#3d1212" }}>
        Supabase: {ok ? "připojeno ✅" : "chyba – " + error.message}
      </p>
    </main>
  );
}
