import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold disabled:opacity-50",
  {
    variants: {
      variant: { primary: "primary", ghost: "ghost", outline: "outlineBtn" },
    },
  },
);
export function Button({
  asChild,
  variant = "primary",
  ...props
}: ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "primary" | "ghost" | "outline";
}) {
  const Tag = asChild ? Slot : "button";
  return <Tag className={variants({ variant })} {...props} />;
}
