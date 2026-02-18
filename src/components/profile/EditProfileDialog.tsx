import React, { useState, useEffect } from "react";
import { logger } from "@/utils/logger";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ProfileField from "./ProfileField";
import { validateCPF, formatCPF, maskCPF } from "@/utils/cpfValidator";
import { useToast } from "@/hooks/use-toast";
import { formatBirthday } from "@/lib/utils";
import { 
  formatPhoneNumber, 
  unformatPhoneNumber, 
  validatePhone, 
  validateWhatsApp 
} from "@/utils/phoneValidator";

export interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: {
    name: string;
    cpf: string;
    whatsapp: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    nameChanged?: boolean;
    isVerified?: boolean;
    bio?: string;
    instagram?: string;
    relationshipStatus?: string;
    birthday?: string;
    religion?: string;
    gender?: string;
    chavePix?: string;
  };
  onProfileUpdated: () => void;
}

const EditProfileDialog: React.FC<EditProfileDialogProps> = ({
  open,
  onOpenChange,
  initialData,
  onProfileUpdated
}) => {
  const { toast } = useToast();
  const [name, setName] = useState(initialData.name);
  const [cpf, setCpf] = useState(initialData.cpf);
  const [originalCpf, setOriginalCpf] = useState("");
  const [whatsapp, setWhatsapp] = useState(initialData.whatsapp);
  const [city, setCity] = useState(initialData.city);
  const [neighborhood, setNeighborhood] = useState(initialData.neighborhood);
  const [street, setStreet] = useState(initialData.street);
  const [number, setNumber] = useState(initialData.number);
  const [nameChanged, setNameChanged] = useState(initialData.nameChanged || false);
  const [isVerified, setIsVerified] = useState(initialData.isVerified || false);
  
  const [bio, setBio] = useState(initialData.bio || "");
  const [instagram, setInstagram] = useState(initialData.instagram || "");
  const [relationshipStatus, setRelationshipStatus] = useState(initialData.relationshipStatus || "");
  const [birthday, setBirthday] = useState(initialData.birthday || "");
  const [religion, setReligion] = useState(initialData.religion || "");
  const [gender, setGender] = useState(initialData.gender || "");
  const [chavePix, setChavePix] = useState(initialData.chavePix || "");
  const [tipoChavePix, setTipoChavePix] = useState("email");
  
  const [loading, setLoading] = useState(false);
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [bioError, setBioError] = useState<string | null>(null);
  const [birthdayError, setBirthdayError] = useState<string | null>(null);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(initialData.name);
      setCpf(initialData.cpf);
      setOriginalCpf(initialData.cpf);
      // Formatar telefones ao carregar
      setWhatsapp(initialData.whatsapp ? formatPhoneNumber(initialData.whatsapp) : "");
      setCity(initialData.city);
      setNeighborhood(initialData.neighborhood);
      setStreet(initialData.street);
      setNumber(initialData.number);
      setNameChanged(initialData.nameChanged || false);
      setIsVerified(initialData.isVerified || false);
      setCpfError(null);
      
      setBio(initialData.bio || "");
      setInstagram(initialData.instagram || "");
      setRelationshipStatus(initialData.relationshipStatus || "");
      setBirthday(initialData.birthday || "");
      setReligion(initialData.religion || "");
      setGender(initialData.gender || "");
      setChavePix(initialData.chavePix || "");
      setBioError(null);
      setBirthdayError(null);
      setWhatsappError(null);
    }
  }, [initialData, open]);
  
  const validateCpfField = (value: string): string | null => {
    if (!value.trim()) {
      return null;
    }
    
    if (!validateCPF(value)) {
      return "CPF inválido. Por favor, insira um CPF válido";
    }
    
    return null;
  };
  
  const handleCpfChange = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, "");
    const formattedValue = formatCPF(numericValue);
    setCpf(formattedValue);
    
    setCpfError(null);
  };
  
  const handleCpfBlur = () => {
    const error = validateCpfField(cpf);
    setCpfError(error);
  };
  
  const validateBio = (value: string): string | null => {
    if (value && value.length > 200) {
      return `Biografia muito longa: ${value.length}/200 caracteres`;
    }
    return null;
  };
  
  const handleBioChange = (value: string) => {
    setBio(value);
    const error = validateBio(value);
    setBioError(error);
  };

  const handleBirthdayChange = (value: string) => {
    const formattedValue = formatBirthday(value);
    setBirthday(formattedValue);
    setBirthdayError(null);
  };
  
  const validateBirthday = (value: string): string | null => {
    if (!value) return null;
    
    if (value.length === 10) {
      const parts = value.split('/');
      if (parts.length !== 3) return "Formato inválido. Use DD/MM/AAAA";
      
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);
      
      if (isNaN(day) || isNaN(month) || isNaN(year)) return "Data inválida";
      if (day < 1 || day > 31) return "Dia inválido";
      if (month < 1 || month > 12) return "Mês inválido";
      if (year < 1900 || year > new Date().getFullYear()) return "Ano inválido";
      
      if ((month === 4 || month === 6 || month === 9 || month === 11) && day > 30) {
        return "Este mês tem no máximo 30 dias";
      }
      if (month === 2) {
        const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
        if (day > (isLeapYear ? 29 : 28)) {
          return `Fevereiro tem no máximo ${isLeapYear ? 29 : 28} dias em ${year}`;
        }
      }
    } else if (value.length > 0) {
      return "Formato incompleto. Use DD/MM/AAAA";
    }
    
    return null;
  };
  
  const handleBirthdayBlur = () => {
    const error = validateBirthday(birthday);
    setBirthdayError(error);
  };

  const handleWhatsAppChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setWhatsapp(formatted);
    setWhatsappError(null);
  };

  const handleWhatsAppBlur = () => {
    if (whatsapp.trim()) {
      const error = validateWhatsApp(whatsapp);
      setWhatsappError(error);
    }
  };

  const isCpfValid = !!originalCpf && validateCPF(originalCpf);
  
  const isCpfReadOnly = isVerified || isCpfValid;
  
  const shouldMaskCpf = isCpfValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !whatsapp.trim() || 
        !city.trim() || !neighborhood.trim() || !street.trim() || !number.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Todos os campos marcados com * são obrigatórios.",
        variant: "destructive",
      });
      return;
    }
    
    // Validar WhatsApp
    if (whatsapp.trim()) {
      const error = validateWhatsApp(whatsapp);
      if (error) {
        setWhatsappError(error);
        toast({
          title: "WhatsApp inválido",
          description: error,
          variant: "destructive",
        });
        return;
      }
    }
    
    if (cpf && !isCpfReadOnly) {
      const cpfError = validateCpfField(cpf);
      if (cpfError) {
        setCpfError(cpfError);
        toast({
          title: "CPF inválido",
          description: cpfError,
          variant: "destructive",
        });
        return;
      }
    }
    
    if (bio) {
      const bioError = validateBio(bio);
      if (bioError) {
        setBioError(bioError);
        toast({
          title: "Erro na biografia",
          description: bioError,
          variant: "destructive",
        });
        return;
      }
    }
    
    if (birthday) {
      const birthdayError = validateBirthday(birthday);
      if (birthdayError) {
        setBirthdayError(birthdayError);
        toast({
          title: "Data de aniversário inválida",
          description: birthdayError,
          variant: "destructive",
        });
        return;
      }
    }
    
    setLoading(true);
    
    try {
      const updatedData = {
        name,
        cpf,
        whatsapp: unformatPhoneNumber(whatsapp),
        city,
        neighborhood,
        street,
        number,
        bio,
        instagram,
        relationshipStatus,
        birthday,
        religion,
        gender,
        chavePix
      };
      
      onProfileUpdated();
      
      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram atualizadas com sucesso.",
      });
    } catch (error) {
      logger.error("Error updating profile:", error);
      toast({
        title: "Erro ao atualizar perfil",
        description: "Não foi possível atualizar seu perfil. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Perfil</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Dados Pessoais</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="name" className="text-sm font-medium">Nome <span className="text-red-500">*</span></label>
              {(nameChanged || isVerified) ? (
                <input
                  id="name"
                  type="text"
                  value={name}
                  readOnly
                  className="w-full px-3 py-2 border rounded-md bg-gray-100 cursor-not-allowed"
                />
              ) : (
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                  className="w-full px-3 py-2 border rounded-md pointer-events-auto cursor-text"
                  autoComplete="name"
                  tabIndex={0}
                  required
                />
              )}
              {isVerified ? (
                <p className="text-xs text-orange-600">
                  Usuários verificados não podem alterar o nome.
                </p>
              ) : nameChanged && (
                <p className="text-xs text-orange-600">
                  Você já alterou seu nome anteriormente. Não é possível alterá-lo novamente.
                </p>
              )}
            </div>
            
            <ProfileField
              id="cpf"
              label="CPF"
              value={cpf}
              onChange={handleCpfChange}
              onBlur={handleCpfBlur}
              placeholder="000.000.000-00"
              required={false}
              readOnly={isCpfReadOnly}
              masked={shouldMaskCpf}
              maskedValue={shouldMaskCpf ? maskCPF(cpf) : undefined}
              validate={validateCpfField}
            />
            
            <ProfileField
              id="whatsapp"
              label="WhatsApp"
              value={whatsapp}
              onChange={handleWhatsAppChange}
              onBlur={handleWhatsAppBlur}
              placeholder="(00) 00000-0000"
              required
              validate={validateWhatsApp}
            />
            
            <div className="space-y-1 md:col-span-2">
              <label htmlFor="bio-dialog" className="text-sm font-medium">Biografia <span className="text-xs text-muted-foreground">(máx. 200 caracteres)</span></label>
              <textarea
                id="bio-dialog"
                value={bio}
                onChange={(e) => handleBioChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                  }
                }}
                maxLength={200}
                placeholder="Conte um pouco sobre você..."
                autoComplete="off"
                tabIndex={0}
                className={`w-full px-3 py-2 border rounded-md min-h-[100px] resize-none pointer-events-auto cursor-text ${bioError ? "border-red-500" : ""}`}
              />
              {bioError && <p className="text-sm text-red-500">{bioError}</p>}
              <p className="text-xs text-right text-muted-foreground">{bio.length}/200</p>
            </div>
            
            <ProfileField
              id="instagram-dialog"
              label="Instagram"
              value={instagram}
              onChange={setInstagram}
              placeholder="@seuperfil"
            />
            
            <ProfileField
              id="relationshipStatus-dialog"
              label="Status de Relacionamento"
              value={relationshipStatus}
              onChange={setRelationshipStatus}
              placeholder="Solteiro(a), namorando, casado(a), etc."
            />
            
            <div className="space-y-1">
              <label htmlFor="birthday-dialog" className="text-sm font-medium">Data de Aniversário</label>
              <input
                id="birthday-dialog"
                type="text"
                inputMode="numeric"
                value={birthday}
                onChange={(e) => handleBirthdayChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                onBlur={handleBirthdayBlur}
                placeholder="DD/MM/AAAA"
                maxLength={10}
                autoComplete="bday"
                tabIndex={0}
                className={`w-full px-3 py-2 border rounded-md pointer-events-auto cursor-text ${birthdayError ? "border-red-500" : ""}`}
              />
              {birthdayError && <p className="text-sm text-red-500">{birthdayError}</p>}
            </div>
            
            <ProfileField
              id="religion-dialog"
              label="Religião"
              value={religion}
              onChange={setReligion}
              placeholder="Digite sua religião..."
            />
            
            <ProfileField
              id="gender-dialog"
              label="Sexo"
              value={gender}
              onChange={setGender}
              placeholder="Digite seu sexo..."
            />
          </div>
          
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-6">Chave PIX para recebimentos</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="tipoChavePix" className="text-sm font-medium">Tipo de Chave PIX</label>
              <select
                id="tipoChavePix"
                value={tipoChavePix}
                onChange={(e) => setTipoChavePix(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-background"
              >
                <option value="email">Email</option>
                <option value="cpf">CPF</option>
                <option value="telefone">Telefone</option>
                <option value="aleatoria">Chave Aleatória</option>
              </select>
            </div>
            
            <ProfileField
              id="chavePix"
              label="Chave PIX"
              value={chavePix}
              onChange={setChavePix}
              placeholder={
                tipoChavePix === "email" ? "seu@email.com" :
                tipoChavePix === "cpf" ? "000.000.000-00" :
                tipoChavePix === "telefone" ? "(00) 00000-0000" :
                "Digite sua chave aleatória"
              }
            />
          </div>
          
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-6">Endereço</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <ProfileField
              id="city"
              label="Cidade"
              value={city}
              onChange={setCity}
              placeholder="Sua cidade"
              required
              validate={(value) => value.trim() ? null : "Cidade é obrigatória"}
            />
            
            <ProfileField
              id="neighborhood"
              label="Bairro"
              value={neighborhood}
              onChange={setNeighborhood}
              placeholder="Seu bairro"
              required
              validate={(value) => value.trim() ? null : "Bairro é obrigatório"}
            />
            
            <ProfileField
              id="street"
              label="Rua"
              value={street}
              onChange={setStreet}
              placeholder="Nome da rua"
              required
              validate={(value) => value.trim() ? null : "Rua é obrigatória"}
            />
            
            <ProfileField
              id="number"
              label="Número"
              value={number}
              onChange={setNumber}
              placeholder="Número"
              required
              validate={(value) => value.trim() ? null : "Número é obrigatório"}
            />
          </div>
          
          <DialogFooter className="mt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileDialog;
