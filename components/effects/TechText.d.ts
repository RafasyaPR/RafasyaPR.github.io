import type { CSSProperties } from "react";

export type TechTextProps = {
    text?: string;
    fontWeight?: number;
    fontSize?: number;
    align?: "left" | "center" | "right";
    reveal?: "letter" | "area";
    dashLength?: number;
    dashGap?: number;
    specks?: number;
    intro?: "none" | "assemble" | "type" | "metrics";
    introDuration?: number;
    clickKick?: boolean;
    guides?: boolean;
    labels?: boolean;
    draggable?: boolean;
    sweep?: boolean;
    className?: string;
    style?: CSSProperties;
};

export default function TechText(props: TechTextProps): JSX.Element;