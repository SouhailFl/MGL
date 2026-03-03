"use client";
import { useTheme } from "@/context/ThemeContext";

interface Props {
  className?: string;
  height?: number;
}

export default function MGLLogo({ className = "", height = 40 }: Props) {
  const { theme } = useTheme();
  return (
    <img
      src={theme.logo}
      alt="MGL"
      height={height}
      style={{ height, width: "auto", objectFit: "contain" }}
      className={className}
    />
  );
}
