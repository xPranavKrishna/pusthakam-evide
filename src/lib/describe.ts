import { UNITS } from "./layout";

export function describeLocation(shelfId: string, index: number): string {
  const [unitId, s] = shelfId.split("-S");
  const unit = UNITS.find((u) => u.id === unitId);
  if (!unit) return "Unknown shelf";
  return `${unit.label}, shelf ${s} from top, about ${index + 1} from left`;
}
