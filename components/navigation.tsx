"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import {
  Menu,
  User,
  LogOut,
  ChevronDown,
  Bell,
  Shield
} from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";
import Image from "next/image";
import PersistentNotificationBell from "./persistent-notification-bell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const prestations = [
  {
    title: "Chef de chantier externalisé",
    href: "/prestations/chef-de-chantier-externalise",
  },
  {
    title: "Conducteur de travaux externalisé",
    href: "/prestations/conducteur-de-travaux-externalise",
  },
  {
    title: "Chargé d'affaires externalisé",
    href: "/prestations/charge-d-affaires-externalise",
  },
];

// true à partir de 768 px (breakpoint `md`) : sert à ne monter qu'une seule cloche de notifications,
// et donc un seul rafraîchissement toutes les 30 s, au lieu d'une version bureau et d'une version mobile.
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPrestationsOpen, setIsPrestationsOpen] = useState(false);
  const { user, isLoading, logout } = useAuth();
  const isDesktop = useIsDesktop();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 darkbg backdrop-blur supports-[backdrop-filter]:bg-sky-400/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              {/* Le conteneur garde une hauteur fixe : agrandir le logo ne modifie pas la taille du header.
                  Ajustez `scale-[...]` pour grossir ou réduire le texte (ex. 1.2 à 1.8). */}
              <div className="relative h-14 w-44 sm:w-52">
                <Image
                  src="/ElvarraHeader.png"
                  alt="Elvarra"
                  fill
                  priority
                  sizes="208px"
                  className="origin-left scale-[1.4] object-contain object-left"
                />
              </div>
            </Link>
          </div>

          {/* Navigation Desktop */}
          <div className="hidden md:flex items-center space-x-8">

            <Link
              href="/"
              className="text-sm font-medium text-white transition-colors hover:text-blue-100"
            >
              Accueil
            </Link>

            {/* Dropdown Prestations Desktop */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-1 text-sm font-medium text-white hover:clearbg hover:text-[#071A31]"
                >
                  Prestations
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                className="w-72 bg-[#FCFBF8]"
              >
                <DropdownMenuLabel>
                  Nos prestations
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                {prestations.map((prestation) => (
                  <DropdownMenuItem key={prestation.href} asChild>
                    <Link
                      href={prestation.href}
                      className="cursor-pointer py-3"
                    >
                      {prestation.title}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href="/ressources"
              className="text-sm font-medium text-white transition-colors hover:text-blue-100"
            >
              Ressources
            </Link>

            <Link
              href="/contact"
              className="text-sm font-medium text-white transition-colors hover:text-blue-100"
            >
              Contact
            </Link>
            <Link
              href="/a-propos"
              className="text-sm font-medium text-white transition-colors hover:text-blue-100"
            >
              A Propos
            </Link>
          </div>

          {/* Actions Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {!isLoading && (
              <>
                {user ? (
                  <div className="flex items-center space-x-4">

                    {user.isAdmin && (
                      <Link href="/admin/dashboard">
                        <Badge className="bg-red-500 text-white hover:bg-red-600">
                          Admin
                        </Badge>
                      </Link>
                    )}

                    {user.isSuperAdmin && (
                      <Link href="/admin/dashboard">
                        <Badge className="bg-red-500 text-white hover:bg-red-600">
                          Super Admin
                        </Badge>
                      </Link>
                    )}

                    {isDesktop && <PersistentNotificationBell tone="onDark" />}

                    {/* Menu utilisateur */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="flex items-center space-x-2 text-white hover:bg-sky-500 hover:text-white"
                        >
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium">
                            {user.username}
                          </span>
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent className="w-56" align="end">
                        <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                        <DropdownMenuSeparator />

                        <DropdownMenuItem asChild>
                          <Link href="/profile" className="flex items-center">
                            <User className="mr-2 h-4 w-4" />
                            Profil
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                          <Link href="/profile/notifications" className="flex items-center">
                            <Bell className="mr-2 h-4 w-4" />
                            Notifications
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                          <Link href="/profile/security" className="flex items-center">
                            <Shield className="mr-2 h-4 w-4" />
                            Sécurité
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={handleLogout}
                          className="text-red-600 focus:text-red-600"
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          Déconnexion
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link href="/login">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white hover:text-[#071A31]"
                      >
                        Connexion
                      </Button>
                    </Link>

                    <Link href="/register">
                      <Button
                        size="sm"
                        className="bg-white text-[#071A31] hover:bg-gray-100"
                      >
                        Inscription
                      </Button>
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Menu Mobile */}
          <div className="flex items-center gap-1 md:hidden">
            {!isLoading && user && !isDesktop && <PersistentNotificationBell tone="onDark" />}

            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-sky-500 hover:text-white"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                  <SheetDescription>
                    Navigation principale du site
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-6 space-y-4">

                  <Link
                    href="/"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Accueil
                  </Link>

                  {/* Dropdown Prestations Mobile */}
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setIsPrestationsOpen(!isPrestationsOpen)}
                      aria-expanded={isPrestationsOpen}
                      className="flex w-full items-center justify-between text-sm font-medium transition-colors hover:text-primary"
                    >
                      Prestations
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isPrestationsOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isPrestationsOpen && (
                      <div className="ml-3 flex flex-col gap-3 border-l-2 border-[#071A31] pl-4">
                        {prestations.map((prestation) => (
                          <Link
                            key={prestation.href}
                            href={prestation.href}
                            className="text-sm text-muted-foreground transition-colors hover:text-primary"
                            onClick={() => {
                              setIsMenuOpen(false);
                              setIsPrestationsOpen(false);
                            }}
                          >
                            {prestation.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    href="/ressources"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Ressources
                  </Link>

                  <Link
                    href="/categories"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Catégories
                  </Link>

                  <Link
                    href="/a-propos"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    À propos
                  </Link>

                  <Link
                    href="/partners"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Partenaires
                  </Link>

                  <Link
                    href="/contact"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Contact
                  </Link>

                  <Link
                    href="/profile"
                    className="block text-sm font-medium transition-colors hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Mon Profil
                  </Link>

                  <div className="pt-4 border-t">
                    {!isLoading && (
                      <>
                        {user ? (
                          <div className="space-y-2">

                            {user.isAdmin && (
                              <Link
                                href="/admin/dashboard"
                                onClick={() => setIsMenuOpen(false)}
                              >
                                <Badge className="bg-red-500 text-white hover:bg-red-600">
                                  Admin Dashboard
                                </Badge>
                              </Link>
                            )}

                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">
                                {user.username}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleLogout}
                              >
                                <LogOut className="h-4 w-4" />
                              </Button>

                              {user.isAdmin && (
                                <Link href="/admin/dashboard">
                                  <Badge className="bg-red-500 text-white hover:bg-red-600">
                                    Admin
                                  </Badge>
                                </Link>
                              )}

                              {user.isSuperAdmin && (
                                <Link href="/admin/dashboard">
                                  <Badge className="bg-red-500 text-white hover:bg-red-600">
                                    Super Admin
                                  </Badge>
                                </Link>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2">
                            <Link
                              href="/login"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              <Button variant="ghost" className="w-full justify-start">
                                <User className="mr-2 h-4 w-4" />
                                Connexion
                              </Button>
                            </Link>

                            <Link
                              href="/register"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              <Button className="w-full justify-start bg-[#071A31] hover:bg-sky-500 text-white">
                                Inscription
                              </Button>
                            </Link>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

        </div>
      </div>
    </nav>
  );
}