import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { validateCPF } from "@/utils/cpfValidator";
import { formatBirthday } from "@/lib/utils";
import { logger } from "@/utils/logger";

export const useProfileEditActions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [originalCpf, setOriginalCpf] = useState(""); 
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [nameChanged, setNameChanged] = useState(false);
  
  const [bio, setBio] = useState("");
  const [instagram, setInstagram] = useState("");
  const [relationshipStatus, setRelationshipStatus] = useState("");
  const [birthday, setBirthday] = useState("");
  const [religion, setReligion] = useState("");
  const [gender, setGender] = useState("");
  
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editCpf, setEditCpf] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editNeighborhood, setEditNeighborhood] = useState("");
  const [editStreet, setEditStreet] = useState("");
  const [editNumber, setEditNumber] = useState("");
  
  const [editBio, setEditBio] = useState("");
  const [editInstagram, setEditInstagram] = useState("");
  const [editRelationshipStatus, setEditRelationshipStatus] = useState("");
  const [editBirthday, setEditBirthday] = useState("");
  const [editReligion, setEditReligion] = useState("");
  const [editGender, setEditGender] = useState("");
  const [editChavePix, setEditChavePix] = useState("");
  const [editTipoChavePix, setEditTipoChavePix] = useState("email");
  
  const [birthdayError, setBirthdayError] = useState<string | null>(null);

  const handleEditProfile = () => {
    setEditName(name);
    setEditCpf(cpf);
    setEditPhone(phone);
    setEditWhatsapp(whatsapp);
    setEditCity(city);
    setEditNeighborhood(neighborhood);
    setEditStreet(street);
    setEditNumber(number);
    
    setEditBio(bio);
    setEditInstagram(instagram);
    setEditRelationshipStatus(relationshipStatus);
    setEditBirthday(birthday);
    setEditReligion(religion);
    setEditGender(gender);
    
    setBirthdayError(null);
    
    setEditDialogOpen(true);
  };
  
  const handleBirthdayChange = (value: string) => {
    const formattedValue = formatBirthday(value);
    setEditBirthday(formattedValue);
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

  const saveProfileChanges = async () => {
    if (!user) {
      toast({
        title: "Erro de autenticação",
        description: "Você precisa estar logado para editar seu perfil.",
        variant: "destructive",
      });
      return;
    }
    
    if (!editName.trim() || !editPhone.trim() || !editWhatsapp.trim() || 
        !editCity.trim() || !editNeighborhood.trim() || !editStreet.trim() || !editNumber.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Todos os campos marcados com * são obrigatórios.",
        variant: "destructive",
      });
      return;
    }
    
    if (editBio && editBio.length > 200) {
      toast({
        title: "Biografia muito longa",
        description: "A biografia deve ter no máximo 200 caracteres.",
        variant: "destructive",
      });
      return;
    }
    
    if (editBirthday) {
      const birthdayError = validateBirthday(editBirthday);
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
    
    if (editCpf && editCpf !== originalCpf && !validateCPF(editCpf)) {
      toast({
        title: "CPF inválido",
        description: "Por favor, insira um CPF válido ou deixe o campo em branco.",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);
    try {
      const isUpdatingName = !nameChanged && editName !== name;
      
      const { error: authError } = await supabase.auth.updateUser({
        data: { 
          name: editName
        }
      });
      
      if (authError) throw authError;
      
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ 
          name: editName,
          name_changed: isUpdatingName ? true : nameChanged,
          cpf: editCpf,
          phone: editPhone,
          whatsapp: editWhatsapp,
          city: editCity,
          neighborhood: editNeighborhood,
          street: editStreet,
          number: editNumber,
          birthday: editBirthday,
          bio: editBio,
          instagram: editInstagram,
          relationship_status: editRelationshipStatus,
          religion: editReligion,
          gender: editGender,
          chave_pix: editChavePix,
          updated_at: new Date().toISOString()
        })
        .eq("id", user.id);
        
      if (profileError) {
        logger.error("Error updating profile:", profileError);
        throw profileError;
      }
      
      setName(editName);
      setCpf(editCpf);
      setOriginalCpf(editCpf);
      setPhone(editPhone);
      setWhatsapp(editWhatsapp);
      setCity(editCity);
      setNeighborhood(editNeighborhood);
      setStreet(editStreet);
      setNumber(editNumber);
      setNameChanged(isUpdatingName ? true : nameChanged);
      
      setBio(editBio);
      setInstagram(editInstagram);
      setRelationshipStatus(editRelationshipStatus);
      setBirthday(editBirthday);
      setReligion(editReligion);
      setGender(editGender);
      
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
      setEditDialogOpen(false);
    }
  };

  return {
    loading,
    name,
    setName,
    cpf,
    setCpf,
    originalCpf,
    setOriginalCpf,
    phone,
    setPhone,
    whatsapp,
    setWhatsapp,
    city,
    setCity,
    neighborhood,
    setNeighborhood,
    street,
    setStreet,
    number,
    setNumber,
    nameChanged,
    setNameChanged,
    bio,
    setBio,
    instagram,
    setInstagram,
    relationshipStatus,
    setRelationshipStatus,
    birthday,
    setBirthday,
    religion,
    setReligion,
    gender,
    setGender,
    editDialogOpen,
    setEditDialogOpen,
    editName,
    setEditName,
    editCpf,
    setEditCpf,
    editPhone,
    setEditPhone,
    editWhatsapp,
    setEditWhatsapp,
    editCity,
    setEditCity,
    editNeighborhood,
    setEditNeighborhood,
    editStreet,
    setEditStreet,
    editNumber,
    setEditNumber,
    editBio,
    setEditBio,
    editInstagram,
    setEditInstagram,
    editRelationshipStatus,
    setEditRelationshipStatus,
    editBirthday,
    setEditBirthday,
    editReligion,
    setEditReligion,
    editGender,
    setEditGender,
    editChavePix,
    setEditChavePix,
    editTipoChavePix,
    setEditTipoChavePix,
    birthdayError,
    setBirthdayError,
    handleEditProfile,
    handleBirthdayChange,
    validateBirthday,
    saveProfileChanges
  };
};
