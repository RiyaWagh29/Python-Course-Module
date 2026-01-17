"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Level2Page() {
  const router = useRouter();
  const hasSaved = useRef(false);

  const [code, setCode] = useState(
`x = 5        # 
print(x)     # `
  );

  const [memory, setMemory] = useState({
    line1: false,
    line2: false,
  });

  const [hint, setHint] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [verified, setVerified] = useState(false);

  // 💾 Save progress
  const saveProgress = async () => {
    if (hasSaved.current) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("progress").upsert({
      user_id: user.id,
      level_id: 2,
      status: "completed",
      attempts: 1,
      completed_at: new Date().toISOString(),
    });

    hasSaved.current = true;
    setTimeout(() => setShowModal(true), 800);
  };

  // ✅ VERIFY COMMENTS (ON BUTTON CLICK)
  const verifyComments = () => {
    const lines = code.split("\n");
    const newMemory = { line1: false, line2: false };
    let localHint = "";

    // LINE 1 COMMENT
    if (
      lines[0].includes("#") &&
      (
        lines[0].toLowerCase().includes("store") ||
        lines[0].toLowerCase().includes("save") ||
        lines[0].toLowerCase().includes("assign")
      )
    ) {
      newMemory.line1 = true;
    } else {
      localHint = "Explain what x = 5 does";
    }

    // LINE 2 COMMENT
    if (
      lines[1].includes("#") &&
      (
        lines[1].toLowerCase().includes("print") ||
        lines[1].toLowerCase().includes("show") ||
        lines[1].toLowerCase().includes("display")
      )
    ) {
      newMemory.line2 = true;
    } else if (!localHint) {
      localHint = "Explain what print(x) does";
    }

    setMemory(newMemory);

    if (newMemory.line1 && newMemory.line2) {
      setVerified(true);
      setHint("Memory restored! The robot understands again.");
      saveProgress();
    } else {
      setHint(localHint);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 to-green-100 p-8">
      {/* HEADER */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-600">PyLand</h1>
        <div className="inline-block mt-2 px-4 py-1 bg-white rounded-full shadow text-purple-600 font-semibold">
          Level 2 – Memory Restore
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* LEFT */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-purple-600">
            Explain the Code
          </h2>
          <p className="text-gray-600 mb-4">
            Write comments to help the robot remember
          </p>

          <textarea
            className="w-full h-40 p-4 rounded-xl bg-gray-100 font-mono text-purple-700 border"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <button
            onClick={verifyComments}
            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-xl font-semibold"
          >
            Verify Comments
          </button>

          {hint && (
            <div className="mt-4 bg-blue-100 border-2 border-blue-400 text-blue-700 rounded-xl p-4 font-semibold">
              {hint}
            </div>
          )}
        </div>

        {/* RIGHT – ROBOT */}
        <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-purple-600">
            Memory Core
          </h2>

          <div className="relative h-96 flex flex-col items-center mt-6">
            {/* HEAD */}
            <div className="w-28 h-28 bg-blue-500 rounded-3xl flex items-center justify-center shadow-md relative">
              {/* Eyes */}
              <div className="flex gap-4">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-black rounded-full" />
                </div>
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-black rounded-full" />
                </div>
              </div>

              {/* Mouth (same as Level 1) */}
              <div
                className={`absolute bottom-6 w-10 h-3 border-b-4 border-black rounded-full ${
                  verified ? "" : "rotate-180"
                }`}
              />
            </div>

            {/* BODY */}
            <div className="mt-4 w-44 h-40 bg-gray-300 rounded-3xl shadow-md flex items-center justify-center">
              {/* MEMORY LIGHTS */}
              <div className="flex gap-3">
                <motion.div
                  className={`w-8 h-2 rounded ${
                    memory.line1 ? "bg-green-400" : "bg-gray-500"
                  }`}
                />
                <motion.div
                  className={`w-8 h-2 rounded ${
                    memory.line2 ? "bg-green-400" : "bg-gray-500"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* COMPLETION MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 w-96 text-center shadow-xl">
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              Memory Restored!
            </h2>
            <p className="text-gray-600 mb-6">
              The robot understands the code now.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => router.refresh()}
                className="flex-1 bg-gray-300 text-gray-900 font-semibold rounded-xl py-2"
              >
                Retry
              </button>

              <button
                onClick={() => router.push("/level/3")}
                className="flex-1 bg-blue-600 text-white rounded-xl py-2 font-semibold"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}