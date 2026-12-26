import type { CategoryId, ComponentDocSpec } from "../types";
import { GENERAL_DOCS } from "./general";
import { LAYOUT_DOCS } from "./layout";
import { NAVIGATION_DOCS } from "./navigation";
import { DATA_ENTRY_A_DOCS, DATA_ENTRY_B_DOCS } from "./indexDataEntry";
import { DATA_DISPLAY_A_DOCS, DATA_DISPLAY_B_DOCS } from "./indexDataDisplay";
import { FEEDBACK_DOCS, OTHER_DOCS } from "./feedbackOther";

export const ALL_COMPONENT_DOCS: ComponentDocSpec[] = [
  ...GENERAL_DOCS,
  ...LAYOUT_DOCS,
  ...NAVIGATION_DOCS,
  ...DATA_ENTRY_A_DOCS,
  ...DATA_ENTRY_B_DOCS,
  ...DATA_DISPLAY_A_DOCS,
  ...DATA_DISPLAY_B_DOCS,
  ...FEEDBACK_DOCS,
  ...OTHER_DOCS,
];

export function findComponentDoc(name: string): ComponentDocSpec | undefined {
  return ALL_COMPONENT_DOCS.find((d) => d.name === name);
}

export function getDocsByCategory(category: CategoryId): ComponentDocSpec[] {
  return ALL_COMPONENT_DOCS.filter((d) => d.category === category);
}
