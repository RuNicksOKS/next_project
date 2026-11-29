import { use } from "react";
import type { Locale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import ForgotPasswordForm from "@/features/auth/forgot-password/ForgotPasswordForm";

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale);

  return <ForgotPasswordForm />;
}
