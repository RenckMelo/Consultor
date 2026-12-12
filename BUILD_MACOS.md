# 🍎 Build no macOS - Premix Agro Advisor

## 📋 Pré-requisitos no Mac

### 1. Xcode Command Line Tools
```bash
xcode-select --install
```

### 2. Homebrew (gerenciador de pacotes)
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 3. Rust
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
rustup target add x86_64-apple-darwin aarch64-apple-darwin
```

### 4. Node.js 20+ (via Homebrew ou nvm)
```bash
brew install node@20
# ou
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
```

### 5. Tauri CLI
```bash
cargo install tauri-cli
# ou
npm install -g @tauri-apps/cli
```

---

## 🚀 Build Local no Mac

### Opção 1: Build Completo (Intel + Apple Silicon) - Recomendado
```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/premix-agro-advisor.git
cd premix-agro-advisor

# 2. Instale dependências
npm ci

# 3. Build para Intel (x64) - roda em Macs Intel e Apple Silicon via Rosetta
npm run build:tauri:mac

# 4. Build para Apple Silicon (M1/M2/M3) - nativo, mais rápido
npm run build:tauri:mac-arm64

# 5. Build universal (ambos em um .dmg) - requer Xcode
# xcodebuild -create-xcframework ...
```

### Opção 2: Desenvolvimento (Hot Reload)
```bash
npm run tauri:dev
```

---

## 📦 O que é gerado

| Comando | Output | Localização |
|---------|--------|-------------|
| `build:tauri:mac` | `Premix Agro Advisor_2.5.0_x64.dmg` | `src-tauri/target/release/bundle/dmg/` |
| `build:tauri:mac-arm64` | `Premix Agro Advisor_2.5.0_aarch64.dmg` | `src-tauri/target/release/bundle/dmg/` |

---

## 🔧 Estrutura do App no macOS

```
Premix Agro Advisor.app/
├── Contents/
│   ├── MacOS/
│   │   ├── premix-agro-advisor (binário Tauri)
│   │   ├── server-macos (sidecar Intel)
│   │   └── server-macos-arm64 (sidecar Apple Silicon)
│   ├── Resources/
│   │   ├── app/ (frontend React)
│   │   └── icons/
│   └── Info.plist
```

---

## 🌐 GitHub Actions (Build Automático)

O repositório já tem workflow configurado em `.github/workflows/tauri-build.yml`.

### Para usar:
1. **Push uma tag de versão:**
   ```bash
   git tag v2.5.0
   git push origin v2.5.0
   ```

2. **O GitHub Actions vai buildar automaticamente:**
   - ✅ Windows (NSIS Installer .exe)
   - ✅ macOS Intel (DMG)
   - ✅ macOS Apple Silicon (DMG)

3. **Releases aparecem em:** `https://github.com/seu-usuario/premix-agro-advisor/releases`

---

## ⚠️ Problemas Comuns

### "command not found: tauri"
```bash
# Adicione ao PATH
echo 'export PATH="$HOME/.cargo/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### "xcrun: error: unable to find utility 'codesign'"
```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
```

### Erro de permissão no sidecar
```bash
chmod +x src-tauri/target/release/bundle/dmg/Premix\ Agro\ Advisor.app/Contents/MacOS/server-macos
chmod +x src-tauri/target/release/bundle/dmg/Premix\ Agro\ Advisor.app/Contents/MacOS/server-macos-arm64
```

### DMG não abre ("não identificado")
```bash
# Remover quarentena
xattr -d com.apple.quarantine "Premix Agro Advisor_2.5.0_x64.dmg"
# Ou clicar com botão direito → Abrir
```

---

## 🔐 Assinatura e Notarização (Para distribuição oficial)

Para distribuir fora da App Store sem avisos de segurança:

### 1. Certificados necessários (Apple Developer Program - $99/ano)
- Developer ID Application
- Developer ID Installer

### 2. Configurar no GitHub Secrets
```
APPLE_CERTIFICATE_BASE64: <certificado .p12 em base64>
APPLE_CERTIFICATE_PASSWORD: <senha do .p12>
APPLE_ID: <seu@email.com>
APPLE_TEAM_ID: <TEAM_ID>
APPLE_PASSWORD: <app-specific password>
```

### 3. O workflow já suporta assinatura automática se os secrets existirem

---

## 📱 Distribuição

### Para clientes Intel (Macs até 2020)
- Arquivo: `Premix Agro Advisor_2.5.0_x64.dmg`
- Funciona em todos os Macs

### Para clientes Apple Silicon (M1/M2/M3)
- Arquivo: `Premix Agro Advisor_2.5.0_aarch64.dmg`
- Nativo, mais rápido, melhor bateria

### Universal (um só arquivo para ambos)
- Requer `xcodebuild -create-xcframework` + `lipo`
- Mais complexo, mas entrega um `.dmg` único

---

## 🆘 Suporte

- **Issues:** GitHub Issues do repositório
- **Tauri Discord:** https://discord.gg/tauri
- **Documentação Tauri:** https://tauri.app/v2/guides/

---

## 📝 Checklist de Release

- [ ] Atualizar versão em `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`
- [ ] `git tag v2.5.0 && git push origin v2.5.0`
- [ ] Verificar GitHub Actions (3 builds)
- [ ] Testar .dmg em Mac real
- [ ] Criar Release Notes no GitHub
- [ ] Enviar links para clientes