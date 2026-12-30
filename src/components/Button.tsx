import type { ComponentProps } from "react";

const styles = {
  primary: "bg-primary text-background font-semibold px-6",
  secondary: "border border-line bg-surface px-6",
  quiet: "text-muted underline decoration-line underline-offset-4",
};

type Props = ComponentProps<"button"> & { variant?: keyof typeof styles };

export function Button({ variant = "primary", className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`min-h-14 rounded-2xl text-lg disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
