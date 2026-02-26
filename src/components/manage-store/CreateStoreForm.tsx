import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Store, Loader2 } from 'lucide-react';
import CityMultiSelect from '@/components/auth/CityMultiSelect';

const CATEGORIES = [
  'Alimentação',
  'Beleza e Estética',
  'Comércio',
  'Educação',
  'Eletrônicos',
  'Farmácia',
  'Moda e Vestuário',
  'Pets',
  'Saúde',
  'Serviços',
  'Supermercado',
  'Outro',
];

interface CreateStoreFormProps {
  onSubmit: (data: any) => Promise<boolean>;
  saving: boolean;
}

const CreateStoreForm: React.FC<CreateStoreFormProps> = ({ onSubmit, saving }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [addressStreet, setAddressStreet] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [addressNeighborhood, setAddressNeighborhood] = useState('');
  const [addressCity, setAddressCity] = useState('');
  const [addressState, setAddressState] = useState('');
  const [addressZip, setAddressZip] = useState('');
  const [delivery, setDelivery] = useState(false);
  const [takeout, setTakeout] = useState(false);
  const [acceptsCard, setAcceptsCard] = useState(true);
  const [acceptsPix, setAcceptsPix] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category || selectedCities.length === 0) return;

    await onSubmit({
      name: name.trim(),
      category,
      description: description.trim() || null,
      phone: phone.trim() || null,
      whatsapp: whatsapp.trim() || null,
      address_street: addressStreet.trim() || null,
      address_number: addressNumber.trim() || null,
      address_neighborhood: addressNeighborhood.trim() || null,
      city: selectedCities,
      address_city: addressCity.trim() || null,
      address_state: addressState.trim() || null,
      address_zip: addressZip.trim() || null,
      delivery,
      takeout,
      accepts_card: acceptsCard,
      accepts_pix: acceptsPix,
      is_open: true,
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6">
      <div className="flex flex-col items-center text-center mb-6">
        <Store className="w-12 h-12 text-primary mb-3" />
        <h2 className="text-xl font-semibold text-foreground">Crie sua loja</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Preencha as informações abaixo para cadastrar sua loja no Divulga Caratinga.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nome e Categoria */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Informações básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="name">Nome da loja *</Label>
              <Input
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Padaria do João"
                required
                maxLength={100}
              />
            </div>
            <div>
              <Label htmlFor="category">Categoria *</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
            </Select>
            </div>
            <CityMultiSelect
              value={selectedCities}
              onChange={setSelectedCities}
              error={selectedCities.length === 0}
              maxSelection={1}
            />
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Descreva sua loja..."
                rows={3}
                maxLength={500}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contato */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Contato</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="(00) 0000-0000"
              />
            </div>
            <div>
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <Input
                id="whatsapp"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </div>
          </CardContent>
        </Card>

        {/* Endereço */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Endereço do Comércio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor="street">Rua</Label>
                <Input id="street" value={addressStreet} onChange={e => setAddressStreet(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="number">Nº</Label>
                <Input id="number" value={addressNumber} onChange={e => setAddressNumber(e.target.value)} />
              </div>
            </div>
            <div>
              <Label htmlFor="neighborhood">Bairro</Label>
              <Input id="neighborhood" value={addressNeighborhood} onChange={e => setAddressNeighborhood(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="city">Cidade</Label>
                <Input id="city" value={addressCity} onChange={e => setAddressCity(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="state">Estado</Label>
                <Input id="state" value={addressState} onChange={e => setAddressState(e.target.value)} placeholder="MG" maxLength={2} />
              </div>
            </div>
            <div>
              <Label htmlFor="zip">CEP</Label>
              <Input id="zip" value={addressZip} onChange={e => setAddressZip(e.target.value)} placeholder="00000-000" />
            </div>
          </CardContent>
        </Card>

        {/* Opções */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Opções</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="delivery">Delivery</Label>
              <Switch id="delivery" checked={delivery} onCheckedChange={setDelivery} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="takeout">Retirada no local</Label>
              <Switch id="takeout" checked={takeout} onCheckedChange={setTakeout} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="card">Aceita cartão</Label>
              <Switch id="card" checked={acceptsCard} onCheckedChange={setAcceptsCard} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="pix">Aceita PIX</Label>
              <Switch id="pix" checked={acceptsPix} onCheckedChange={setAcceptsPix} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" size="lg" disabled={saving || !name.trim() || !category || selectedCities.length === 0}>
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Criando loja...
            </>
          ) : (
            'Criar minha loja'
          )}
        </Button>
      </form>
    </div>
  );
};

export default CreateStoreForm;
