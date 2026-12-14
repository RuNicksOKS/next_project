import styles from "./Input.module.scss";

/**
 * 기능적 설명: 프로젝트 공통 스타일(둥근 테두리 입력창)을 적용한 입력 컴포넌트.
 * 코드적 해석: 전달받은 모든 input 속성을 그대로 넘기고, 공통 클래스 뒤에 호출한 쪽의 className을 이어 붙여 필요한 부분만 덮어쓸 수 있게 한다.
 *
 * @param props 일반 input 요소의 속성
 */
export default function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${styles.input} ${props.className ?? ""}`} />;
}
