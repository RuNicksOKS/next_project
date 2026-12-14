import styles from "./Button.module.scss";

/**
 * 기능적 설명: 프로젝트 공통 스타일(둥근 강조색 버튼)을 적용한 버튼 컴포넌트.
 * 코드적 해석: 전달받은 모든 button 속성을 그대로 넘기고, 공통 클래스 뒤에 호출한 쪽의 className을 이어 붙여 필요한 부분만 덮어쓸 수 있게 한다.
 *
 * @param props 일반 button 요소의 속성
 */
export default function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`${styles.button} ${props.className ?? ""}`} />;
}
