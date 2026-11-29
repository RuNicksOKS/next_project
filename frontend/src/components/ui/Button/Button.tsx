import styles from "./Button.module.scss";

export default function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`${styles.button} ${props.className ?? ""}`} />;
}
