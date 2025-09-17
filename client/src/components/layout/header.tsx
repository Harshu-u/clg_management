import { Bell } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { user } = useAuth();

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const getFullName = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "User";
    return `${firstName || ""} ${lastName || ""}`.trim();
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground" data-testid="page-title">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">
            Welcome back, <span data-testid="user-name">{getFullName(user?.firstName, user?.lastName)}</span>
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <button 
              className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs p-0"
                data-testid="notification-count"
              >
                3
              </Badge>
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <div 
              className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm"
              data-testid="user-avatar"
            >
              {getInitials(user?.firstName, user?.lastName)}
            </div>
            <span 
              className="text-sm font-medium text-foreground"
              data-testid="header-user-name"
            >
              {getFullName(user?.firstName, user?.lastName)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
