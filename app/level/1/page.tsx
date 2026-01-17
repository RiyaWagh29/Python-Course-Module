"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Level1Page() {
  const router = useRouter();

  const [code, setCode] = useState(
`if x > 0:
print("Hi")
if y > 0:
print("Bye")`
  );

  const [parts, setParts] = useState({
    head: false,
    body: false,
    arms: false,
    legs: false,
  });

  const [hasError, setHasError] = useState(true);
  const [hint, setHint] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const hasSavedProgress = useRef(false);
  const attemptsRef = useRef(1);

  const saveProgress = async () => {
    if (hasSavedProgress.current) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("progress").upsert({
      user_id: user.id,
      level_id: 1,
      status: "completed",
      attempts: attemptsRef.current,
      completed_at: new Date().toISOString(),
    });

    hasSavedProgress.current = true;
    setCelebrate(true);
    setTimeout(() => setShowModal(true), 1200);
  };

  useEffect(() => {
    const lines = code.split("\n");
    const newParts = { head: false, body: false, arms: false, legs: false };
    let error = false;
    let localHint = "";

    if (lines[1]?.startsWith("    ")) newParts.head = true;
    else {
      error = true;
      localHint = 'Add 4 spaces before print("Hi")';
    }

    if (lines[2]?.startsWith("    ")) newParts.body = true;
    else if (!localHint) {
      error = true;
      localHint = "Add 4 spaces before if y > 0";
    }

    if (lines[3]?.startsWith("        ")) newParts.arms = true;
    else if (!localHint) {
      error = true;
      localHint = 'Add 8 spaces before print("Bye")';
    }

    if (newParts.head && newParts.body && newParts.arms) {
      newParts.legs = true;
      saveProgress();
    }

    setParts(newParts);
    setHasError(error || !newParts.legs);
    setHint(newParts.legs ? "Perfect! The robot is happy now!" : localHint);
  }, [code]);

  const retryLevel = () => {
    attemptsRef.current += 1;
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 to-green-100 p-8">
      {/* HEADER */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-blue-600">PyLand</h1>
        <div className="inline-block mt-2 px-4 py-1 bg-white rounded-full shadow text-purple-600 font-semibold">
          Level 1
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* LEFT */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-purple-600">Fix the Code</h2>
          <p className="text-gray-600 mb-4">Add spaces to help the robot</p>

          <textarea
            className="w-full h-40 p-4 rounded-xl bg-gray-100 font-mono text-purple-700 border"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          {hint && (
            <div className="mt-4 bg-green-100 border-2 border-green-400 text-green-700 rounded-xl p-4 font-semibold">
              {hint}
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-purple-600">
            Robot Assembly Zone
          </h2>

          <div className="relative h-96 flex flex-col items-center mt-6">
            {/* HEAD */}
            {parts.head && (
              <motion.div
                className="relative w-28 h-28 bg-blue-500 rounded-3xl flex items-center justify-center shadow-md"
                animate={{
                  rotate: hasError ? [0, -10, 10, -10, 10, 0] : 0,
                }}
              >
                {/* antenna */}
                <div className="absolute -top-6 w-2 h-6 bg-blue-600 rounded" />
                <div className="absolute -top-8 w-3 h-3 bg-yellow-400 rounded-full" />

                {/* eyes */}
                <div className="flex gap-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-black rounded-full" />
                    </div>
                  ))}
                </div>

                {/* mouth */}
                <div
                  className={`absolute bottom-6 w-10 h-3 border-b-4 border-black rounded-full ${
                    hasError ? "rotate-180" : ""
                  }`}
                />
              </motion.div>
            )}

            {/* BODY */}
            {parts.body && (
              <div className="relative mt-4 w-44 h-40 bg-gray-300 rounded-3xl shadow-md">
                {/* bolts */}
                {["tl", "tr", "bl", "br"].map((p) => (
                  <div
                    key={p}
                    className={`absolute w-2 h-2 bg-gray-600 rounded-full ${
                      p === "tl" && "top-3 left-3"
                    } ${p === "tr" && "top-3 right-3"} ${
                      p === "bl" && "bottom-3 left-3"
                    } ${p === "br" && "bottom-3 right-3"}`}
                  />
                ))}

                {/* chest */}
                <div className="absolute top-8 left-1/2 -translate-x-1/2 w-24 h-14 bg-gray-700 rounded-xl p-2 flex flex-col gap-1">
                  <div className="h-1.5 bg-green-400 rounded" />
                  <div className="h-1.5 bg-blue-400 rounded" />
                  <div className="h-1.5 bg-pink-400 rounded" />
                </div>

                {/* ARMS */}
                {parts.arms && (
                  <>
                    <motion.div
                      className="absolute -left-10 top-10 w-8 h-24 bg-gray-300 rounded-2xl flex flex-col items-center gap-2"
                      animate={{
                        rotate: celebrate ? -70 : 0,
                        y: celebrate ? -30 : 0,
                      }}
                    >
                      <div className="w-4 h-4 bg-gray-600 rounded-full" />
                      <div className="w-4 h-4 bg-gray-500 rounded-full" />
                    </motion.div>

                    <motion.div
                      className="absolute -right-10 top-10 w-8 h-24 bg-gray-300 rounded-2xl flex flex-col items-center gap-2"
                      animate={{
                        rotate: celebrate ? 70 : 0,
                        y: celebrate ? -30 : 0,
                      }}
                    >
                      <div className="w-4 h-4 bg-gray-600 rounded-full" />
                      <div className="w-4 h-4 bg-gray-500 rounded-full" />
                    </motion.div>
                  </>
                )}
              </div>
            )}

            {/* LEGS */}
            {parts.legs && (
              <div className="flex gap-8 mt-4">
                {[1, 2].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-10 h-20 bg-gray-300 rounded-2xl" />
                    <div className="w-12 h-6 bg-gray-600 rounded-xl" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 w-96 text-center shadow-xl">
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              Level Completed!
            </h2>
            <p className="text-gray-600 mb-6">
              You’ve passed this level successfully.
            </p>

            <div className="flex gap-4">
              <button
                onClick={retryLevel}
                className="flex-1 bg-gray-300 text-gray-900 font-semibold rounded-xl py-2"
              >
                Retry
              </button>

              <button
                onClick={() => router.push("/level/2")}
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
