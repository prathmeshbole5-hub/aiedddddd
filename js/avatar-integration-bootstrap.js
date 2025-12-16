// Avatar Integration Bootstrap
// Ensures all avatar systems are properly wired together with smooth initialization

(function () {
  const INIT_TIMEOUT = 5000; // 5 second timeout
  const CHECK_INTERVAL = 100; // Check every 100ms

  function waitForSystem(systemName, getter, callback) {
    const startTime = Date.now();
    const checkReady = () => {
      const system = getter();
      if (system) {
        callback(system);
      } else if (Date.now() - startTime < INIT_TIMEOUT) {
        setTimeout(checkReady, CHECK_INTERVAL);
      } else {
        console.warn(`⚠️ ${systemName} did not initialize within timeout`);
      }
    };
    checkReady();
  }

  // Wait for Three.js manager to be ready
  waitForSystem('Three.js Manager', () => window.threeJSManager, (manager) => {
    console.log('✅ Three.js Manager initialized');

    // Wire lip-sync to the avatar
    waitForSystem('Smooth Lip-Sync', () => window.smoothLipSync, (lipSync) => {
      console.log('✅ Smooth Lip-Sync initialized');

      // Extract mouth from avatar
      if (manager.avatar) {
        lipSync.extractMouthFromAvatar(manager.avatar);
        lipSync.startIdleAnimation();
        console.log('✅ Lip-sync extracted avatar mouth and started idle breathing');
      }
    });

    // Wire avatar component
    waitForSystem('Interactive Avatar Component', () => window.InteractiveAvatarComponent, (component) => {
      console.log('✅ Interactive Avatar Component initialized');

      // Make sure three manager is available to component
      component.three = manager;
      console.log('✅ Avatar component wired to Three.js manager');
    });
  });

  // Final readiness check
  setTimeout(() => {
    if (window.threeJSManager && window.smoothLipSync && window.InteractiveAvatarComponent) {
      console.log('🎉 All avatar systems ready! Demo is fully functional.');
      
      // Log available features
      const features = [];
      if (window.translationSystem) features.push('Translation');
      if (window.lessonGenerator) features.push('Lesson Generation');
      if (window.engagementTracker) features.push('Engagement Tracking');
      if (window.avatarSpeechSystem) features.push('Multi-language Speech');
      
      if (features.length > 0) {
        console.log(`📚 Available features: ${features.join(', ')}`);
      }
    }
  }, INIT_TIMEOUT + 500);
})();
