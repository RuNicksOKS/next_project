import { useTranslations } from "next-intl";
import type { UserProfileSummary } from "../_services/posts";
import FollowButton from "./FollowButton";
import type { ProfileStats } from "./ProfileHeader";
import styles from "../_styles/profile.module.scss";

type PublicProfileHeaderProps = {
  summary: UserProfileSummary;
  onSummaryChange: (summary: UserProfileSummary) => void;
};

/**
 * 기능적 설명: 다른 회원의 프로필 상단 영역(사진, 닉네임, 게시물/팔로워/팔로잉 수, 팔로우 버튼).
 * 코드적 해석: 본인 프로필과 같은 배치를 쓰되 사진과 닉네임을 편집할 수 없도록 표시만 한다.
 * 사진이 없으면 사람 모양을 보여주고, 수는 요약 값에서 가져온다. 팔로우 버튼은 닉네임 영역 옆에 둔다.
 *
 * @param props.summary 조회한 회원의 프로필 요약
 * @param props.onSummaryChange 팔로우 상태가 바뀌어 요약이 갱신되었을 때 호출
 */
export default function PublicProfileHeader({ summary, onSummaryChange }: PublicProfileHeaderProps) {
  const t = useTranslations("profile.stats");
  const { user } = summary;
  const stats: ProfileStats = {
    posts: summary.post_count,
    followers: summary.follower_count,
    following: summary.following_count,
  };

  return (
    <header className={styles.header}>
      <div className={styles.avatarArea}>
        <div className={`${styles.avatar} ${styles.avatarReadonly}`}>
          {user.profile_image_url ? (
            // 서버가 이미 512px WebP로 변환하고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.avatarImage} src={user.profile_image_url} alt="" />
          ) : (
            <svg className={styles.avatarPlaceholder} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="9" r="5" />
              <path d="M2 24c0-5.5 4.5-8.5 10-8.5s10 3 10 8.5z" />
            </svg>
          )}
        </div>
      </div>
      <div className={styles.nicknameArea}>
        <h1 className={styles.nickname}>{user.nickname}</h1>
        <FollowButton summary={summary} onSummaryChange={onSummaryChange} />
      </div>
      <ul className={styles.stats}>
        {(Object.keys(stats) as (keyof ProfileStats)[]).map((key) => (
          <li key={key} className={styles.stat}>
            <strong>{stats[key]}</strong>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}
