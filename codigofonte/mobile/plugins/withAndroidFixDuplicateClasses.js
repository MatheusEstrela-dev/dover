/**
 * Expo Config Plugin para corrigir erro de classes duplicadas
 * AndroidX vs Android Support Library
 *
 * Este plugin modifica automaticamente os arquivos Android durante o prebuild
 * para evitar conflitos de dependências.
 */

const { withGradleProperties, withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Adiciona configurações ao gradle.properties
 */
const withFixedGradleProperties = (config) => {
  return withGradleProperties(config, (config) => {
    const properties = config.modResults;

    // Força o uso do AndroidX
    properties.push({
      type: 'property',
      key: 'android.useAndroidX',
      value: 'true',
    });

    // Habilita Jetifier (converte Support Library -> AndroidX)
    properties.push({
      type: 'property',
      key: 'android.enableJetifier',
      value: 'true',
    });

    // Habilita R8 Full Mode (otimizador que remove duplicatas)
    properties.push({
      type: 'property',
      key: 'android.enableR8.fullMode',
      value: 'true',
    });

    // Evita conflitos de recursos
    properties.push({
      type: 'property',
      key: 'android.nonTransitiveRClass',
      value: 'true',
    });

    return config;
  });
};

/**
 * Modifica o app/build.gradle para excluir Support Library
 */
const withFixedAppBuildGradle = (config) => {
  return withAppBuildGradle(config, (config) => {
    let buildGradle = config.modResults.contents;

    // Adiciona exclusões de Support Library e força AndroidX
    // Insere antes da seção 'dependencies'
    const exclusionBlock = `
// ============================================================
// FIX: Excluir Android Support Library (conflito com AndroidX)
// ============================================================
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

        // Substituir qualquer referencia antiga por AndroidX
        eachDependency { details ->
            if (details.requested.group == 'com.android.support') {
                details.useVersion 'none'
            }
        }
    }
}

`;

    // Verifica se já existe o bloco (evitar duplicação)
    if (!buildGradle.includes('FIX: Excluir Android Support Library')) {
      // Encontra a linha 'dependencies {' e insere antes
      const dependenciesIndex = buildGradle.indexOf('dependencies {');

      if (dependenciesIndex !== -1) {
        buildGradle =
          buildGradle.slice(0, dependenciesIndex) +
          exclusionBlock +
          buildGradle.slice(dependenciesIndex);
      }
    }

    // Modifica a implementação do react-android para excluir Support Library
    buildGradle = buildGradle.replace(
      /implementation\("com\.facebook\.react:react-android"\)/g,
      `implementation("com.facebook.react:react-android") {
        exclude group: 'com.android.support'
    }`
    );

    // Adiciona dependências explícitas do AndroidX após react-android
    const androidXDeps = `
    // Force AndroidX dependencies
    implementation 'androidx.core:core:1.16.0'
    implementation 'androidx.versionedparcelable:versionedparcelable:1.1.1'
`;

    // Verifica se já existe (evitar duplicação)
    if (!buildGradle.includes("Force AndroidX dependencies")) {
      // Adiciona após a implementação do react-android
      buildGradle = buildGradle.replace(
        /implementation\("com\.facebook\.react:react-android"\)\s*{[^}]*}/,
        (match) => match + androidXDeps
      );
    }

    config.modResults.contents = buildGradle;
    return config;
  });
};

/**
 * Plugin principal - combina todas as modificações
 */
module.exports = (config) => {
  console.log('🔧 Aplicando fix para classes duplicadas (AndroidX vs Support Library)...');

  config = withFixedGradleProperties(config);
  config = withFixedAppBuildGradle(config);

  console.log('✅ Fix de classes duplicadas aplicado com sucesso!');

  return config;
};
