# Node.js 26 LTS slim 이미지를 development라는 이름으로 사용
FROM node:26-slim AS development

# 작업 디렉토리 설정
WORKDIR /usr/workspace/

# 의존성 파일을 먼저 복사 (소스만 바뀌면 npm ci 레이어는 캐시 재사용)
COPY package.json package-lock.json ./

# -- npm ci
# package-lock.json 기반으로 정확한 버전 설치 (다국어 라이브러리 next-intl 포함)
RUN npm ci

# 전체 소스 복사 (src/i18n 설정과 locales 번역 파일 포함)
COPY . .

# 컨테이너 3000포트 오픈
EXPOSE 3000

# 컨테이너 시작 시 npm run dev 실행
CMD ["npm", "run", "dev"]
