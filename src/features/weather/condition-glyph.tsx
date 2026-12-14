import { createElement } from "react";
import { conditionIcon, conditionLabel } from "./weather-conditions";

/** The icon of a condition, named for screen readers. */
export function ConditionGlyph({ condition }: { condition: string | null | undefined }) {
  const icon = conditionIcon(condition);
  return (
    <span className="block size-6">
      {icon &&
        createElement(icon, {
          weight: "fill",
          className: "size-6",
          role: "img",
          "aria-label": conditionLabel(condition),
        })}
    </span>
  );
}
