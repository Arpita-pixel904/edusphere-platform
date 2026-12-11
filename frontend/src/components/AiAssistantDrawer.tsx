"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  X,
  Send,
  ThumbsUp,
  ThumbsDown,
  BookMarked,
  AlertTriangle
} from "lucide-react";
import { AiMessage, Course, Lesson } from "@/types/lms";
import { buildContextualAiReply } from "@/lib/aiAssistant";
import { askAiBackend, sendAiFeedbackToApi } from "@/lib/apiClient";

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeCourse: Course;
  activeLesson: Lesson;
  externalPrompt: string | null;
  onClearExternalPrompt: () => void;
}

export default function AiAssistantDrawer({
  isOpen,
  onClose,
  activeCourse,
  activeLesson,
  externalPrompt,
  onClearExternalPrompt
}: AiAssistantDrawerProps) {
  const [input, setInput] = useState("");
  const [simulateOutage, setSimulateOutage] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: "welcome-msg",
      role: "assistant",
      text: `Hi! I'm your EduSphere Contextual Copilot. Ask me anything about "${activeLesson.title}" and I'll cite verified course notes.`,
      citations: [
        {
          lessonTitle: activeLesson.title,
          snippet: activeLesson.content
        }
      ],
      feedback: null
    }
  ]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed
    };

    setInput("");
    setIsStreaming(true);

    const apiResult = await askAiBackend({
      prompt: trimmed,
      courseId: activeCourse.id,
      lessonId: activeLesson.id,
      simulateOutage
    });

    const fallbackReply = buildContextualAiReply(
      trimmed,
      activeCourse,
      activeLesson,
      simulateOutage
    );

    const finalReply = apiResult
      ? {
          id: apiResult.id,
          fullText: apiResult.answer,
          citations: apiResult.citations,
          fallbackUsed: apiResult.fallbackUsed
        }
      : {
          id: `a-${Date.now() + 1}`,
          fullText: fallbackReply.fullText,
          citations: fallbackReply.citations,
          fallbackUsed: fallbackReply.fallbackUsed
        };

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: finalReply.id,
        role: "assistant",
        text: "",
        citations: finalReply.citations,
        feedback: null,
        fallbackUsed: finalReply.fallbackUsed
      }
    ]);

    let index = 0;
    const interval = setInterval(() => {
      index += 6;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === finalReply.id ? { ...m, text: finalReply.fullText.slice(0, index) } : m
        )
      );
      if (index >= finalReply.fullText.length) {
        clearInterval(interval);
        setIsStreaming(false);
      }
    }, 15);
  };

  useEffect(() => {
    if (isOpen && externalPrompt) {
      sendPrompt(externalPrompt);
      onClearExternalPrompt();
    }
  }, [isOpen, externalPrompt]);

  const handleFeedback = async (msgId: string, vote: "up" | "down") => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, feedback: vote } : m))
    );
    await sendAiFeedbackToApi(msgId, vote);
  };

  if (!isOpen) return null;

  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-full sm:w-[420px] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="font-bold text-sm">Contextual AI Study Copilot</h3>
            <p className="text-[11px] text-slate-300 truncate max-w-[240px]">
              Context: {activeLesson.title}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close AI Assistant"
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs">
        <span className="text-slate-600 font-medium">Test Safe Fallback Mode</span>
        <input
          type="checkbox"
          checked={simulateOutage}
          onChange={(e) => setSimulateOutage(e.target.checked)}
          className="rounded text-indigo-600"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[90%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-800 border border-slate-200"
              }`}
            >
              {msg.fallbackUsed && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Grounded Offline Fallback
                </div>
              )}
              <p>{msg.text || "..."}</p>

              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-200/80 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <BookMarked className="w-3 h-3 text-indigo-600" />
                    Verified Lesson References
                  </p>
                  {msg.citations.map((cit, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600"
                    >
                      <p className="font-semibold text-slate-800">{cit.lessonTitle}</p>
                      <p className="line-clamp-2 mt-0.5">{cit.snippet}</p>
                    </div>
                  ))}
                </div>
              )}

              {msg.role === "assistant" && (
                <div className="mt-2.5 flex items-center justify-end gap-2 text-xs text-slate-500">
                  <span>Helpful?</span>
                  <button
                    onClick={() => handleFeedback(msg.id, "up")}
                    className={`p-1 rounded hover:bg-slate-200 ${
                      msg.feedback === "up" ? "text-emerald-600 bg-emerald-50" : ""
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleFeedback(msg.id, "down")}
                    className={`p-1 rounded hover:bg-slate-200 ${
                      msg.feedback === "down" ? "text-rose-600 bg-rose-50" : ""
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about idempotency, outbox, or RAG..."
          className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={isStreaming}
          className="p-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </aside>
  );
}