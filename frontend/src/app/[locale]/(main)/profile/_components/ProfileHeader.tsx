import { useTranslations } from "next-intl";
import type { SessionUser } from "@/services/session";
import ProfileAvatar from "./ProfileAvatar";
import ProfileNickname from "./ProfileNickname";
import styles from "../_styles/profile.module.scss";

// 게시물, 팔로우 기능이 아직 없어 항목별 수는 0으로 표시
const STAT_KEYS = ["posts", "followers", "following"] as const;

type ProfileHeaderProps = {
  user: SessionUser;
  onUserChange: (user: SessionUser) => void;
};

// 코드적 해석: 프로필 사진, 닉네임, 항목별 수를 배치하고 사진과 닉네임의 변경 결과는 상위로 전달
// 기능적 설명: 개인계정 상단의 프로필 영역
export default function ProfileHeader({ user, onUserChange }: ProfileHeaderProps) {
  const t = useTranslations("profile.stats");

  return (
    <header className={styles.header}>
      <ProfileAvatar user={user} onUserChange={onUserChange} />
      <ProfileNickname user={user} onUserChange={onUserChange} />
      <ul className={styles.stats}>
        {STAT_KEYS.map((key) => (
          <li key={key} className={styles.stat}>
            <strong>0</strong>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}
