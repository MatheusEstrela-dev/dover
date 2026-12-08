/**
 * Expo Config Plugin para adicionar permissões de reconhecimento de voz
 * Garante que as permissões de microfone sejam adicionadas no build nativo
 */

const { withAndroidManifest, withInfoPlist } = require('@expo/config-plugins');

/**
 * Adiciona permissões de microfone no AndroidManifest.xml
 */
const withAndroidVoicePermissions = (config) => {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults.manifest;

    // Garantir que uses-permission existe
    if (!androidManifest['uses-permission']) {
      androidManifest['uses-permission'] = [];
    }

    // Permissão de gravação de áudio (microfone)
    const recordAudioPermission = {
      $: { 'android:name': 'android.permission.RECORD_AUDIO' }
    };

    // Verificar se já existe
    const hasRecordAudio = androidManifest['uses-permission'].some(
      (perm) => perm.$['android:name'] === 'android.permission.RECORD_AUDIO'
    );

    if (!hasRecordAudio) {
      androidManifest['uses-permission'].push(recordAudioPermission);
      console.log('✅ Permissão RECORD_AUDIO adicionada ao AndroidManifest');
    }

    // Query para Speech Recognition Service (Android 11+)
    if (!androidManifest.queries) {
      androidManifest.queries = [{}];
    }

    if (!androidManifest.queries[0].intent) {
      androidManifest.queries[0].intent = [];
    }

    // Adicionar query para RecognitionService
    const recognitionServiceQuery = {
      action: [{ $: { 'android:name': 'android.speech.RecognitionService' } }]
    };

    const hasRecognitionQuery = androidManifest.queries[0].intent.some(
      (intent) => intent.action && intent.action.some(
        (action) => action.$['android:name'] === 'android.speech.RecognitionService'
      )
    );

    if (!hasRecognitionQuery) {
      androidManifest.queries[0].intent.push(recognitionServiceQuery);
      console.log('✅ Query para RecognitionService adicionada');
    }

    return config;
  });
};

/**
 * Adiciona permissões de microfone no Info.plist (iOS)
 */
const withIOSVoicePermissions = (config) => {
  return withInfoPlist(config, (config) => {
    const plist = config.modResults;

    // Mensagem de permissão para microfone
    plist.NSMicrophoneUsageDescription =
      plist.NSMicrophoneUsageDescription ||
      'Dover Mobile precisa acessar o microfone para reconhecimento de voz na busca.';

    // Mensagem de permissão para reconhecimento de fala
    plist.NSSpeechRecognitionUsageDescription =
      plist.NSSpeechRecognitionUsageDescription ||
      'Dover Mobile usa reconhecimento de fala para facilitar suas buscas.';

    console.log('✅ Permissões de voz adicionadas ao Info.plist');

    return config;
  });
};

/**
 * Plugin principal - combina Android e iOS
 */
module.exports = (config) => {
  console.log('🎤 Aplicando permissões de reconhecimento de voz...');

  config = withAndroidVoicePermissions(config);
  config = withIOSVoicePermissions(config);

  console.log('✅ Permissões de voz configuradas com sucesso!');

  return config;
};
