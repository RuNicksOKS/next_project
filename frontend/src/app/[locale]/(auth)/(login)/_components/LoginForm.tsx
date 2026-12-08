"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import { fetchSession } from "@/services/session";
import { login } from "../_services/login";
import styles from "../_styles/login.module.scss";

// 코드적 해석: 표시 직후 로그인 상태를 확인해 로그인되어 있으면 개인계정 화면으로 교체 이동하고, 제출 시 로그인 요청
// 기능적 설명: 로그인 입력 폼
export default function LoginForm() {
  const t = useTranslations("login");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [errorKey, setErrorKey] = useState<"required" | "invalid" | "tooMany" | "error" | null>(null);
  const [isPending, setIsPending] = useState(false);

  // 코드적 해석: 컴포넌트가 표시되면 로그인 상태를 조회. 응답 전에 화면을 벗어나면 결과를 무시
  // 기능적 설명: 이미 로그인한 사용자를 개인계정 화면으로 이동
  useEffect(() => {
    let isActive = true;

    // 코드적 해석: 조회 결과가 로그인 상태일 때만 /profile로 교체 이동
    // 기능적 설명: 로그인 상태 확인 처리
    async function redirectIfLoggedIn() {
      const session = await fetchSession();
      if (isActive && session.status === "authenticated") {
        router.replace("/profile");
      }
    }

    redirectIfLoggedIn();

    return () => {
      isActive = false;
    };
  }, [router]);

  // 코드적 해석: 빈 값을 확인한 뒤 로그인을 요청하고, 성공하면 /profile로 교체 이동
  // 기능적 설명: 로그인 폼 제출 처리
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
      router.replace("/profile");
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
