"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, User, ChevronDown } from "lucide-react";

interface UserMenuProps {
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
}

export function UserMenu({ user }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  console.log(user);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-accent transition-colors"
      >
        <Avatar src={user.avatar} alt={user.name} fallback={user.name} />
        <div className="hidden md:block text-left">
          {user.role != "ADMIN" ? (
            <p className="text-sm font-medium">{user.name}</p>
          ) : (
            "Admin"
          )}
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </div>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-50 w-56 rounded-lg border border-border bg-card shadow-lg">
            <div className="p-2">
              <div className="px-2 py-1.5">
                {user.role != "ADMIN" ? (
                  <p className="text-sm font-medium">{user.name}</p>
                ) : (
                  "Admin"
                )}
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <div className="my-1 h-px bg-border" />
              <Button
                variant="ghost"
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleSignOut}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
