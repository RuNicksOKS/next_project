import path from "path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// 배포 환경에서 /api 요청을 전달할 Django 주소 (빌드할 때 지정). 로컬 개발에서는 비워 둠
const backendUrl = process.env.BACKEND_URL;

// 브라우저가 화면과 API를 같은 주소로 사용해야 로그인 쿠키가 전달되므로, Next.js가 Django로 대신 요청함
const backendProxyConfig: NextConfig = backendUrl
  ? {
      // Django API 주소 끝의 /가 지워지지 않도록 함
      skipTrailingSlashRedirect: true,
      // Django에서 아무것도 오지 않을 때 기다리는 시간 (기본 30초). 스트리밍 응답은 내용이 올 때마다 다시 셈.
      // Django의 AI 대기 시간(60초)이 지난 뒤 오류를 전달할 수 있도록 5초 여유를 둠
      experimental: { proxyTimeout: 65_000 },
      async rewrites() {
        return [{ source: "/api/:path*/", destination: `${backendUrl}/api/:path*/` }];
      },
    }
  : {};

const nextConfig: NextConfig = {
  ...backendProxyConfig,
  /* config options here */
  // 디버깅을 위한 설정
  serverExternalPackages: [],
  // includePaths: legacy Sass API, loadPaths: modern Sass API
  sassOptions: {
    includePaths: [path.join(process.cwd(), "src/styles")],
    loadPaths: [path.join(process.cwd(), "src/styles")],
  },
  // 소스맵 활성화 (디버깅용)
  productionBrowserSourceMaps: false,
  // Docker 환경에서 파일 변경 감지를 위한 폴링 설정 (Windows + Docker)
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
  // 500ms마다 파일 변경 확인 (Turbopack)
  watchOptions: {
    pollIntervalMs: 500,
  },
};

export default withNextIntl(nextConfig);
