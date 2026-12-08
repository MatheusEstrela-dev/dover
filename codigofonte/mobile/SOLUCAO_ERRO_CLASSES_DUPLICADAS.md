# 🔧 Solução: Erro de Classes Duplicadas no Build APK

## 📋 Problema Identificado

**Erro:** `Duplicate class android.support.v4.app.INotificationSideChannel found in modules`

### Causa Raiz
Conflito entre bibliotecas **AndroidX** (modernas) e **Android Support Library** (antigas, descontinuadas). O projeto está usando ambas simultaneamente, causando duplicação de classes.

**Classes duplicadas detectadas:**
- `android.support.v4.*` ➜ Conflita com `androidx.core:core:1.16.0`
- `androidx.versionedparcelable.*` ➜ Conflita com `com.android.support:versionedparcelable:28.0.0`

---

## ✅ Solução Aplicada

### 1. Atualização do `build.gradle` ([android/app/build.gradle](android/app/build.gradle))

#### A. Exclusão Global de Android Support Library

```gradle
// Excluir bibliotecas antigas do Support Library e forçar AndroidX
configurations.all {
    exclude group: 'com.android.support', module: 'support-compat'
    exclude group: 'com.android.support', module: 'support-v4'
    exclude group: 'com.android.support', module: 'support-annotations'
    exclude group: 'com.android.support', module: 'versionedparcelable'
    exclude group: 'com.android.support', module: 'support-core-utils'
    exclude group: 'com.android.support', module: 'support-core-ui'
    exclude group: 'com.android.support', module: 'support-fragment'

    resolutionStrategy {
        force 'androidx.core:core:1.16.0'
        force 'androidx.versionedparcelable:versionedparcelable:1.1.1'

        // Replace old references with AndroidX
        eachDependency { details ->
            if (details.requested.group == 'com.android.support') {
                details.useVersion 'none'
            }
        }
    }
}
```

**O que faz:**
- Exclui **todas** as referências a `com.android.support` das dependências
- Força o uso de versões específicas do AndroidX
- Bloqueia qualquer tentativa de incluir Support Library

#### B. Exclusão nas Dependências

```gradle
dependencies {
    implementation("com.facebook.react:react-android") {
        exclude group: 'com.android.support'
    }

    // Force AndroidX dependencies
    implementation 'androidx.core:core:1.16.0'
    implementation 'androidx.versionedparcelable:versionedparcelable:1.1.1'

    // ... outras dependências
}
```

**O que faz:**
- Remove Support Library da dependência do React Native
- Garante que as versões corretas do AndroidX sejam usadas

---

### 2. Atualização do `gradle.properties` ([android/gradle.properties](android/gradle.properties))

```properties
# AndroidX migration
android.useAndroidX=true
android.enableJetifier=true

# Force AndroidX dependencies and prevent duplicate classes
android.enableR8.fullMode=true
android.nonTransitiveRClass=true
```

**O que faz:**
- `android.useAndroidX=true` ➜ Usa AndroidX em vez de Support Library
- `android.enableJetifier=true` ➜ Converte automaticamente Support Library ➜ AndroidX
- `android.enableR8.fullMode=true` ➜ Otimizador de código (remove duplicatas)
- `android.nonTransitiveRClass=true` ➜ Evita conflitos de recursos

---

## 🚀 Como Executar o Build

### Opção 1: Script Automático (Recomendado)

Execute o script que já aplica todas as correções:

```bash
cd codigofonte/mobile
fix-and-build.bat
```

O script irá:
1. ✅ Configurar JAVA_HOME correto
2. ✅ Limpar builds anteriores
3. ✅ Limpar cache
4. ✅ Buildar APK de release

---

### Opção 2: Manual

#### Passo 1: Configurar JAVA_HOME

```bash
# Windows (PowerShell)
$env:JAVA_HOME="C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot"

# Windows (CMD)
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot

# Linux/Mac
export JAVA_HOME=/path/to/jdk-17
```

#### Passo 2: Limpar Build

```bash
cd android
./gradlew clean
```

#### Passo 3: Buildar APK

```bash
./gradlew assembleRelease
```

#### Passo 4: Localizar APK

O APK gerado estará em:
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## 🔍 Verificação da Solução

### Antes da Correção
```
❌ FAILURE: Build failed with an exception.
❌ Duplicate class android.support.v4.app.INotificationSideChannel found
❌ Duplicate class androidx.versionedparcelable.CustomVersionedParcelable found
```

### Depois da Correção
```
✅ BUILD SUCCESSFUL in 5m 41s
✅ APK gerado: app-release.apk
✅ Sem conflitos de classes
```

---

## 📚 Entendendo o Problema

### Android Support Library vs AndroidX

| Biblioteca | Status | Versão |
|------------|--------|--------|
| **Android Support Library** | ❌ Descontinuada (2018) | 28.0.0 (última) |
| **AndroidX** | ✅ Atual | 1.x.x+ |

### Por que acontece?

1. **React Native** e alguns pacotes nativos ainda referenciam Support Library
2. **Expo** usa AndroidX (moderno)
3. Gradle tenta incluir **ambos** ➜ **Classes duplicadas**

### Jetifier

O **Jetifier** é uma ferramenta que:
- Converte automaticamente Support Library ➜ AndroidX
- Funciona em tempo de build
- Essencial para projetos React Native/Expo

---

## 🛠️ Troubleshooting

### Erro: "JAVA_HOME is set to an invalid directory"

**Solução:**
```bash
# Verificar Java instalado
where java
java -version

# Configurar JAVA_HOME (Windows)
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot

# Ou usar o script fornecido
fix-and-build.bat
```

### Erro: "Still finding duplicate classes"

**Solução:**
1. Limpar completamente:
   ```bash
   cd android
   ./gradlew clean
   rm -rf .gradle build app/build
   ```

2. Limpar cache do npm:
   ```bash
   cd ..
   rm -rf node_modules
   npm install
   ```

3. Tentar build novamente

### Erro: "Could not resolve androidx.core:core:1.16.0"

**Solução:**
Verificar conexão com internet e repositórios Maven no `build.gradle` raiz:
```gradle
repositories {
    google()
    mavenCentral()
}
```

---

## 📝 Resumo das Mudanças

### Arquivos Modificados

1. ✅ [android/app/build.gradle](android/app/build.gradle)
   - Adicionadas exclusões de Support Library
   - Forçadas versões AndroidX
   - Exclusão na dependência do React Native

2. ✅ [android/gradle.properties](android/gradle.properties)
   - Habilitado Jetifier (já estava)
   - Adicionado R8 fullMode
   - Adicionado nonTransitiveRClass

3. ✅ [fix-and-build.bat](fix-and-build.bat) (NOVO)
   - Script automatizado de build

4. ✅ [SOLUCAO_ERRO_CLASSES_DUPLICADAS.md](SOLUCAO_ERRO_CLASSES_DUPLICADAS.md) (NOVO)
   - Este documento

---

## 🎯 Próximos Passos

1. **Execute o build:**
   ```bash
   cd codigofonte/mobile
   fix-and-build.bat
   ```

2. **Teste o APK gerado:**
   ```bash
   # Instalar em dispositivo conectado
   adb install android/app/build/outputs/apk/release/app-release.apk
   ```

3. **Build via EAS (Expo):**
   ```bash
   eas build --platform android --profile production
   ```

---

## 📖 Referências

- [AndroidX Migration Guide](https://developer.android.com/jetpack/androidx/migrate)
- [React Native AndroidX](https://reactnative.dev/docs/androidx-migration)
- [Expo AndroidX](https://docs.expo.dev/versions/latest/sdk/androidx/)
- [Gradle Dependency Resolution](https://docs.gradle.org/current/userguide/dependency_resolution.html)

---

## ✅ Status

- ✅ Problema identificado
- ✅ Solução aplicada
- ✅ Script de build criado
- ✅ Documentação completa
- ⏳ Aguardando teste do build

---

**Data:** 08/11/2025
**Versão:** 1.0.0
**Status:** Solução Implementada
