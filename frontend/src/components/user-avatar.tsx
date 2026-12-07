import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

function UserAvatar({ name, className, size = "md" }: UserAvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sizeClasses = {
    sm: "size-8 text-xs",
    md: "size-10 text-sm",
    lg: "size-16 text-2xl",
  };

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-primary font-heading font-bold text-primary-foreground",
        sizeClasses[size],
        className,
      )}
      role="img"
      aria-label={name}
    >
      {initials}
    </div>
  );
}

export { UserAvatar };
