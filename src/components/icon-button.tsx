import { type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link } from "react-router";

interface IconButtonProps {
  icon: LucideIcon;
  tooltip: string;
  onClick?: () => void;
  variant?: "outline" | "default";
  href?: string;
}

export function IconButton({
  icon: Icon,
  tooltip,
  onClick,
  variant = "outline",
  href,
}: IconButtonProps) {
  const button = (
    <Button
      size="icon"
      variant={variant}
      onClick={onClick}
      aria-label={tooltip}
    >
      <Icon className="size-4" aria-hidden="true" />
    </Button>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {href ? <Link to={href}>{button}</Link> : button}
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}
