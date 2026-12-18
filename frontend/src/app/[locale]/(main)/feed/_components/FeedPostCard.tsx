import { useFormatter, useTranslations } from "next-intl";
import type { Post } from "@/api/posts";
import ImageCarousel from "@/components/ui/ImageCarousel/ImageCarousel";
import { Link } from "@/i18n/navigation";
import styles from "../_styles/feed.module.scss";

type FeedPostCardProps = {
  post: Post;
  // 로그인한 회원의 유저코드 (본인 글이면 본인 프로필로 연결하기 위해 사용, 게스트는 null)
  myUserCode: string | null;
};

/**
 * 기능적 설명: 게시판의 게시글 한 건을 카드로 보여주는 컴포넌트.
 * 코드적 해석: 위에는 작성자(프로필 사진, 닉네임)와 작성 시각, 공개 범위를 표시하고, 작성자를 누르면 프로필로 이동한다.
 * 본인 글이면 본인 프로필(/profile)로, 다른 회원이면 그 회원의 프로필(/profile/{유저코드})로 이동한다.
 * 수정한 글이면 날짜 아래에 "수정됨"을 함께 표시한다. 그 아래에 사진(여러 장이면 ImageCarousel로 드래그해 넘겨 봄)과 글을 줄바꿈을 유지해 표시한다. 작성 시각은 현재 언어의 날짜 형식을 따른다.
 *
 * @param props.post 표시할 게시글
 * @param props.myUserCode 로그인한 회원의 유저코드 (게스트는 null)
 */
export default function FeedPostCard({ post, myUserCode }: FeedPostCardProps) {
  const t = useTranslations("feed");
  const format = useFormatter();
  const { author } = post;
  const profileHref = author.user_code === myUserCode ? "/profile" : `/profile/${author.user_code}`;

  return (
    <article className={styles.card}>
      <header className={styles.cardHeader}>
        <Link href={profileHref} className={styles.author} aria-label={t("viewProfile", { nickname: author.nickname })}>
          <span className={styles.avatar}>
            {author.profile_image_url ? (
              // 서버가 이미 512px WebP로 변환하고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음
              // eslint-disable-next-line @next/next/no-img-element
              <img src={author.profile_image_url} alt="" />
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="9" r="5" />
                <path d="M2 24c0-5.5 4.5-8.5 10-8.5s10 3 10 8.5z" />
              </svg>
            )}
          </span>
          <span className={styles.nickname}>{author.nickname}</span>
        </Link>
        <span className={styles.meta}>
          {t(`visibility.${post.visibility}`)} · {format.dateTime(new Date(post.created_at), { dateStyle: "medium", timeStyle: "short" })}
          {post.edited_at && <span className={styles.edited}>{t("edited")}</span>}
        </span>
      </header>
      {post.images.length > 0 && <ImageCarousel images={post.images} />}
      {post.content && <p className={styles.content}>{post.content}</p>}
    </article>
  );
}
