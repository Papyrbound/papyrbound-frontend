import { Circle, CircleCheck, CircleDot } from "lucide-react";
import { Badge } from "@/shared/ui/badge";

/** A title's reading state as a tinted pill with an icon, so colour is never the only signal. */
export function ReadingStatusBadge({ progress, className }: { progress: number; className?: string }) {
  if (progress >= 100) return <Badge variant="success" className={className}><CircleCheck data-icon="inline-start" />Finished</Badge>;
  if (progress > 0) return <Badge variant="attention" className={`tabular-nums ${className ?? ""}`}><CircleDot data-icon="inline-start" />{progress}% read</Badge>;
  return <Badge variant="outline" className={`text-muted-foreground ${className ?? ""}`}><Circle data-icon="inline-start" />New</Badge>;
}
