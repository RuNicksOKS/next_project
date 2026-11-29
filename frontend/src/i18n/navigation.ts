// 언어별 페이지 이동 처리
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// next/link, next/navigation 대신 사용하면 현재 언어가 URL에 자동 반영됩니다.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
