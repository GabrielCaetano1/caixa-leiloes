import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useNavigate } from "react-router";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/lib/auth-context";

const ITEM =
  "flex cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition-colors data-[highlighted]:bg-muted";

export function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const sair = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors hover:bg-muted data-[state=open]:bg-muted"
        aria-label={`Menu da conta de ${user.nome}`}
      >
        <UserAvatar name={user.nome} size="sm" />
        <span className="hidden text-sm font-medium lg:inline">
          {user.nome.split(" ")[0]}
        </span>
        <ChevronDown
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-56 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lift data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-2"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold">{user.nome}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            className={ITEM}
            onSelect={() => navigate("/perfil")}
          >
            <UserRound className="size-4" aria-hidden="true" />
            Minha conta
          </DropdownMenu.Item>
          <DropdownMenu.Item className={ITEM} onSelect={sair}>
            <LogOut className="size-4" aria-hidden="true" />
            Sair
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
