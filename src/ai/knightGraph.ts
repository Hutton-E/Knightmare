export interface KnightGraph {
  start: string;
  office: string;
  edges: ReadonlyArray<readonly [string, string]>;
}

export const OFFICE_NODE = "office";

// Camera nodes are "F<floor>:<label>", e.g. "F2:1A". Floors are numbered like the Floor tabs.
export function cameraNode(floorIndex: number, label: string): string {
  return `F${floorIndex + 1}:${label}`;
}

export function nodeFloor(node: string): number | null {
  const match = /^F(\d+):/.exec(node);
  return match ? Number(match[1]) - 1 : null;
}

export function nodeLabel(node: string): string {
  return node.slice(node.indexOf(":") + 1);
}

// PLACEHOLDER topology: it uses every camera button on both floors but does not
// follow the real building. Edit the edges to match the actual map. Edges are
// undirected; an edge to OFFICE_NODE makes that camera a doorway.
export const SeamannGraph: KnightGraph = {
  start: "F2:5",
  office: OFFICE_NODE,
  edges: [
    // Floor 2
    ["F2:5", "F2:4A"],
    ["F2:4A", "F2:4B"],
    ["F2:7", "F2:4B"],
    ["F2:4B", "F2:3"],
    ["F2:3", "F2:2A"],
    ["F2:3", "F2:1A"],
    ["F2:2A", "F2:2B"],
    ["F2:2B", "F2:1B"],
    ["F2:1A", "F2:1B"],
    ["F2:1B", "F2:1C"],
    ["F2:6", "F2:7"],
    // Stairs
    ["F2:1C", "F1:1C"],
    // Floor 1
    ["F1:1C", "F1:1B"],
    ["F1:1C", "F1:1A"],
    ["F1:1B", "F1:2A"],
    ["F1:1A", "F1:2B"],
    ["F1:2A", "F1:3"],
    ["F1:2B", "F1:3"],
    ["F1:3", "F1:4A"],
    ["F1:3", "F1:4B"],
    ["F1:4A", "F1:5"],
    ["F1:4B", "F1:6"],
    ["F1:5", "F1:7"],
    // Doorways
    ["F1:6", OFFICE_NODE],
    ["F1:7", OFFICE_NODE],
  ],
};
