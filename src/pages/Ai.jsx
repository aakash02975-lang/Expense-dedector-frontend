import React, { useState, useRef, useEffect } from "react";
// import "./AI.css";
import '../components/Responsive.css'

function AI() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "👋 Hi! I'm your AI Expense Assistant. Paste your expense data, upload a receipt image, or describe your spending — I'll detect all items and give you a full balance breakdown.",
    },
  ]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [budget, setBudget] = useState("");
  const bottomRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleImage = (file) => {
    if (!file) return;
    setImage(file);
    const reader = new FileReader();
    reader.onload = (e) => setImageBase64(e.target.result.split(",")[1]);
    reader.readAsDataURL(file);
  };

  const buildSystemPrompt = () => `
You are an expert expense analysis assistant for the ExpenseRecord app.
When the user provides expense data (text or image), extract ALL expense items and return a structured analysis.

Always respond in this exact JSON format wrapped in <EXPENSE_DATA> tags, followed by a friendly message:

<EXPENSE_DATA>
{
  "items": [
    { "name": "Item name", "amount": 500, "category": "Food & Dining", "date": "optional" }
  ],
  "categories": [
    { "name": "Food & Dining", "total": 500, "color": "#ff6ab0" }
  ],
  "total": 500,
  "budget": ${budget || null},
  "remaining": ${budget ? `${budget} - total` : null},
  "summary": "One line summary of spending"
}
</EXPENSE_DATA>

Then write a short, friendly analysis message.

Category colors:
- Food & Dining: #ff6ab0
- Transport: #6ab0ff
- Utilities: #ffcd6a
- Entertainment: #c86aff
- Shopping: #6affd4
- Health: #ff9a6a
- Education: #6affb0
- Travel: #10b981
- Other: #a0a0c0

If the user is just chatting (not providing expense data), respond normally without the JSON block.
All amounts as numbers only. Currency is INR (₹).
`;

  const sendMessage = async () => {
    if (!input.trim() && !imageBase64) return;

    const userMsg = {
      role: "user",
      content: input,
      image: imageBase64 ? `data:image/jpeg;base64,${imageBase64}` : null,
      imageName: image?.name,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setImage(null);
    setImageBase64(null);
    if (fileRef.current) fileRef.current.value = "";
    setLoading(true);

    const apiHistory = newMessages.slice(1).map((m) => {
      if (m.role === "user" && m.image) {
        return {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: "image/jpeg",
                data: m.image.split(",")[1],
              },
            },
            { type: "text", text: m.content || "Analyse this receipt." },
          ],
        };
      }
      return { role: m.role, content: m.content };
    });

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: buildSystemPrompt(),
          messages: apiHistory,
        }),
      });

      const data = await res.json();
      const raw = data.content?.map((c) => c.text || "").join("") || "";

      const match = raw.match(/<EXPENSE_DATA>([\s\S]*?)<\/EXPENSE_DATA>/);
      let expenseData = null;
      let textPart = raw.replace(/<EXPENSE_DATA>[\s\S]*?<\/EXPENSE_DATA>/, "").trim();

      if (match) {
        try {
          expenseData = JSON.parse(match[1].trim());
          if (budget) {
            expenseData.budget = parseFloat(budget);
            expenseData.remaining = expenseData.budget - expenseData.total;
          }
        } catch (e) {
          console.error("JSON parse error", e);
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: textPart || "Here's your expense breakdown!",
          expenseData,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "❌ Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const CATEGORY_COLORS = {
    "Food & Dining": "#ff6ab0",
    Transport: "#6ab0ff",
    Utilities: "#ffcd6a",
    Entertainment: "#c86aff",
    Shopping: "#6affd4",
    Health: "#ff9a6a",
    Education: "#6affb0",
    Travel: "#10b981",
    Other: "#a0a0c0",
  };

  return (
    <div className="ai-page">
      {/* HEADER */}
      <div className="ai-header">
        <div>
          <h2>AI Expense Assistant</h2>
          <p>Paste expenses, upload receipts, get instant balance analysis</p>
        </div>
        <div className="ai-budget-wrap">
          <label>Monthly Budget ₹</label>
          <input
            type="number"
            placeholder="e.g. 10000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="ai-budget-input"
          />
        </div>
      </div>

      {/* CHAT WINDOW */}
      <div className="ai-chat">
        {messages.map((msg, i) => (
          <div key={i} className={`ai-msg ${msg.role}`}>
            {msg.role === "assistant" && <div className="ai-avatar">🤖</div>}

            <div className="ai-bubble">
              {msg.image && (
                <div className="ai-img-preview">
                  <img src={msg.image} alt={msg.imageName} />
                  <span>{msg.imageName}</span>
                </div>
              )}

              {msg.content && <p>{msg.content}</p>}

              {msg.expenseData && (
                <div className="ai-result">
                  <div className="ai-stats">
                    <div className="ai-stat total">
                      <span>Total Spent</span>
                      <h3>₹{(msg.expenseData.total || 0).toLocaleString("en-IN")}</h3>
                    </div>
                    {msg.expenseData.budget && (
                      <div className={`ai-stat remaining ${msg.expenseData.remaining < 0 ? "over" : ""}`}>
                        <span>Remaining</span>
                        <h3>
                          {msg.expenseData.remaining < 0 ? "-" : ""}₹
                          {Math.abs(msg.expenseData.remaining || 0).toLocaleString("en-IN")}
                          {msg.expenseData.remaining < 0 && " over"}
                        </h3>
                      </div>
                    )}
                    <div className="ai-stat count">
                      <span>Items</span>
                      <h3>{(msg.expenseData.items || []).length}</h3>
                    </div>
                  </div>

                  <div className="ai-result-grid">
                    <div className="ai-panel">
                      <div className="ai-panel-title">🏷️ Category Breakdown</div>
                      {(msg.expenseData.categories || [])
                        .sort((a, b) => b.total - a.total)
                        .map((cat, ci) => {
                          const pct =
                            msg.expenseData.total > 0
                              ? Math.round((cat.total / msg.expenseData.total) * 100)
                              : 0;
                          const color = cat.color || CATEGORY_COLORS[cat.name] || "#a0a0c0";
                          return (
                            <div className="ai-cat-item" key={ci}>
                              <div className="ai-cat-row">
                                <span className="ai-cat-dot" style={{ background: color }} />
                                <span className="ai-cat-name">{cat.name}</span>
                                <span className="ai-cat-amt">
                                  ₹{cat.total.toLocaleString("en-IN")} · {pct}%
                                </span>
                              </div>
                              <div className="ai-bar-bg">
                                <div
                                  className="ai-bar-fill"
                                  style={{ width: `${pct}%`, background: color }}
                                />
                              </div>
                            </div>
                          );
                        })}
                    </div>

                    <div className="ai-panel">
                      <div className="ai-panel-title">📋 Itemized List</div>
                      <div className="ai-items-scroll">
                        {(msg.expenseData.items || []).map((item, ii) => {
                          const color = CATEGORY_COLORS[item.category] || "#a0a0c0";
                          return (
                            <div className="ai-item-row" key={ii}>
                              <div className="ai-item-left">
                                <span className="ai-item-dot" style={{ background: color }} />
                                <div>
                                  <p className="ai-item-name">{item.name}</p>
                                  <p className="ai-item-cat">{item.category}</p>
                                </div>
                              </div>
                              <span className="ai-item-amt">
                                ₹{(item.amount || 0).toLocaleString("en-IN")}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {msg.role === "user" && (
              <div className="ai-avatar user">
                {localStorage.getItem("username")?.[0]?.toUpperCase() || "U"}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="ai-msg assistant">
            <div className="ai-avatar">🤖</div>
            <div className="ai-bubble ai-typing">
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* INPUT AREA */}
      <div className="ai-input-area">
        {image && (
          <div className="ai-file-chip">
            <span>📎 {image.name}</span>
            <button
              onClick={() => {
                setImage(null);
                setImageBase64(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
            >
              ✕
            </button>
          </div>
        )}

        <div className="ai-input-row">
          <label className="ai-attach-btn" title="Upload receipt">
            📎
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => handleImage(e.target.files[0])}
            />
          </label>

          <textarea
            className="ai-textarea"
            placeholder="Paste expenses, describe spending, or ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />

          <button
            className="ai-send-btn"
            onClick={sendMessage}
            disabled={loading || (!input.trim() && !imageBase64)}
          >
            ➤
          </button>
        </div>
        <p className="ai-hint">Enter to send · Shift+Enter for new line · 📎 attach receipt image</p>
      </div>
    </div>
  );
}

export default AI;