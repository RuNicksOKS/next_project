"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import Logo from "@/components/ui/Logo/Logo";
import { useIsGuest } from "@/hooks/useIsGuest";
import styles from "./styles/MainNav.module.scss";

// href가 없는 메뉴는 페이지를 만들기 전이라 비활성으로 표시
const NAV_ITEMS = [
  {
    key: "feed",
    href: "/feed",
    icon: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </>
    ),
  },
  {
    key: "shorts",
    href: null,
    icon: (
      <>
        <rect x="6" y="3" width="12" height="18" rx="3" />
        <path d="M10 9l5 3-5 3z" />
      </>
    ),
  },
  {
    key: "aiChat",
    href: "/chat",
    icon: <path d="M4 5h16v11H10l-5 4v-4H4z" />,
  },
  {
    key: "profile",
    href: "/profile",
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </>
    ),
  },
] as const;

// 게스트에게 프로필 메뉴 대신 보여주는 로그인 메뉴
const LOGIN_ITEM = {
  key: "login",
  href: "/",
  icon: <path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4" />,
} as const;

/**
 * 기능적 설명: 로그인(게스트 포함) 후 화면에서 공통으로 사용하는 메뉴.
 * 코드적 해석: 메뉴 목록을 순서대로 그리면서 현재 경로와 일치하는 항목을 강조하고 현재 페이지로 표시한다.
 * 게스트에게는 프로필 대신 로그인 메뉴를 보여준다.
 * 경로가 없는 항목은 누를 수 없는 비활성 버튼으로 그린다. 화면 너비에 따라 CSS가 하단 탭(모바일), 아이콘 메뉴(태블릿), 사이드바(PC)로 바꿔 보여준다.
 */
export default function MainNav() {
  const t = useTranslations("common.nav");
  const pathname = usePathname();
  const isGuest = useIsGuest();
  const items = NAV_ITEMS.map((item) => (isGuest && item.key === "profile" ? LOGIN_ITEM : item));

  return (
    <nav className={styles.nav} aria-label={t("label")}>
      <div className={styles.navLogo}>
        <Logo />
      </div>
      <ul className={styles.navList}>
        {items.map((item) => {
          const isActive = item.href === pathname;
          // 링크와 비활성 버튼이 같은 모양(아이콘 + 이름)을 쓰도록 내용을 한 번만 만들어 공유
          const content = (
            <>
              <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                {item.icon}
              </svg>
              <span className={styles.navLabel}>{t(item.key)}</span>
            </>
          );

          return (
            <li key={item.key}>
              {item.href ? (
                <Link
                  href={item.href}
                  className={isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem}
                  aria-current={isActive ? "page" : undefined}
                >
                  {content}
                </Link>
              ) : (
                <button type="button" className={styles.navItem} disabled>
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
