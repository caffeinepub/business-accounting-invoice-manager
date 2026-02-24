import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, Edit2, Trash2, Users, Mail, Phone, Building2 } from 'lucide-react';
import { ClientForm } from '@/components/ClientForm';
import { useCreateClient } from '@/hooks/useQueries';
import { getAllClients, addClient, updateClientLocal, deleteClientLocal } from '@/lib/store';
import type { Client, Address } from '../backend';
import { toast } from 'sonner';

export function Clients() {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const createClient = useCreateClient();

  const clients = getAllClients();

  const filtered = useMemo(() => {
    if (!search.trim()) return clients;
    const q = search.toLowerCase();
    return clients.filter(c =>
      c.fullName.toLowerCase().includes(q) ||
      c.companyName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const handleSubmit = async (data: {
    fullName: string;
    companyName: string;
    email: string;
    phone: string;
    billingAddress: Address;
    taxId: string;
  }) => {
    if (editingClient) {
      // Update locally
      updateClientLocal(editingClient.id, data);
      toast.success('Client updated successfully');
      refresh();
    } else {
      // Create via backend
      const id = await createClient.mutateAsync(data);
      const newClient: Client = {
        id,
        ...data,
      };
      addClient(newClient);
      toast.success('Client added successfully');
      refresh();
    }
    setFormOpen(false);
    setEditingClient(null);
  };

  const handleDelete = () => {
    if (deletingId === null) return;
    deleteClientLocal(deletingId);
    toast.success('Client deleted');
    setDeletingId(null);
    refresh();
  };

  const openEdit = (client: Client) => {
    setEditingClient(client);
    setFormOpen(true);
  };

  const openAdd = () => {
    setEditingClient(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Clients</h1>
          <p className="text-muted-foreground mt-1">Manage your client database</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus size={16} />
          Add Client
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, company, or email..."
          className="pl-9"
        />
      </div>

      {/* Stats */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Users size={14} />
        <span>{filtered.length} client{filtered.length !== 1 ? 's' : ''}</span>
        {search && <span className="text-xs">(filtered from {clients.length})</span>}
      </div>

      {/* Client Grid */}
      {filtered.length === 0 ? (
        <Card className="shadow-card">
          <CardContent className="py-16 text-center">
            <Users size={48} className="mx-auto mb-4 text-muted-foreground/30" />
            <p className="font-semibold text-foreground">
              {search ? 'No clients match your search' : 'No clients yet'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search ? 'Try a different search term' : 'Add your first client to get started'}
            </p>
            {!search && (
              <Button onClick={openAdd} className="mt-4 gap-2">
                <Plus size={16} /> Add Client
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(client => (
            <Card key={client.id.toString()} className="shadow-card hover:shadow-card-hover transition-shadow border-border group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-primary">
                        {client.fullName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground leading-tight">{client.fullName}</p>
                      {client.companyName && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Building2 size={10} /> {client.companyName}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(client)}>
                      <Edit2 size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => setDeletingId(client.id)}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail size={12} className="shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                  {client.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone size={12} className="shrink-0" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.billingAddress.city && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="text-xs">📍</span>
                      <span className="text-xs">
                        {client.billingAddress.city}, {client.billingAddress.state} {client.billingAddress.country}
                      </span>
                    </div>
                  )}
                </div>

                {client.taxId && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <Badge variant="outline" className="text-xs font-mono">
                      Tax ID: {client.taxId}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Client Form Modal */}
      <ClientForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingClient(null); }}
        onSubmit={handleSubmit}
        initialData={editingClient}
        isLoading={createClient.isPending}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deletingId !== null} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Client</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this client? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
