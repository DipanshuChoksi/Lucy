"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Mail, Lock, KeyRound, Loader2, ArrowLeft, Eye, EyeOff, RefreshCw } from "lucide-react";
import { apiFetch } from "@/src/lib/api";

const emailSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Invalid email address"),
});

const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code sent to your email"),
});

const passwordSchema = z
  .object({
    newPassword: z.string().min(8, "Password must be at least 8 characters long"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type EmailValues = z.infer<typeof emailSchema>;
type OtpValues = z.infer<typeof otpSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

type Step = "email" | "otp" | "password";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const emailForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const otpForm = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const handleSendOtp = async (values: EmailValues) => {
    setError("");
    try {
      await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email }),
      });
      setEmail(values.email);
      setCooldown(60);
      setStep("otp");
      toast.success("If an account exists, an OTP has been sent to your email.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send OTP";
      setError(msg);
      toast.error(msg);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || isResending) return;
    setError("");
    setIsResending(true);
    try {
      await apiFetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setCooldown(60);
      toast.success("A new OTP has been sent to your email.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to resend OTP";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyOtp = async (values: OtpValues) => {
    setError("");
    try {
      await apiFetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: values.otp }),
      });
      setVerifiedOtp(values.otp);
      setStep("password");
      toast.success("OTP verified");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid or expired OTP";
      setError(msg);
      toast.error(msg);
    }
  };

  const handleResetPassword = async (values: PasswordValues) => {
    setError("");
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: verifiedOtp,
          newPassword: values.newPassword,
        }),
      });
      toast.success("Password reset successfully. Please sign in.");
      router.push("/login");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reset password";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-canvas text-ink p-4">
      <div className="w-full max-w-100 bg-surface-1 border border-hairline rounded-lg p-8">
        <div className="text-center mb-6">
          <div className="w-8 h-8 rounded-md bg-primary mx-auto mb-3 flex items-center justify-center shadow-[0_0_16px_rgba(94,106,210,0.35)]">
            <div className="w-3 h-3 rounded-xs bg-canvas transform rotate-45" />
          </div>
          <h1 className="text-headline text-ink">
            {step === "email" && "Forgot password"}
            {step === "otp" && "Enter verification code"}
            {step === "password" && "Set new password"}
          </h1>
          <p className="text-body-sm text-ink-subtle mt-1">
            {step === "email" && "We'll send a 6-digit OTP to your email"}
            {step === "otp" && `Enter the 6-digit code sent to ${email}`}
            {step === "password" && "Choose a strong password for your account"}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-surface-2 border border-red-500/30 text-red-400 rounded-md text-caption text-center">
            {error}
          </div>
        )}

        {step === "email" && (
          <form onSubmit={emailForm.handleSubmit(handleSendOtp)} className="space-y-4" noValidate>
            <div>
              <label className="block text-button text-ink-muted mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-tertiary" />
                <input
                  type="email"
                  {...emailForm.register("email")}
                  className="w-full bg-surface-2 border border-hairline text-ink rounded-md py-2 pl-9 pr-3.5 text-body-sm focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors outline-none"
                  placeholder="you@example.com"
                />
              </div>
              {emailForm.formState.errors.email && (
                <p className="text-caption text-red-400 mt-1">
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={emailForm.formState.isSubmitting}
              className="w-full bg-primary hover:bg-primary-hover text-white text-button py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {emailForm.formState.isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Send OTP"
              )}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="space-y-4" noValidate>
            <div>
              <label className="block text-button text-ink-muted mb-1.5">6-Digit OTP</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-tertiary" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  {...otpForm.register("otp")}
                  className="w-full bg-surface-2 border border-hairline text-ink rounded-md py-2 pl-9 pr-3.5 text-body-sm tracking-widest focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors outline-none"
                  placeholder="123456"
                />
              </div>
              {otpForm.formState.errors.otp && (
                <p className="text-caption text-red-400 mt-1">
                  {otpForm.formState.errors.otp.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={otpForm.formState.isSubmitting}
              className="w-full bg-primary hover:bg-primary-hover text-white text-button py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {otpForm.formState.isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Verify OTP"
              )}
            </button>

            <div className="flex items-center justify-between text-caption pt-1">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("email");
                }}
                className="text-ink-subtle hover:text-ink cursor-pointer"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={cooldown > 0 || isResending}
                className="text-primary hover:underline disabled:text-ink-tertiary disabled:no-underline flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`} />
                {cooldown > 0 ? `Resend OTP (${cooldown}s)` : "Resend OTP"}
              </button>
            </div>
          </form>
        )}

        {step === "password" && (
          <form
            onSubmit={passwordForm.handleSubmit(handleResetPassword)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label className="block text-button text-ink-muted mb-1.5">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-tertiary" />
                <input
                  type={showPassword ? "text" : "password"}
                  {...passwordForm.register("newPassword")}
                  className="w-full bg-surface-2 border border-hairline text-ink rounded-md py-2 pl-9 pr-10 text-body-sm focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink-muted cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordForm.formState.errors.newPassword && (
                <p className="text-caption text-red-400 mt-1">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-button text-ink-muted mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-tertiary" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  {...passwordForm.register("confirmPassword")}
                  className="w-full bg-surface-2 border border-hairline text-ink rounded-md py-2 pl-9 pr-10 text-body-sm focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink-muted cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-caption text-red-400 mt-1">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={passwordForm.formState.isSubmitting}
              className="w-full bg-primary hover:bg-primary-hover text-white text-button py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {passwordForm.formState.isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-caption text-ink-subtle hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
