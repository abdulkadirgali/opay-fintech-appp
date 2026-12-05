"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: identifier, password }),
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D0C]">
      <div className="w-full max-w-[480px] p-4">
        <div className="flex items-center justify-center mb-10">
          <div className="h-12 w-12 rounded-full bg-[#00D180] flex items-center justify-center">
            <span className="text-xl font-bold text-white">O</span>
          </div>
          <span className="ml-2 text-2xl font-bold tracking-tight text-white">Pay</span>
        </div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Log in</h1>
        </div>
        <div className="bg-[#171A19] rounded-[20px] border border-white/5 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full px-4 py-4 rounded-xl border border-[#333A38] bg-[#0B0D0C] text-white focus:border-[#00D180]"
              placeholder="Phone/Email"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-4 rounded-xl border border-[#333A38] bg-[#0B0D0C] text-white focus:border-[#00D180]"
              placeholder="Password"
            />
            <button
              type="submit"
              disabled={loading || !identifier || !password}
              className="w-full flex items-center justify-center px-6 py-4 rounded-full font-semibold text-white transition-all disabled:opacity-50 disabled:bg-[#333A38] bg-[#00D180] hover:bg-[#00B875]"
            >
              {loading ? "Loading..." : "Log in"}
            </button>
          </form>
        </div>
        <div className="mt-auto text-center">
          <p className="text-sm text-[#8E9693]">New user?</p>
          <a href="/auth/signup" className="text-[#00D180] font-semibold">Sign up</a>
        </div>
      </div>
    </div>
  );
}
