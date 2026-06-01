type AvatarProps = {
  label: string;
  large?: boolean;
};

export function Avatar({ label, large = false }: AvatarProps) {
  return <span className={`avatar ${large ? "large" : ""}`}>{label}</span>;
}
