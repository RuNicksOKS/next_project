import path from "path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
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
