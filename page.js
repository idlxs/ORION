"use client";
import { useState, useEffect, useRef } from "react";

const WELCOME = `Hola, soy ORION.

Genero descriptivos de cargo completos en formato FOR-PTH-03.

Solo necesito dos cosas:
1. El nombre del cargo
2. El propósito — qué hace, para qué existe y qué resultado genera

Escríbelos juntos en un mensaje:

────────────────────────
Director de Nómina

Dirige el proceso de liquidación y pago oportuno de la nómina, garantizando el cumplimiento de las obligaciones laborales y de seguridad social de la institución.
────────────────────────

¿Con qué cargo comenzamos?`;

export default function Home() {
  const [messages, setMessages] = useState([{ role: "assistant", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function autoResize(el) {
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }

  async function send() {
    const txt = input.trim();
    if (!txt || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const newMessages = [...messages, { role: "user", content: txt }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const reply = data.content?.[0]?.text || "Sin respuesta.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages([...newMessages, { role: "assistant", content: "Error al conectar. Intenta de nuevo." }]);
    }
    setLoading(false);
  }

  function onKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  function formatMsg(text) {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("## ")) return <h3 key={i} style={{ fontSize: 14, fontWeight: 600, color: "#3C3489", margin: "16px 0 6px", textTransform: "uppercase", letterSpacing: ".05em" }}>{line.replace("## ", "")}</h3>;
      if (line.startsWith("# ")) return <h2 key={i} style={{ fontSize: 16, fontWeight: 700, color: "#3C3489", margin: "12px 0 6px" }}>{line.replace("# ", "")}</h2>;
      if (line.startsWith("|")) {
        const cells = line.split("|").filter((c) => c.trim() !== "");
        const isHeader = lines[i + 1]?.includes("---");
        const isSep = line.includes("---");
        if (isSep) return null;
        return (
          <tr key={i}>
            {cells.map((c, j) => isHeader
              ? <th key={j} style={{ padding: "6px 10px", background: "#F3F2FD", color: "#3C3489", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: ".05em", border: "1px solid #E2E0F5", textAlign: c.trim() === "X" || c.trim() === "" ? "center" : "left" }}>{c.trim()}</th>
              : <td key={j} style={{ padding: "6px 10px", border: "1px solid #E2E0F5", fontSize: 13, verticalAlign: "top", textAlign: c.trim() === "X" ? "center" : "left", fontWeight: c.trim() === "X" ? 700 : 400, color: c.trim() === "X" ? "#534AB7" : "inherit" }}>{c.trim()}</td>
            )}
          </tr>
        );
      }
      if (line.trim() === "") return <br key={i} />;
      if (line.startsWith("────")) return <div key={i} style={{ borderTop: "1px solid #E2E0F5", margin: "8px 0" }} />;
      return <p key={i} style={{ margin: "3px 0", lineHeight: 1.65, fontSize: 13 }}>{line}</p>;
    });
  }

  function renderMsg(text) {
    const lines = text.split("\n");
    const result = [];
    let tableRows = [];
    let inTable = false;

    lines.forEach((line, i) => {
      const isTableLine = line.trim().startsWith("|");
      if (isTableLine) {
        inTable = true;
        if (!line.includes("---")) {
          const cells = line.split("|").filter((c) => c.trim() !== "");
          const isHeader = lines[i + 1]?.includes("---");
          tableRows.push(
            <tr key={i}>
              {cells.map((c, j) => isHeader
                ? <th key={j} style={{ padding: "6px 10px", background: "#F3F2FD", color: "#3C3489", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: ".05em", border: "1px solid #E2E0F5", textAlign: "left" }}>{c.trim()}</th>
                : <td key={j} style={{ padding: "6px 10px", border: "1px solid #E2E0F5", fontSize: 13, verticalAlign: "top", textAlign: c.trim() === "X" ? "center" : "left", fontWeight: c.trim() === "X" ? 700 : 400, color: c.trim() === "X" ? "#534AB7" : "inherit" }}>{c.trim()}</td>
              )}
            </tr>
          );
        }
      } else {
        if (inTable && tableRows.length > 0) {
          result.push(<div key={`t${i}`} style={{ overflowX: "auto", marginBottom: 12 }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}><tbody>{tableRows}</tbody></table></div>);
          tableRows = [];
          inTable = false;
        }
        if (line.startsWith("## ")) {
          result.push(<h3 key={i} style={{ fontSize: 13, fontWeight: 700, color: "#534AB7", margin: "18px 0 7px", textTransform: "uppercase", letterSpacing: ".08em", borderBottom: "1px solid #E2E0F5", paddingBottom: 5 }}>{line.replace(/^##\s*/, "")}</h3>);
        } else if (line.startsWith("# ")) {
          result.push(<h2 key={i} style={{ fontSize: 16, fontWeight: 700, color: "#3C3489", margin: "14px 0 7px" }}>{line.replace(/^#\s*/, "")}</h2>);
        } else if (line.startsWith("**") && line.endsWith("**")) {
          result.push(<p key={i} style={{ fontWeight: 600, margin: "6px 0", fontSize: 13 }}>{line.replace(/\*\*/g, "")}</p>);
        } else if (line.startsWith("────")) {
          result.push(<div key={i} style={{ borderTop: "1px solid #E2E0F5", margin: "10px 0" }} />);
        } else if (line.trim() === "") {
          result.push(<div key={i} style={{ height: 6 }} />);
        } else {
          result.push(<p key={i} style={{ margin: "3px 0", lineHeight: 1.7, fontSize: 13, whiteSpace: "pre-wrap" }}>{line}</p>);
        }
      }
    });

    if (tableRows.length > 0) {
      result.push(<div key="tfinal" style={{ overflowX: "auto", marginBottom: 12 }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}><tbody>{tableRows}</tbody></table></div>);
    }

    return result;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "'Inter','Segoe UI',system-ui,sans-serif", background: "#F8F7FF", color: "#1a1a2e" }}>
      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E2E0F5", padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#534AB7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", letterSpacing: ".05em" }}>OR</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#3C3489", letterSpacing: ".03em" }}>ORION</div>
          <div style={{ fontSize: 11, color: "#6b6b8a" }}>Descriptivos de Cargo · FOR-PTH-03</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#3B6D11" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#3B6D11" }} />
          Activo
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ maxWidth: 820, width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", gap: 10, flexDirection: m.role === "user" ? "row-reverse" : "row", alignItems: "flex-start" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: m.role === "user" ? "#888" : "#534AB7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#fff", flexShrink: 0, marginTop: 2 }}>
                {m.role === "user" ? "TH" : "OR"}
              </div>
              <div style={{
                padding: "12px 16px",
                borderRadius: m.role === "user" ? "12px 4px 12px 12px" : "4px 12px 12px 12px",
                background: m.role === "user" ? "#534AB7" : "#fff",
                color: m.role === "user" ? "#fff" : "#1a1a2e",
                border: m.role === "user" ? "none" : "1px solid #E2E0F5",
                maxWidth: "85%",
                fontSize: 13,
                lineHeight: 1.65,
              }}>
                {m.role === "user" ? <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{m.content}</p> : renderMsg(m.content)}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#534AB7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#fff", flexShrink: 0 }}>OR</div>
              <div style={{ padding: "12px 16px", borderRadius: "4px 12px 12px 12px", background: "#fff", border: "1px solid #E2E0F5", display: "flex", gap: 5, alignItems: "center" }}>
                {[0, 1, 2].map(j => (
                  <div key={j} style={{ width: 6, height: 6, borderRadius: "50%", background: "#888", animation: "pulse 1.2s infinite", animationDelay: `${j * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div style={{ background: "#fff", borderTop: "1px solid #E2E0F5", padding: "12px 20px" }}>
        <div style={{ maxWidth: 820, margin: "0 auto", display: "flex", gap: 10, alignItems: "flex-end" }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => { setInput(e.target.value); autoResize(e.target); }}
            onKeyDown={onKey}
            placeholder="Escribe el cargo y su propósito..."
            rows={1}
            style={{ flex: 1, fontSize: 14, padding: "10px 14px", border: "1px solid #E2E0F5", borderRadius: 10, resize: "none", minHeight: 42, maxHeight: 120, lineHeight: 1.55, background: "#F8F7FF", color: "#1a1a2e", fontFamily: "inherit", outline: "none" }}
            onFocus={e => e.target.style.borderColor = "#534AB7"}
            onBlur={e => e.target.style.borderColor = "#E2E0F5"}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            style={{ width: 42, height: 42, borderRadius: "50%", background: loading || !input.trim() ? "#ccc" : "#534AB7", border: "none", cursor: loading || !input.trim() ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background .15s" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:.3} 50%{opacity:1} }
        *{box-sizing:border-box;margin:0;padding:0}
        body{margin:0}
        ::-webkit-scrollbar{width:6px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:#E2E0F5;border-radius:3px}
      `}</style>
    </div>
  );
}
