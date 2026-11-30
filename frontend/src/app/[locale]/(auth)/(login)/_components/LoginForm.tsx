"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { login } from "../_services/login";
import styles from "../_styles/login.module.scss";

// 로그인 입력 폼을 보여주고 제출을 처리하는 컴포넌트
export default function LoginForm() {
  const t = useTranslations("login");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [errorKey, setErrorKey] = useState<"required" | "invalid" | "error" | null>(null);
  const [isPending, setIsPending] = useState(false);

  // 입력값을 확인한 뒤 로그인을 요청하고, 성공하면 성공 페이지로 이동하는 함수
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      setErrorKey("required");
      return;
    }

    setErrorKey(null);
    setIsPending(true);

    const result = await login(email, password);

    if (result === "success") {
      // 이동이 끝날 때까지 버튼을 비활성 상태로 유지
      router.push("/login-success");
      return;
    }

    setErrorKey(result);
    setIsPending(false);
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>{tCommon("logo")}</h1>
      {/* method="post": 스크립트 로딩 전에 제출되어도 비밀번호가 URL에 남지 않도록 지정 */}
      <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
        <Input type="email" name="email" placeholder={tCommon("email")} aria-label={tCommon("email")} autoComplete="email" />
        <Input type="password" name="password" placeholder={tCommon("password")} aria-label={tCommon("password")} autoComplete="current-password" />
        {errorKey && (
          <p className={styles.error} role="alert">{t(`errors.${errorKey}`)}</p>
        )}
        <Button type="submit" className={styles.submit} disabled={isPending}>{t("submit")}</Button>
      </form>
      <nav className={styles.links}>
        <Link href="/register">{t("register")}</Link>
        <span aria-hidden="true">·</span>
        <Link href="/forgot-password">{t("forgotPassword")}</Link>
      </nav>
    </div>
  );
}
