"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCwIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

function normalizePhone(value: string) {
  return value.replace(/[^\d+]/g, "");
}

function isValidPhone(value: string) {
  const cleaned = value.replace(/[^\d]/g, "");
  return cleaned.length >= 8 && cleaned.length <= 15;
}

export function LoginForm() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [otpError, setOtpError] = useState("");

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [countdown]);

  const canSendCode = useMemo(() => {
    return isValidPhone(phone) && countdown === 0 && !isSendingCode;
  }, [phone, countdown, isSendingCode]);

  const canSubmit = useMemo(() => {
    return isValidPhone(phone) && otp.length === 6 && !isSubmitting;
  }, [phone, otp, isSubmitting]);

  const handleSendCode = async () => {
    if (!isValidPhone(phone)) {
      setPhoneError("请输入有效的手机号码");
      return;
    }

    setPhoneError("");
    setIsSendingCode(true);

    try {
      // TODO: 替换成真实发送验证码接口
      await new Promise((resolve) => setTimeout(resolve, 800));
      setCountdown(60);
    } catch {
      setPhoneError("验证码发送失败，请稍后重试");
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleReset = () => {
    setPhone("");
    setOtp("");
    setPhoneError("");
    setOtpError("");
    setCountdown(0);
  };

  const handleSubmit = async () => {
    let hasError = false;

    if (!isValidPhone(phone)) {
      setPhoneError("请输入有效的手机号码");
      hasError = true;
    } else {
      setPhoneError("");
    }

    if (otp.length !== 6) {
      setOtpError("请输入 6 位验证码");
      hasError = true;
    } else {
      setOtpError("");
    }

    if (hasError) return;

    setIsSubmitting(true);

    try {
      // TODO: 替换成真实登录接口
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("登录成功", { phone, otp });
      localStorage.setItem("man-token", "MOCK");
      sessionStorage.setItem("man-user", "MOCK");
      router.push("/man");
    } catch {
      setOtpError("验证码错误或已失效，请重新输入");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className="w-full max-w-md space-y-6 "
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit();
      }}
    >
      <FieldGroup className="space-y-5">
        <Field>
          <FieldLabel htmlFor="form-phone">
            手机号<span className="text-destructive">*</span>
          </FieldLabel>

          <div className="flex justify-center">
            <div className="grid w-full max-w-sm grid-cols-[1fr_120px] items-center gap-2">
              <Input
                required
                id="form-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="请输入手机号"
                value={phone}
                onChange={(e) => {
                  setPhone(normalizePhone(e.target.value));
                  if (phoneError) setPhoneError("");
                }}
                className="h-11"
              />

              <Button
                type="button"
                variant="outline"
                className="h-11 w-full"
                disabled={!canSendCode}
                onClick={() => {
                  void handleSendCode();
                }}
              >
                {isSendingCode ? (
                  <>
                    <RefreshCwIcon className="size-4 animate-spin" />
                    发送中
                  </>
                ) : countdown > 0 ? (
                  `${countdown}s`
                ) : (
                  "发送验证码"
                )}
              </Button>
            </div>
          </div>

          {phoneError ? (
            <FieldDescription className="text-destructive">
              {phoneError}
            </FieldDescription>
          ) : (
            <FieldDescription>支持国际区号，例如 +65 91234567</FieldDescription>
          )}
        </Field>

        <Field className="w-full">
          <div className="mb-2 flex items-center justify-between gap-3">
            <FieldLabel htmlFor="otp-verification">
              验证码<span className="text-destructive">*</span>
            </FieldLabel>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs"
              disabled={!canSendCode}
              onClick={() => {
                void handleSendCode();
              }}
            >
              <RefreshCwIcon className={isSendingCode ? "animate-spin" : ""} />
              {countdown > 0 ? `重新发送 (${countdown}s)` : "重发验证码"}
            </Button>
          </div>

          <div className="flex justify-center">
            <InputOTP
              id="otp-verification"
              maxLength={6}
              required
              value={otp}
              onChange={(value) => {
                setOtp(value);
                if (otpError) setOtpError("");
              }}
            >
              <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:text-base *:data-[slot=input-otp-slot]:font-medium md:*:data-[slot=input-otp-slot]:w-12">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
              <InputOTPSeparator className="mx-2" />
              <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:text-base *:data-[slot=input-otp-slot]:font-medium md:*:data-[slot=input-otp-slot]:w-12">
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          {otpError ? (
            <FieldDescription className="text-destructive">
              {otpError}
            </FieldDescription>
          ) : (
            <FieldDescription>请输入短信中的 6 位验证码</FieldDescription>
          )}
        </Field>

        <div className="flex items-center justify-between gap-3 pt-1">
          <a
            href="#"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            无法使用当前手机号？
          </a>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              清空
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {isSubmitting ? "登录中..." : "登录"}
            </Button>
          </div>
        </div>
      </FieldGroup>
    </form>
  );
}
