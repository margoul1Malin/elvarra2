"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Menu,
  Plus,
  Edit,
  Trash2,
  Eye,
  Shield,
  User,
  Mail,
  Calendar,
  Filter,
  MoreHorizontal,
  Crown
} from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";

interface User {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  createdAt: Date;
  articleCount: number;
  commentCount: number;
}

export default function UsersPage() {
  const [, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  const [filters, setFilters] = useState({
    search: "",
    role: "all" // all, admin, user
  });
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && (!user || !(user as any).isSuperAdmin)) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.log('🔍 Debug - Utilisateur connecté:', user);
      console.log('🔍 Debug - isSuperAdmin:', user ? (user as any).isSuperAdmin : 'Pas d\'utilisateur'); // eslint-disable-line @typescript-eslint/no-explicit-any
      router.push("/admin/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    // Attendre que l'authentification soit complètement chargée
    if (!authLoading && user && (user as any).isSuperAdmin) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.log('✅ Utilisateur super admin détecté, chargement des utilisateurs...');
      loadUsers();
    } else if (!authLoading && user && !(user as any).isSuperAdmin) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.log('❌ Utilisateur non super admin');
    } else if (authLoading) {
      console.log('⏳ Chargement de l\'authentification...');
    } else if (!user) {
      console.log('❌ Aucun utilisateur connecté');
    }
  }, [user, authLoading, pagination.page, filters]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        search: filters.search,
        role: filters.role
      });

      const response = await fetch(`/api/admin/users?${params}`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des utilisateurs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE"
      });

      if (response.ok) {
        loadUsers();
      } else {
        const data = await response.json();
        alert(data.error || "Erreur lors de la suppression de l'utilisateur");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la suppression de l'utilisateur");
    }
  };

  const toggleAdminStatus = async (userId: string, currentStatus: boolean) => {
    const action = currentStatus ? "révoquer les droits admin" : "accorder les droits admin";
    if (!confirm(`Êtes-vous sûr de vouloir ${action} de cet utilisateur ?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}/toggle-admin`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isAdmin: !currentStatus }),
      });

      if (response.ok) {
        loadUsers();
      } else {
        const data = await response.json();
        alert(data.error || "Erreur lors de la modification des droits");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la modification des droits");
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user || !(user as any).isSuperAdmin) { // eslint-disable-line @typescript-eslint/no-explicit-any
    return null;
  }

  // Badge de rôle partagé entre tableau et cartes
  const renderRole = (userItem: User) =>
    userItem.isSuperAdmin ? (
      <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
        <Crown className="mr-1 h-3 w-3" />
        Super Admin
      </Badge>
    ) : userItem.isAdmin ? (
      <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">
        <Shield className="mr-1 h-3 w-3" />
        Admin
      </Badge>
    ) : (
      <Badge variant="outline">
        <User className="mr-1 h-3 w-3" />
        Utilisateur
      </Badge>
    );

  // Menu d'actions partagé entre tableau et cartes
  const renderActions = (userItem: User) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Actions pour ${userItem.username}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => router.push(`/admin/dashboard/users/${userItem.id}`)}>
          <Eye className="mr-2 h-4 w-4" />
          Voir le profil
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(`/admin/dashboard/users/${userItem.id}/edit`)}>
          <Edit className="mr-2 h-4 w-4" />
          Modifier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => toggleAdminStatus(userItem.id, userItem.isAdmin)}
          className={userItem.isAdmin ? "text-orange-600" : "text-purple-600"}
        >
          <Shield className="mr-2 h-4 w-4" />
          {userItem.isAdmin ? "Révoquer admin" : "Promouvoir admin"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleDeleteUser(userItem.id)}
          className="text-red-600"
          disabled={userItem.id === user.id}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Supprimer
          {userItem.id === user.id && (
            <span className="ml-2 text-xs">(vous-même)</span>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="flex h-screen bg-background">

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex h-[60px] shrink-0 items-center gap-4 border-b bg-background px-4 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon">
              <Mail className="h-4 w-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/avatars/01.png" alt={user.username} />
                    <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.username}</p>
                    <p className="break-all text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profil</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Shield className="mr-2 h-4 w-4" />
                  <span>Paramètres</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-4 sm:p-6">
            <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-2xl font-bold sm:text-3xl">Utilisateurs</h1>
                <p className="text-muted-foreground">
                  Gérez les utilisateurs de votre plateforme
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => router.push("/admin/dashboard/admins")}
                >
                  <Crown className="mr-2 h-4 w-4" />
                  Administrateurs
                </Button>
                <Button
                  className="w-full sm:w-auto"
                  onClick={() => router.push("/admin/dashboard/users/new")}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nouvel utilisateur
                </Button>
              </div>
            </div>

            {/* Filtres */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filtres
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Recherche</label>
                    <Input
                      placeholder="Rechercher par nom ou email..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Rôle</label>
                    <select
                      value={filters.role}
                      onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    >
                      <option value="all">Tous les utilisateurs</option>
                      <option value="admin">Administrateurs uniquement</option>
                      <option value="user">Utilisateurs uniquement</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Liste des utilisateurs */}
            <Card>
              <CardHeader>
                <CardTitle>Liste des utilisateurs</CardTitle>
                <CardDescription>
                  {pagination.total} utilisateur{pagination.total > 1 ? 's' : ''} au total
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                {/* Mobile : cartes */}
                <div className="space-y-3 md:hidden">
                  {users.map((userItem) => (
                    <div key={userItem.id} className="rounded-lg border p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar className="h-10 w-10 shrink-0">
                            <AvatarImage src={`/avatars/${userItem.username.charAt(0).toLowerCase()}.png`} />
                            <AvatarFallback>{userItem.username.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{userItem.username}</div>
                            <div className="break-all text-xs text-muted-foreground">ID: {userItem.id}</div>
                          </div>
                        </div>
                        <div className="-mr-2 -mt-1 shrink-0">{renderActions(userItem)}</div>
                      </div>

                      <div className="mt-3 flex items-start gap-2 text-sm">
                        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 break-all">{userItem.email}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                        {renderRole(userItem)}
                        <span className="text-sm text-muted-foreground">
                          {userItem.articleCount} article{userItem.articleCount > 1 ? 's' : ''} ·{' '}
                          {userItem.commentCount} commentaire{userItem.commentCount > 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4 shrink-0" />
                        Inscrit le {new Date(userItem.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablette / desktop : tableau */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Utilisateur</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Rôle</TableHead>
                        <TableHead>Activité</TableHead>
                        <TableHead>Date d&apos;inscription</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((userItem) => (
                        <TableRow key={userItem.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={`/avatars/${userItem.username.charAt(0).toLowerCase()}.png`} />
                                <AvatarFallback>{userItem.username.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{userItem.username}</div>
                                <div className="text-sm text-muted-foreground">ID: {userItem.id}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              {userItem.email}
                            </div>
                          </TableCell>
                          <TableCell>{renderRole(userItem)}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{userItem.articleCount} article{userItem.articleCount > 1 ? 's' : ''}</div>
                              <div>{userItem.commentCount} commentaire{userItem.commentCount > 1 ? 's' : ''}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              {new Date(userItem.createdAt).toLocaleDateString('fr-FR')}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {renderActions(userItem)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-muted-foreground">
                      Page {pagination.page} sur {pagination.pages}
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:flex">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page === 1}
                        onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                      >
                        Précédent
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page === pagination.pages}
                        onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                      >
                        Suivant
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}