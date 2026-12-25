// Tipe untuk PillNav.jsx (React Bits, varian JS-CSS)
import type { CSSProperties, ElementType, ReactNode } from "react";

export type PillNavItem = { label: string; href?: string; icon?: ReactNode; ariaLabel?: string };

export type PillNavProps = {
  logo?: ReactNode;
  logoAlt?: string;
  logoHref?: string;
  items?: PillNavItem[];
  activeHref?: string;
  linkComponent?: ElementType;
  layout?: "split" | "joined";
  size?: "sm" | "md" | "lg";
  surface?: "glass" | "solid" | "none";
  itemStyle?: "pill" | "plain";
  hoverEffect?: "fill" | "glide";
  indicator?: "dot" | "pill" | "none";
  highlightColor?: string;
  highlightTextColor?: string;
  barColor?: string;
  textColor?: string;
  stretch?: number;
  bounce?: number;
  intro?: boolean;
  collapse?: "auto" | "always" | "never";
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export default function PillNav(props: PillNavProps): JSX.Element;
