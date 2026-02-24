import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import type { Client, Address } from '../backend';

interface ClientFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    fullName: string;
    companyName: string;
    email: string;
    phone: string;
    billingAddress: Address;
    taxId: string;
  }) => Promise<void>;
  initialData?: Client | null;
  isLoading?: boolean;
}

const emptyAddress: Address = { street: '', city: '', state: '', zip: '', country: '' };

export function ClientForm({ open, onClose, onSubmit, initialData, isLoading }: ClientFormProps) {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [taxId, setTaxId] = useState('');
  const [address, setAddress] = useState<Address>(emptyAddress);

  useEffect(() => {
    if (initialData) {
      setFullName(initialData.fullName);
      setCompanyName(initialData.companyName);
      setEmail(initialData.email);
      setPhone(initialData.phone);
      setTaxId(initialData.taxId);
      setAddress(initialData.billingAddress);
    } else {
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setTaxId('');
      setAddress(emptyAddress);
    }
  }, [initialData, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({ fullName, companyName, email, phone, billingAddress: address, taxId });
  };

  const updateAddress = (field: keyof Address, value: string) => {
    setAddress(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {initialData ? 'Edit Client' : 'Add New Client'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="John Smith"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="taxId">Tax ID / EIN</Label>
            <Input
              id="taxId"
              value={taxId}
              onChange={e => setTaxId(e.target.value)}
              placeholder="XX-XXXXXXX"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground">Billing Address</Label>
            <Input
              value={address.street}
              onChange={e => updateAddress('street', e.target.value)}
              placeholder="Street address"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                value={address.city}
                onChange={e => updateAddress('city', e.target.value)}
                placeholder="City"
              />
              <Input
                value={address.state}
                onChange={e => updateAddress('state', e.target.value)}
                placeholder="State"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                value={address.zip}
                onChange={e => updateAddress('zip', e.target.value)}
                placeholder="ZIP Code"
              />
              <Input
                value={address.country}
                onChange={e => updateAddress('country', e.target.value)}
                placeholder="Country"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground">
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {initialData ? 'Save Changes' : 'Add Client'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
