"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signUp, signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function isStrongPassword(password: string) {
  return (
    password.length >= 6 &&
    /[A-Z]/.test(password) &&
    /\d/.test(password)
  );
}

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      toast.error("নাম, ইমেইল এবং পাসওয়ার্ড দিন");
      return;
    }

    if (!isStrongPassword(password)) {
      toast.error(
        "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে এবং এতে ১টি বড় হাতের অক্ষর (A-Z) ও ১টি সংখ্যা (0-9) থাকতে হবে"
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: "/dashboard",
      });

      if (error) {
        toast.error(error.message || "রেজিস্ট্রেশন ব্যর্থ হয়েছে");
        return;
      }

      toast.success("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("রেজিস্ট্রেশন করার সময় সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });

      if (error) {
        toast.error(error.message || "Google সাইন আপ চালু করা যায়নি");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Google সাইন আপে সমস্যা হয়েছে");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-linear-to-br from-sky-50 via-teal-50/50 to-emerald-50/60 px-4 py-12">
      <Card className="w-full max-w-md border-sky-100 bg-white shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-slate-900">
            Create MediDrop Account
          </CardTitle>
          <p className="text-xs text-slate-500">
            নতুন অ্যাকাউন্ট খুললে ডিফল্ট রোল Customer হিসেবে সেট হবে।
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <Input
                type="text"
                required
                placeholder="আপনার নাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Email
              </label>
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Password
              </label>
              <Input
                type="password"
                required
                placeholder="যেমন: MediDrop1"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                কমপক্ষে ৬ অক্ষর, অন্তত ১টি বড় হাতের অক্ষর (A-Z) ও ১টি সংখ্যা (0-9) আবশ্যক।
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {loading ? "Creating account..." : "Sign Up"}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-400">or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={googleLoading}
            onClick={() => void handleGoogleSignUp()}
            className="w-full border-sky-200 text-slate-800 hover:bg-sky-50"
          >
            {googleLoading ? "Connecting Google..." : "Continue with Google"}
          </Button>

          <p className="pt-2 text-center text-xs text-slate-600">
            আগে থেকেই অ্যাকাউন্ট আছে?{" "}
            <Link
              href="/login"
              className="font-semibold text-sky-700 hover:underline"
            >
              Sign In করুন
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}