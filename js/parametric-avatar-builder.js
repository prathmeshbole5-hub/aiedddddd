// Parametric Avatar Mesh Builder
class ParametricAvatarBuilder {
  static getSkinColor(skinTone) {
    const colors = {
      light: 0xFFDBB4,
      medium: 0xE8A877,
      dark: 0x8B6F47,
    };
    return colors[skinTone] || colors.medium;
  }

  static getScalingFactors(ageGroup) {
    const factors = {
      young: { headSize: 0.45, bodyHeight: 0.9 },
      middle: { headSize: 0.35, bodyHeight: 1.0 },
      senior: { headSize: 0.33, bodyHeight: 0.95 },
    };
    return factors[ageGroup] || factors.middle;
  }

  static buildHead(group, skinTone, ageGroup) {
    const scale = this.getScalingFactors(ageGroup);
    const skinColor = this.getSkinColor(skinTone);
    const skinMaterial = new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.4,
      metalness: 0.0,
    });

    // Head
    const headGeom = new THREE.SphereGeometry(scale.headSize, 32, 32);
    const head = new THREE.Mesh(headGeom, skinMaterial);
    head.position.y = 1.7;
    head.castShadow = true;
    group.add(head);

    // Eyes
    const eyeGeom = new THREE.SphereGeometry(0.05, 8, 8);
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x2C1810 });
    const leftEye = new THREE.Mesh(eyeGeom, eyeMaterial);
    leftEye.position.set(-0.08, 1.8, scale.headSize + 0.02);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, eyeMaterial);
    rightEye.position.set(0.08, 1.8, scale.headSize + 0.02);
    group.add(rightEye);

    // Nose
    const noseGeom = new THREE.ConeGeometry(0.02, 0.1, 8);
    const nose = new THREE.Mesh(noseGeom, skinMaterial);
    nose.position.set(0, 1.65, scale.headSize + 0.05);
    nose.rotation.z = Math.PI;
    group.add(nose);

    // Mouth
    // Mouth
const mouthGeom = new THREE.BoxGeometry(0.1, 0.02, 0.02);
const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0xC97586 });
const mouth = new THREE.Mesh(mouthGeom, mouthMaterial);

// 🔹 Name the mouth so we can find it later
mouth.name = 'avatarMouth';

mouth.position.set(0, 1.5, scale.headSize + 0.05);
group.add(mouth);

// 🔹 Also store a direct reference for convenience
group.userData.mouth = mouth;

return head;
  }

  static buildBody(group, gender, ageGroup, skinTone) {
    const scale = this.getScalingFactors(ageGroup);
    const skinColor = this.getSkinColor(skinTone);
    const skinMaterial = new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.4,
      metalness: 0.0,
    });

    const bodyHeight = scale.bodyHeight;

    // Torso
    const torsoGeom = new THREE.BoxGeometry(0.3, 0.6, 0.2);
    const torso = new THREE.Mesh(torsoGeom, skinMaterial);
    torso.position.y = 1.0;
    torso.castShadow = true;
    group.add(torso);

    // Arms
    const armGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.6);
    const armMaterial = new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.4,
    });

    const leftArm = new THREE.Mesh(armGeom, armMaterial);
    leftArm.position.set(-0.2, 1.3, 0);
    leftArm.castShadow = true;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeom, armMaterial);
    rightArm.position.set(0.2, 1.3, 0);
    rightArm.castShadow = true;
    group.add(rightArm);

    // Legs
    const legGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.8);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x4A4A4A });

    const leftLeg = new THREE.Mesh(legGeom, legMaterial);
    leftLeg.position.set(-0.12, 0.4, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeom, legMaterial);
    rightLeg.position.set(0.12, 0.4, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);

    return { torso, leftArm, rightArm, leftLeg, rightLeg };
  }

  static buildAttire(group, gender, attire, ageGroup) {
    const attireMaterial = new THREE.MeshStandardMaterial({
      roughness: 0.5,
      metalness: 0.0,
    });

    if (attire === 'saree') {
      // Saree - draped fabric effect using cones and cylinders
      attireMaterial.color.setHex(0xE74C3C);
      const sareeGeom = new THREE.ConeGeometry(0.5, 1.0, 16);
      const saree = new THREE.Mesh(sareeGeom, attireMaterial);
      saree.position.y = 0.8;
      saree.castShadow = true;
      group.add(saree);
    } else if (attire === 'kurta') {
      // Kurta - long tunic
      attireMaterial.color.setHex(0x3498DB);
      const kurtaGeom = new THREE.CylinderGeometry(0.35, 0.25, 0.8);
      const kurta = new THREE.Mesh(kurtaGeom, attireMaterial);
      kurta.position.y = 0.9;
      kurta.castShadow = true;
      group.add(kurta);
    } else if (attire === 'western') {
      // Western shirt/blouse
      attireMaterial.color.setHex(0xFFFFFF);
      const shirtGeom = new THREE.BoxGeometry(0.35, 0.6, 0.2);
      const shirt = new THREE.Mesh(shirtGeom, attireMaterial);
      shirt.position.y = 1.0;
      shirt.castShadow = true;
      group.add(shirt);

      // Pants
      const pantMaterial = new THREE.MeshStandardMaterial({ color: 0x2C3E50 });
      const pantGeom = new THREE.CylinderGeometry(0.15, 0.12, 0.8);
      const pants = new THREE.Mesh(pantGeom, pantMaterial);
      pants.position.y = 0.4;
      pants.castShadow = true;
      group.add(pants);
    } else if (attire === 'traditional') {
      // Traditional dhoti/lehenga effect
      attireMaterial.color.setHex(0xD4AF37);
      const tradGeom = new THREE.ConeGeometry(0.45, 0.85, 12);
      const traditional = new THREE.Mesh(tradGeom, attireMaterial);
      traditional.position.y = 0.75;
      traditional.castShadow = true;
      group.add(traditional);
    }
  }

  static buildHair(group, gender, ageGroup) {
    const hairMaterial = new THREE.MeshStandardMaterial({
      color: 0x3E2723,
      roughness: 0.6,
    });

    if (gender === 'female') {
      // Long hair
      const hairGeom = new THREE.SphereGeometry(0.38, 16, 16);
      const hair = new THREE.Mesh(hairGeom, hairMaterial);
      hair.position.y = 1.8;
      hair.scale.set(0.9, 1.0, 0.8);
      hair.castShadow = true;
      group.add(hair);
    } else {
      // Short hair
      const hairGeom = new THREE.SphereGeometry(0.36, 16, 16);
      const hair = new THREE.Mesh(hairGeom, hairMaterial);
      hair.position.y = 1.8;
      hair.scale.set(0.95, 0.7, 0.9);
      hair.castShadow = true;
      group.add(hair);
    }
  }

  static buildComplete(gender, ageGroup, attire, skinTone) {
    const group = new THREE.Group();

    // Build components
    this.buildHead(group, skinTone, ageGroup);
    this.buildBody(group, gender, ageGroup, skinTone);
    this.buildHair(group, gender, ageGroup);
    this.buildAttire(group, gender, attire, ageGroup);

    // Add idle animation
    group.userData.idleTime = 0;
    group.userData.originalY = 0;

    return group;
  }
}

// Export to window
window.ParametricAvatarBuilder = ParametricAvatarBuilder;
