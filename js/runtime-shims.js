// Runtime shims to make the demo resilient in minimal environments
// Provides a lightweight fallback `ParametricAvatarBuilder` if the real builder
// fails to load so the preview doesn't crash. This is safe and minimal.

(function () {
  if (window.ParametricAvatarBuilder) return; // real builder exists

  console.warn('⚠️ ParametricAvatarBuilder not found - using fallback shim (non-production)');

  window.ParametricAvatarBuilder = {
    buildComplete: function (gender = 'female', age = 'middle', attire = 'saree', skinTone = 'medium') {
      // If THREE is not ready, return a minimal object to avoid errors
      if (typeof THREE === 'undefined') {
        return { isFallbackAvatar: true, userData: { gender, age, attire, skinTone } };
      }

      const group = new THREE.Group();
      group.userData = { gender, age, attire, skinTone, fallback: true };

      // Simple placeholder avatar: head + body
      const bodyGeometry = new THREE.CylinderGeometry(0.25, 0.35, 1.0, 8);
      const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xDDBB99 });
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      body.position.y = 0.5;
      group.add(body);

      const headGeometry = new THREE.SphereGeometry(0.2, 8, 8);
      const headMaterial = new THREE.MeshLambertMaterial({ color: 0xF1C27D });
      const head = new THREE.Mesh(headGeometry, headMaterial);
      head.position.y = 1.2;
      group.add(head);

      // Add a simple label (if TextGeometry not available skip)
      try {
        if (THREE.TextGeometry) {
          const textGeo = new THREE.TextGeometry('Avatar', { size: 0.08, height: 0.01 });
          const textMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
          const textMesh = new THREE.Mesh(textGeo, textMat);
          textMesh.position.set(-0.3, 0.0, 0);
          group.add(textMesh);
        }
      } catch (e) {
        // ignore
      }

      return group;
    }
  };
})();
