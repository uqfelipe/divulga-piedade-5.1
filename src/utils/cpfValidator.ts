
/**
 * Valida se um CPF é válido
 * 
 * @param cpf CPF a ser validado (com ou sem formatação)
 * @returns true se o CPF é válido, false caso contrário
 */
export function validateCPF(cpf: string): boolean {
  // Remove caracteres não numéricos
  const cleanCPF = cpf.replace(/[^\d]/g, "");
  
  // Verifica se o CPF tem 11 dígitos
  if (cleanCPF.length !== 11) {
    return false;
  }
  
  // Verifica se todos os dígitos são iguais (CPF inválido, mas passa na validação matemática)
  if (/^(\d)\1{10}$/.test(cleanCPF)) {
    return false;
  }
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  
  let remainder = sum % 11;
  const digit1 = remainder < 2 ? 0 : 11 - remainder;
  
  if (parseInt(cleanCPF.charAt(9)) !== digit1) {
    return false;
  }
  
  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  
  remainder = sum % 11;
  const digit2 = remainder < 2 ? 0 : 11 - remainder;
  
  if (parseInt(cleanCPF.charAt(10)) !== digit2) {
    return false;
  }
  
  return true;
}

/**
 * Formata um CPF para exibição (XXX.XXX.XXX-XX)
 * 
 * @param cpf CPF a ser formatado (apenas números)
 * @returns CPF formatado
 */
export function formatCPF(cpf: string): string {
  const cleanCPF = cpf.replace(/[^\d]/g, "");
  
  // Limitar a 11 dígitos
  const limitedCPF = cleanCPF.slice(0, 11);
  
  // Formatar progressivamente conforme o usuário digita
  if (limitedCPF.length <= 3) {
    return limitedCPF;
  } else if (limitedCPF.length <= 6) {
    return limitedCPF.replace(/(\d{3})(\d{1,3})/, "$1.$2");
  } else if (limitedCPF.length <= 9) {
    return limitedCPF.replace(/(\d{3})(\d{3})(\d{1,3})/, "$1.$2.$3");
  } else {
    return limitedCPF.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, "$1.$2.$3-$4");
  }
}

/**
 * Remove a formatação de um CPF
 * 
 * @param cpf CPF formatado
 * @returns CPF sem formatação (apenas números)
 */
export function unformatCPF(cpf: string): string {
  return cpf.replace(/[^\d]/g, "");
}

/**
 * Oculta o CPF para exibição (mostra apenas os últimos 2 dígitos)
 * 
 * @param cpf CPF a ser ocultado
 * @returns CPF ocultado (***.***.***-XX)
 */
export function maskCPF(cpf: string): string {
  if (!cpf) return "";
  
  const cleanCPF = cpf.replace(/[^\d]/g, "");
  
  if (cleanCPF.length !== 11) {
    return "***.***.***-**";
  }
  
  const lastTwoDigits = cleanCPF.slice(9, 11);
  return `***.***.***-${lastTwoDigits}`;
}
