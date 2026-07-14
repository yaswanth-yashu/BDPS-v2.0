'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import Script from 'next/script';

const INSTITUTE_INFO = {
  name: "BDPS Computer Education",
  shortName: "BDPS",
  tagline: "Empowering Kakinada with professional computer applications and programming literacy since 2006.",
  establishedYear: 2006,
  yearsOfOperation: 20,
  email: "bdpsdocs@gmail.com",
  phone: "+91 83099 74799",
  whatsapp: "918309974799",
};

export default function TidioChat() {
  const [isVisible, setIsVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: `Hello! Welcome to ${INSTITUTE_INFO.shortName}. How can I assist you with your career goals today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef(null);

  // Trigger loading state after 5 seconds OR 50% scroll
  useEffect(() => {
    let triggered = false;

    const showWidget = () => {
      if (triggered) return;
      triggered = true;
      setIsVisible(true);
    };

    // Timeout trigger: 5 seconds
    const timer = setTimeout(showWidget, 5000);

    // Scroll trigger: 50% depth
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const scrollPercent = (window.scrollY / scrollHeight) * 100;
        if (scrollPercent >= 50) {
          showWidget();
        }
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg = inputValue.trim();
    const newMsg = {
      sender: "user",
      text: userMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputValue("");

    // Simulated Bot Response
    setTimeout(() => {
      let botResponse = "Thank you for reaching out! One of our admissions counselors will contact you shortly. Feel free to explore our Course catalog in the meantime.";
      
      const lower = userMsg.toLowerCase();
      if (lower.includes("placement") || lower.includes("job") || lower.includes("salary")) {
        botResponse = `Yes! We offer high placement support with a track record of connecting students to local and regional recruiters. Would you like to schedule a call with our placement counselor?`;
      } else if (lower.includes("fee") || lower.includes("cost") || lower.includes("price") || lower.includes("emi")) {
        botResponse = `We offer competitive and flexible fee structures, with installment options available. Please share your phone number so our counselor can send you the exact structure for your course of interest.`;
      } else if (lower.includes("admission") || lower.includes("enroll") || lower.includes("apply") || lower.includes("start")) {
        botResponse = `Admissions are currently open for our upcoming cohorts! You can fill out the contact form on our website or reply with your name, email, and phone number here, and we will get back to you.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: botResponse,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  // Optional: Load real Tidio if key is provided in environment variables
  const tidioKey = process.env.NEXT_PUBLIC_TIDIO_KEY;

  if (tidioKey) {
    return (
      <Script
        src={`//code.tidio.co/${tidioKey}.js`}
        strategy="lazyOnload"
        id="tidio-chat-script"
      />
    );
  }

  // Fallback to our custom premium brand-tailored widget
  if (!isVisible) return null;

  return (
    <div
      id="tidio-chat-widget"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        fontFamily: 'var(--font-outfit), sans-serif'
      }}
    >
      {/* Floating Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent)',
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 8px 30px rgba(15, 118, 110, 0.3)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            position: 'relative'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
          aria-label="Open chat support"
        >
          <MessageSquare size={24} />
          {/* Active indicator dot */}
          <span
            style={{
              position: 'absolute',
              top: '0',
              right: '0',
              width: '14px',
              height: '14px',
              backgroundColor: '#10B981',
              borderRadius: '50%',
              border: '2px solid var(--s1)'
            }}
          />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            width: '360px',
            maxWidth: 'calc(100vw - 32px)',
            height: '500px',
            maxHeight: 'calc(100vh - 80px)',
            backgroundColor: 'var(--s1)',
            borderRadius: '16px',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '15px',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}
                >
                  BD
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: '0',
                    right: '0',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#10B981',
                    borderRadius: '50%',
                    border: '2px solid var(--accent)'
                  }}
                />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, letterSpacing: '0.3px' }}>BDPS Support</h4>
                <p style={{ margin: 0, fontSize: '11px', opacity: 0.85, display: 'flex', alignItems: 'center' }}>
                  Counselor Online
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                opacity: 0.85,
                cursor: 'pointer',
                display: 'flex',
                padding: '4px'
              }}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Grid */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              backgroundColor: 'var(--bg)'
            }}
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === "user" ? "flex-end" : "flex-start",
                  width: '100%'
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    borderRadius: msg.sender === "user" ? '14px 14px 0 14px' : '14px 14px 14px 0',
                    padding: '10px 14px',
                    fontSize: '13px',
                    lineHeight: '1.5',
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
                    backgroundColor: msg.sender === "user" ? "var(--purple)" : "var(--s1)",
                    color: msg.sender === "user" ? "#ffffff" : "var(--text)",
                    border: msg.sender === "user" ? "none" : "1px solid var(--border)"
                  }}
                >
                  <p style={{ margin: 0, whitespace: 'pre-wrap' }}>{msg.text}</p>
                </div>
                <span
                  style={{
                    fontSize: '9px',
                    color: 'var(--muted)',
                    marginTop: '4px',
                    padding: '0 4px'
                  }}
                >
                  {msg.time}
                </span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Form */}
          <form
            onSubmit={handleSendMessage}
            style={{
              padding: '12px',
              borderTop: '1px solid var(--border)',
              backgroundColor: 'var(--s1)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about courses, placements, fees..."
              style={{
                flex: 1,
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                padding: '8px 16px',
                fontSize: '13px',
                outline: 'none',
                color: 'var(--text)'
              }}
            />
            <button
              type="submit"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'opacity 0.2s',
                opacity: !inputValue.trim() ? 0.6 : 1
              }}
              aria-label="Send message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
