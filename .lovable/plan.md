

## Atualizar credenciais do Firebase

Substituir os placeholders no arquivo `src/lib/firebase.ts` pelas credenciais reais obtidas do Firebase Console:

### Alteracao no arquivo `src/lib/firebase.ts`

Atualizar o `firebaseConfig` com os seguintes valores:

- **apiKey**: `AIzaSyALnkiOF547OnmBZ5NPgdtfByAwEiJHYaI`
- **authDomain**: `divulgacaratinga.shop` (dominio customizado para branding no popup do Google)
- **projectId**: `divulga-caratinga`
- **storageBucket**: `divulga-caratinga.firebasestorage.app`
- **messagingSenderId**: `168443906017`
- **appId**: `1:168443906017:web:e415e3c580febddbb1f4a0`

### Proximos passos apos esta alteracao (configuracoes externas)

Depois de atualizar o codigo, voce ainda precisa:

1. **Firebase Console** - Ir em Authentication > Sign-in method e ativar o provider **Google**
2. **Google Cloud Console** - Configurar as origens e redirects do OAuth Client
3. **Supabase Dashboard** - Ativar o provider Google em Authentication > Providers com o mesmo Client ID e Client Secret

