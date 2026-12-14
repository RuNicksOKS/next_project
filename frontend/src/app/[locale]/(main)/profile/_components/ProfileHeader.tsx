import { useTranslations } from "next-intl";
import type { SessionUser } from "@/api/session";
import ProfileAvatar from "./ProfileAvatar";
import ProfileNickname from "./ProfileNickname";
import styles from "../_styles/profile.module.scss";

const STAT_KEYS = ["posts", "followers", "following"] as const;

// 게시물, 팔로워, 팔로잉 수 (아직 불러오지 못했으면 0으로 표시)
export type ProfileStats = Record<(typeof STAT_KEYS)[number], number>;

type ProfileHeaderProps = {
  user: SessionUser;
  stats: ProfileStats;
  onUserChange: (user: SessionUser) => void;
};

/**
 * 기능적 설명: 개인계정 상단의 프로필 영역(사진, 닉네임, 게시물/팔로워/팔로잉 수).
 * 코드적 해석: 프로필 사진과 닉네임 컴포넌트를 배치하고, 항목 목록을 순회해 전달받은 수와 이름을 표시한다.
 * 사진이나 닉네임이 바뀌면 변경된 회원 정보를 onUserChange로 상위에 전달한다.
 *
 * @param props.user 현재 로그인한 회원 정보
 * @param props.stats 게시물, 팔로워, 팔로잉 수
 * @param props.onUserChange 회원 정보가 바뀌었을 때 호출
 */
export default function ProfileHeader({ user, stats, onUserChange }: ProfileHeaderProps) {
  const t = useTranslations("profile.stats");

  return (
    <header className={styles.header}>
      <ProfileAvatar user={user} onUserChange={onUserChange} />
      <ProfileNickname user={user} onUserChange={onUserChange} />
      <ul className={styles.stats}>
        {STAT_KEYS.map((key) => (
          <li key={key} className={styles.stat}>
            <strong>{stats[key]}</strong>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}
