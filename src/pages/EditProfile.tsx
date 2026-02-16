
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useProfileData } from "@/hooks/profile/useProfileData";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ProfileField from "@/components/profile/ProfileField";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { validateCPF, formatCPF, maskCPF } from "@/utils/cpfValidator";
import { formatBirthday } from "@/lib/utils";
import { useUsernameValidation } from "@/hooks/useUsernameValidation";
import { generateUsernameFromName } from "@/utils/usernameGenerator";

const EditProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { profile, refetch } = useProfileData();
  const [loading, setLoading] = useState(false);
  
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [cpf, setCpf] = useState("");
  const [originalCpf, setOriginalCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  
  const [bio, setBio] = useState("");
  const [instagram, setInstagram] = useState("");
  const [relationshipStatus, setRelationshipStatus] = useState("");
  const [birthday, setBirthday] = useState("");
  const [religion, setReligion] = useState("");
  const [gender, setGender] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [tipoChavePix, setTipoChavePix] = useState("email");
  
  const [nameChanged, setNameChanged] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [usernameManuallyEdited, setUsernameManuallyEdited] = useState(false);
  
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [bioError, setBioError] = useState<string | null>(null);
  const [birthdayError, setBirthdayError] = useState<string | null>(null);
  const [formValid, setFormValid] = useState(true);

  const { isChecking, isAvailable, validationError, checkAvailability } = useUsernameValidation(user?.id);

  useEffect(() => {
    if (profile) {
      setName(profile.name || user?.user_metadata?.name || '');
      setUsername(profile.username || '');
      setCpf(profile.cpf || '');
      setOriginalCpf(profile.cpf || '');
      setWhatsapp(profile.whatsapp || '');
      setCity(profile.city || '');
      setNeighborhood(profile.neighborhood || '');
      setStreet(profile.street || '');
      setNumber(profile.number || '');
      
      setBio(profile.bio || '');
      setInstagram(profile.instagram || '');
      setRelationshipStatus(profile.relationship_status || '');
      setBirthday(profile.birthday || '');
      setReligion(profile.religion || '');
      setGender(profile.gender || '');
      setChavePix(profile.chave_pix || '');
      
      setNameChanged(!!profile.name_changed);
      setIsVerified(profile.is_verified || false);
      
      // Se já tem username, considera como editado manualmente
      setUsernameManuallyEdited(!!profile.username);
    }
  }, [profile, user]);

  // Gera username automaticamente baseado no nome
  useEffect(() => {
    // Só gera automaticamente se:
    // 1. Não for verificado
    // 2. O username não foi editado manualmente
    // 3. O nome não está vazio
    if (!isVerified && !usernameManuallyEdited && name.trim()) {
      const generatedUsername = generateUsernameFromName(name);
      if (generatedUsername) {
        setUsername(generatedUsername);
      }
    }
  }, [name, isVerified, usernameManuallyEdited]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);
  
  const validateCpfField = (value: string): string | null => {
    // CPF is optional, so if it's empty, return null (no error)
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
    
    // Check if the format is correct (DD/MM/YYYY)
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
      
      // Additional validation for days in month
      if ((month === 4 || month === 6 || month === 9 || month === 11) && day > 30) {
        return "Este mês tem no máximo 30 dias";
      }
      if (month === 2) {
        // Leap year check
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

  const isCpfValid = !!originalCpf && validateCPF(originalCpf);
  
  const isCpfReadOnly = isVerified || isCpfValid;
  
  const shouldMaskCpf = isCpfValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar username
    if (!username.trim()) {
      toast({
        title: "Nome de usuário obrigatório",
        description: "Por favor, escolha um nome de usuário único.",
        variant: "destructive",
      });
      return;
    }
    
    // Verificar disponibilidade do username (apenas se não for verificado)
    if (!isVerified) {
      const usernameAvailable = await checkAvailability(username);
      if (!usernameAvailable) {
        toast({
          title: "Nome de usuário indisponível",
          description: validationError || "Este nome de usuário já está em uso.",
          variant: "destructive",
        });
        return;
      }
    }
    
    // Updated validation to make CPF optional
    if (!name.trim() || !phone.trim() || !whatsapp.trim() || 
        !city.trim() || !neighborhood.trim() || !street.trim() || !number.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Todos os campos marcados com * são obrigatórios.",
        variant: "destructive",
      });
      setFormValid(false);
      return;
    }
    
    // Only validate CPF if it's provided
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
    
    if (!user) return;
    
    setLoading(true);
    try {
      const avatarUrl = user.user_metadata?.avatar_url || "";
      
      const isUpdatingName = !nameChanged;
      
      const { error: authError } = await supabase.auth.updateUser({
        data: { 
          name: isUpdatingName ? name : user.user_metadata?.name,
          avatar_url: avatarUrl
        }
      });
      
      if (authError) throw authError;
      
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ 
          name: isVerified ? profile?.name : name,
          username: isVerified ? profile?.username : username.toLowerCase(),
          name_changed: isUpdatingName ? true : nameChanged,
          cpf: cpf, // This can now be empty
          phone: phone,
          whatsapp: whatsapp,
          city: city,
          neighborhood: neighborhood,
          street: street,
          number: number,
          bio: bio,
          instagram: instagram,
          relationship_status: relationshipStatus,
          birthday: birthday || null,
          religion: religion,
          gender: gender,
          chave_pix: chavePix,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString()
        })
        .eq("id", user.id);
        
      if (profileError) {
        console.error("Profile update error:", profileError);
        throw profileError;
      }
      
      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram atualizadas com sucesso.",
      });
      
      setNameChanged(true);
      
      await refetch();
      navigate('/profile');
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Erro ao atualizar perfil",
        description: "Não foi possível atualizar seu perfil. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <main className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleCancel}
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Editar Perfil</h1>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dados Pessoais</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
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
                    className="w-full px-3 py-2 border rounded-md"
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
              
              <div className="space-y-1">
                <label htmlFor="username" className="text-sm font-medium">
                  Nome de Usuário <span className="text-red-500">*</span>
                  <span className="text-xs text-muted-foreground ml-2">(único, como @instagram)</span>
                </label>
                <div className="relative">
                  {isVerified ? (
                    <input
                      id="username"
                      type="text"
                      value={username}
                      readOnly
                      className="w-full px-3 py-2 border rounded-md bg-gray-100 cursor-not-allowed"
                    />
                  ) : (
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => {
                        const value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '');
                        setUsername(value);
                        setUsernameManuallyEdited(true); // Marca que foi editado manualmente
                      }}
                      onBlur={() => {
                        if (username) {
                          checkAvailability(username);
                        }
                      }}
                      placeholder="exemplo_usuario123"
                      maxLength={12}
                      className={`w-full px-3 py-2 border rounded-md ${
                        validationError ? 'border-red-500' : 
                        isAvailable === true ? 'border-green-500' : ''
                      }`}
                      required
                    />
                  )}
                  {!isVerified && isChecking && (
                    <div className="absolute right-3 top-3">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
                    </div>
                  )}
                </div>
                {isVerified && (
                  <p className="text-xs text-orange-600">
                    Usuários verificados não podem alterar seu nome de usuário.
                  </p>
                )}
                {!isVerified && validationError && <p className="text-sm text-red-500">{validationError}</p>}
                {!isVerified && isAvailable === true && !validationError && (
                  <p className="text-sm text-green-600">✓ Nome de usuário disponível</p>
                )}
                {!isVerified && (
                  <p className="text-xs text-muted-foreground">
                    Use apenas letras minúsculas, números, ponto (.) ou underscore (_) - 3 a 12 caracteres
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
                required={false} // Changed to false to make it optional
                readOnly={isCpfReadOnly}
                masked={shouldMaskCpf}
                maskedValue={shouldMaskCpf ? maskCPF(cpf) : undefined}
                validate={validateCpfField}
              />
              
              <ProfileField
                id="phone"
                label="Telefone"
                value={phone}
                onChange={setPhone}
                placeholder="(00) 0000-0000"
                required
                validate={(value) => value.trim() ? null : "Telefone é obrigatório"}
              />
              
              <ProfileField
                id="whatsapp"
                label="WhatsApp"
                value={whatsapp}
                onChange={setWhatsapp}
                placeholder="(00) 00000-0000"
                required
                validate={(value) => value.trim() ? null : "WhatsApp é obrigatório"}
              />
              
              <div className="space-y-1 md:col-span-2">
                <label htmlFor="bio" className="text-sm font-medium">Biografia <span className="text-xs text-muted-foreground">(máx. 200 caracteres)</span></label>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => handleBioChange(e.target.value)}
                  maxLength={200}
                  placeholder="Conte um pouco sobre você..."
                  className={`w-full px-3 py-2 border rounded-md min-h-[100px] ${bioError ? "border-red-500" : ""}`}
                />
                {bioError && <p className="text-sm text-red-500">{bioError}</p>}
                <p className="text-xs text-right text-muted-foreground">{bio.length}/200</p>
              </div>
              
              <ProfileField
                id="instagram"
                label="Instagram"
                value={instagram}
                onChange={setInstagram}
                placeholder="@seuperfil"
              />
              
              <ProfileField
                id="relationshipStatus"
                label="Status de Relacionamento"
                value={relationshipStatus}
                onChange={setRelationshipStatus}
                placeholder="Solteiro(a), namorando, casado(a), etc."
              />
              
              <div className="space-y-1">
                <label htmlFor="birthday" className="text-sm font-medium">Data de Aniversário</label>
                <input
                  id="birthday"
                  type="text"
                  value={birthday}
                  onChange={(e) => handleBirthdayChange(e.target.value)}
                  onBlur={handleBirthdayBlur}
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  className={`w-full px-3 py-2 border rounded-md ${birthdayError ? "border-red-500" : ""}`}
                />
                {birthdayError && <p className="text-sm text-red-500">{birthdayError}</p>}
              </div>
              
              <ProfileField
                id="religion"
                label="Religião"
                value={religion}
                onChange={setReligion}
                placeholder="Digite sua religião..."
              />
              
              <ProfileField
                id="gender"
                label="Sexo"
                value={gender}
                onChange={setGender}
                placeholder="Digite seu sexo..."
              />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Chave PIX para recebimentos</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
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
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Endereço</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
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
            </CardContent>
          </Card>
          
          <div className="flex justify-end gap-4 mt-8">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="gap-2"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Salvar</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default EditProfile;
