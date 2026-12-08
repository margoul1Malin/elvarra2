"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
  user?: {
    username: string;
  };
  replies: Reply[];
}

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  userId: string;
}

export default function ContactsPage() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/admin/login");
      } else if (!user.isAdmin && !user.isSuperAdmin) {
        router.push("/");
      } else {
        fetchContacts();
      }
    }
  }, [user, authLoading, router]);

  const fetchContacts = async () => {
    try {
      const response = await fetch("/api/admin/contacts");
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Erreur lors du chargement des contacts:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });

        // Afficher une notification d'erreur à l'utilisateur
        if (errorData.error) {
          console.error("Détails de l'erreur:", errorData.error);
        }
      }
    } catch (error) {
      console.error("Erreur réseau:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (contactId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/contacts/${contactId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setContacts(prev =>
          prev.map(contact =>
            contact.id === contactId
              ? { ...contact, status: newStatus as Contact['status'] }
              : contact
          )
        );
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du statut:", error);
    }
  };

  const handleReply = async () => {
    if (!selectedContact || !replyContent.trim()) return;

    setSendingReply(true);
    try {
      const response = await fetch(`/api/admin/contacts/${selectedContact.id}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: replyContent }),
      });

      if (response.ok) {
        const newReply = await response.json();
        setContacts(prev =>
          prev.map(contact =>
            contact.id === selectedContact.id
              ? { ...contact, replies: [...contact.replies, newReply.reply] }
              : contact
          )
        );
        setReplyContent("");
        setSelectedContact(null);
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi de la réponse:", error);
    } finally {
      setSendingReply(false);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING": return "En attente";
      case "IN_PROGRESS": return "En cours";
      case "RESOLVED": return "Résolu";
      case "CLOSED": return "Fermé";
      default: return status;
    }
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch =
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.subject.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || contact.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Version à jour du contact ouvert dans le panneau latéral
  const current = selectedContact
    ? contacts.find(c => c.id === selectedContact.id) ?? selectedContact
    : null;

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  const statusSelect = (contact: Contact, className?: string) => (
    <Select
      value={contact.status}
      onValueChange={(value) => handleStatusChange(contact.id, value)}
    >
      <SelectTrigger className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="PENDING">En attente</SelectItem>
        <SelectItem value="IN_PROGRESS">En cours</SelectItem>
        <SelectItem value="RESOLVED">Résolu</SelectItem>
        <SelectItem value="CLOSED">Fermé</SelectItem>
      </SelectContent>
    </Select>
  );

  const repliesBadge = (contact: Contact) => (
    <Badge variant="outline">
      {contact.replies.length} réponse{contact.replies.length > 1 ? 's' : ''}
    </Badge>
  );

  return (
    <div className="flex h-screen">
      <div className="min-w-0 flex-1 overflow-auto">
        <div className="container mx-auto p-4 sm:p-6">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold sm:text-3xl">Gestion des contacts</h1>
              <p className="text-muted-foreground">Gérez les demandes de contact des utilisateurs</p>
            </div>
            <Button variant="outline" className="w-full sm:w-auto" onClick={logout}>
              Déconnexion
            </Button>
          </div>

          {/* Filtres */}
          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-2 block">Rechercher</label>
                  <Input
                    placeholder="Nom, email ou sujet..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Statut</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="PENDING">En attente</SelectItem>
                      <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                      <SelectItem value="RESOLVED">Résolu</SelectItem>
                      <SelectItem value="CLOSED">Fermé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des contacts */}
          <Card>
            <CardHeader>
              <CardTitle>
                Contacts ({filteredContacts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              {/* Mobile : cartes */}
              <div className="space-y-3 md:hidden">
                {filteredContacts.map((contact) => (
                  <div key={contact.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-medium">{contact.name}</p>
                        {contact.user && (
                          <p className="text-sm text-muted-foreground">
                            @{contact.user.username}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {new Date(contact.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>

                    <p className="mt-3 break-words text-sm font-medium">{contact.subject}</p>
                    <p className="mt-1 line-clamp-2 break-words text-sm text-muted-foreground">
                      {contact.message}
                    </p>
                    <p className="mt-2 break-all text-xs text-muted-foreground">{contact.email}</p>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      {repliesBadge(contact)}
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {statusSelect(contact, "w-full")}
                      <Button
                        variant="outline"
                        onClick={() => setSelectedContact(contact)}
                      >
                        Voir détails
                      </Button>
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
                      <TableHead>Sujet</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Réponses</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{contact.name}</p>
                            {contact.user && (
                              <p className="text-sm text-muted-foreground">
                                @{contact.user.username}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <p className="font-medium">{contact.subject}</p>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {contact.message}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>
                          {new Date(contact.createdAt).toLocaleDateString('fr-FR')}
                        </TableCell>
                        <TableCell>{statusSelect(contact, "w-32")}</TableCell>
                        <TableCell>{repliesBadge(contact)}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedContact(contact)}
                          >
                            Voir détails
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {filteredContacts.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Aucun contact trouvé</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Panneau de détails unique (commun au tableau et aux cartes) */}
      <Sheet
        open={!!current}
        onOpenChange={(open) => {
          if (!open) setSelectedContact(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto p-4 sm:max-w-2xl sm:p-6">
          {current && (
            <>
              <SheetHeader className="mb-4 sm:mb-6">
                <SheetTitle>Détails du contact</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 sm:space-y-6">
                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-3 text-lg">Informations</h3>
                  <div className="grid gap-3 text-sm">
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="font-medium text-muted-foreground">Nom:</span>
                      <span className="break-words sm:text-right">{current.name}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="font-medium text-muted-foreground">Email:</span>
                      <span className="break-all sm:text-right">{current.email}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="font-medium text-muted-foreground">Sujet:</span>
                      <span className="break-words sm:text-right">{current.subject}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                      <span className="font-medium text-muted-foreground">Date:</span>
                      <span>{new Date(current.createdAt).toLocaleString('fr-FR')}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-muted-foreground">Statut:</span>
                      <Badge variant="outline">{getStatusText(current.status)}</Badge>
                    </div>
                  </div>
                </div>

                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-3 text-lg">Message</h3>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{current.message}</p>
                  </div>
                </div>

                {current.replies.length > 0 && (
                  <div className="bg-card border rounded-lg p-4">
                    <h3 className="font-semibold mb-3 text-lg">Réponses ({current.replies.length})</h3>
                    <div className="space-y-4">
                      {current.replies.map((reply) => (
                        <div key={reply.id} className="bg-muted p-4 rounded-lg border-l-4 border-primary">
                          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 shrink-0 bg-primary rounded-full flex items-center justify-center">
                                <span className="text-primary-foreground text-xs font-medium">
                                  {reply.userId ? 'U' : 'A'}
                                </span>
                              </div>
                              <p className="font-medium text-sm">
                                {reply.userId ? `Utilisateur ${reply.userId.slice(-4)}` : 'Anonyme'}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {new Date(reply.createdAt).toLocaleString('fr-FR')}
                            </p>
                          </div>
                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{reply.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-3 text-lg">Répondre</h3>
                  <Textarea
                    placeholder="Votre réponse..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    rows={5}
                    className="mb-4"
                  />
                  <Button
                    onClick={handleReply}
                    disabled={sendingReply || !replyContent.trim()}
                    className="w-full"
                  >
                    {sendingReply ? "Envoi..." : "Envoyer la réponse"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}