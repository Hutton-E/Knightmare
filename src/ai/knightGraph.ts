export interface KnightGraph {
  // Nodes the knight can start on; one is picked at random each run.
  spawns: readonly string[];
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

// The building map. Edges are undirected; an edge to OFFICE_NODE makes that
// camera a doorway. Floors connect only through the stair edges. The security
// office is on floor 1 next to CAM 2B, which is only reachable from CAM 5.
export const SeamannGraph: KnightGraph = {
  spawns: ["F1:7", "F1:2A", "F1:4A", "F2:5", "F2:4B", "F2:7"],
  office: OFFICE_NODE,
  edges: [
    // Floor 1
    ["F1:2B", OFFICE_NODE],
    ["F1:2B", "F1:5"],
    ["F1:5", "F1:6"],
    ["F1:5", "F1:1A"],
    ["F1:5", "F1:1B"],
    ["F1:6", "F1:1C"],
    ["F1:6", "F1:4A"],
    ...["1A", "1B"].flatMap((hub) =>
      ["3", "4B", "2A", "7"].map((label): [string, string] => [`F1:${hub}`, `F1:${label}`]),
    ),
    // Stairs
    ["F1:5", "F2:1C"],
    ["F1:2A", "F2:1B"],
    ["F1:2A", "F2:4B"],
    // Floor 2 (CAM 6 has no connections here)
    ["F2:5", "F2:3"],
    ["F2:3", "F2:4A"],
    ["F2:3", "F2:1C"],
    ["F2:4A", "F2:1C"],
    ["F2:4A", "F2:1A"],
    ["F2:4A", "F2:1B"],
    ["F2:4A", "F2:4B"],
    ["F2:4B", "F2:1A"],
    ["F2:4B", "F2:1B"],
    ["F2:1B", "F2:2B"],
    ["F2:1B", "F2:7"],
    ["F2:1B", "F2:2A"],
  ],
};
