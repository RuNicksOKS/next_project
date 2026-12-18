"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import Logo from "@/components/ui/Logo/Logo";
import { fetchSession } from "@/api/session";
import { guestLogin } from "../_services/guestLogin";
import { login } from "../_services/login";
import styles from "../_styles/login.module.scss";

/**
 * 기능적 설명: 이메일과 비밀번호를 입력받아 로그인하거나 게스트로 들어가는 폼 화면.
 * 코드적 해석: 화면이 표시되면 이미 로그인된 상태인지 확인해 프로필 화면으로 보내고,
 * 제출하면 입력값을 검사한 뒤 로그인을 요청해 성공 시 프로필로, 실패 시 오류 문구를 보여준다.
 * 게스트 로그인 버튼을 누르면 입력 없이 게스트 상태로 게시판에 이동한다.
 */
export default function LoginForm() {
  const t = useTranslations("login");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [errorKey, setErrorKey] = useState<"required" | "invalid" | "tooMany" | "error" | null>(null);
  const [isPending, setIsPending] = useState(false);

  // 이미 로그인한 사용자는 프로필 화면으로 이동시킨다.
  // 응답이 오기 전에 화면을 벗어나면 isActive가 false가 되어 결과를 무시한다.
  useEffect(() => {
    let isActive = true;

    /**
     * 기능적 설명: 로그인 상태이면 프로필 화면으로 이동시킨다.
     * 코드적 해석: 세션을 조회하고, 화면이 아직 유지 중이며 인증된 상태일 때만 /profile로 교체 이동한다.
     */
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

  /**
   * 기능적 설명: 로그인 폼 제출을 처리한다.
   * 코드적 해석: 기본 제출 동작을 막고 입력값을 읽는다. 비어 있으면 필수 오류를 표시하고 중단한다.
   * 값이 있으면 요청 중 상태로 바꿔 로그인을 요청하고, 성공 시 /profile로 이동하며 실패 시 오류 문구를 표시한다.
   *
   * @param event 폼 제출 이벤트
   */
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

  /**
   * 기능적 설명: 게스트 로그인 버튼을 눌렀을 때 게스트로 들어간다.
   * 코드적 해석: 요청 중 상태로 바꿔 게스트 로그인을 요청하고, 성공하면 /feed로 이동하며 실패하면 오류 문구를 표시한다.
   */
  async function handleGuestLogin() {
    setErrorKey(null);
    setIsPending(true);

    const result = await guestLogin();

    if (result === "success") {
      // 이동이 끝날 때까지 버튼을 비활성 상태로 유지
      router.replace("/feed");
      return;
    }

    setErrorKey(result);
    setIsPending(false);
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>
        <Logo />
      </h1>
      {/* method="post": 스크립트 로딩 전에 제출되어도 비밀번호가 URL에 남지 않도록 지정 */}
      <form className={styles.form} method="post" onSubmit={handleSubmit} noValidate>
        <Input type="email" name="email" placeholder={tCommon("email")} aria-label={tCommon("email")} autoComplete="email" />
        <Input type="password" name="password" placeholder={tCommon("password")} aria-label={tCommon("password")} autoComplete="current-password" />
        {errorKey && (
          <p className={styles.error} role="alert">{t(`errors.${errorKey}`)}</p>
        )}
        <Button type="submit" className={styles.submit} disabled={isPending}>{t("submit")}</Button>
        <button type="button" className={styles.guest} onClick={handleGuestLogin} disabled={isPending}>{t("guest")}</button>
      </form>
      <nav className={styles.links}>
        <Link href="/register">{t("register")}</Link>
        <span aria-hidden="true">·</span>
        <Link href="/forgot-password">{t("forgotPassword")}</Link>
      </nav>
    </div>
  );
}
