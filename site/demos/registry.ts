import type { CategoryId, ComponentDocSpec, SemanticRowSpec } from "../types";
import { GENERAL_DOCS } from "./general";
import { LAYOUT_DOCS } from "./layout";
import { NAVIGATION_DOCS } from "./navigation";
import { DATA_ENTRY_A_DOCS, DATA_ENTRY_B_DOCS } from "./indexDataEntry";
import { DATA_DISPLAY_A_DOCS, DATA_DISPLAY_B_DOCS } from "./indexDataDisplay";
import { FEEDBACK_DOCS, OTHER_DOCS } from "./feedbackOther";
import { DEMO_OVERRIDES } from "./components";
import { OFFICIAL_DOCS_META } from "./meta/officialDocsMeta";

const RAW_COMPONENT_DOCS: ComponentDocSpec[] = [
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

function mergeSemantic(existing: SemanticRowSpec[] | undefined, officialNames: string[]): SemanticRowSpec[] | undefined {
  if (!officialNames || officialNames.length === 0) return existing;
  const byName = new Map((existing ?? []).map((r) => [r.name, r]));
  return officialNames.map((name) => {
    const prev = byName.get(name);
    if (prev) return prev;
    return {
      name,
      description: {
        zh: `${name} 语义化节点`,
        en: `${name} semantic element`,
      },
    };
  });
}

function hydrateDocSpec(doc: ComponentDocSpec): ComponentDocSpec {
  const meta = OFFICIAL_DOCS_META[doc.name];
  const overrideDemos = DEMO_OVERRIDES[doc.name];
  if (!meta) {
    return overrideDemos ? { ...doc, demos: overrideDemos } : doc;
  }
  const mergedSemantic = mergeSemantic(doc.semantic, meta.semanticNames);
  const demos = overrideDemos ?? doc.demos;
  return {
    ...doc,
    subtitle: meta.subtitle || doc.subtitle,
    description: meta.description.zh ? meta.description : doc.description,
    whenToUse: meta.whenToUse.zh.length > 0 ? meta.whenToUse : doc.whenToUse,
    demos,
    api: meta.api.length > 0 ? meta.api : doc.api,
    events: meta.events ?? doc.events,
    methods: meta.methods ?? doc.methods,
    extraApiSections: meta.extraApiSections ?? doc.extraApiSections,
    semantic: mergedSemantic && mergedSemantic.length > 0 ? mergedSemantic : doc.semantic,
  };
}

export const ALL_COMPONENT_DOCS: ComponentDocSpec[] = RAW_COMPONENT_DOCS.map(hydrateDocSpec);

export function findComponentDoc(name: string): ComponentDocSpec | undefined {
  return ALL_COMPONENT_DOCS.find((d) => d.name === name);
}

export function getDocsByCategory(category: CategoryId): ComponentDocSpec[] {
  return ALL_COMPONENT_DOCS.filter((d) => d.category === category);
}
