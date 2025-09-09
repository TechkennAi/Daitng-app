// Script to fix localStorage profiles by adding profileCompleted field for existing users

function fixLocalStorageProfiles() {
  try {
    // Check if we're in a browser environment
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      console.log('Not in browser environment, skipping localStorage fix');
      return;
    }

    const STORAGE_KEY = 'dating-app-profile';
    
    // Get existing profile from localStorage
    const savedProfileStr = localStorage.getItem(STORAGE_KEY);
    
    if (!savedProfileStr) {
      console.log('No saved profile found in localStorage');
      return;
    }

    let savedProfile;
    try {
      savedProfile = JSON.parse(savedProfileStr);
    } catch (e) {
      console.error('Error parsing saved profile:', e);
      return;
    }

    // Check if profile already has profileCompleted field
    if (savedProfile.hasOwnProperty('profileCompleted')) {
      console.log('Profile already has profileCompleted field:', savedProfile.profileCompleted);
      return;
    }

    // Check if this is a completed profile based on required fields
    const hasRequiredFields = (
      savedProfile.firstName && 
      savedProfile.lastName && 
      savedProfile.age && 
      savedProfile.location && 
      savedProfile.bio
    );

    // Add profileCompleted field
    savedProfile.profileCompleted = hasRequiredFields;
    
    // Save back to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProfile));
    
    console.log(`✅ Updated localStorage profile with profileCompleted: ${hasRequiredFields}`);
    console.log('Profile fields check:');
    console.log('- firstName:', !!savedProfile.firstName);
    console.log('- lastName:', !!savedProfile.lastName);
    console.log('- age:', !!savedProfile.age);
    console.log('- location:', !!savedProfile.location);
    console.log('- bio:', !!savedProfile.bio);
    
  } catch (error) {
    console.error('Error fixing localStorage profile:', error);
  }
}

// Export for use in browser console or as a module
if (typeof module !== 'undefined' && module.exports) {
  module.exports = fixLocalStorageProfiles;
} else {
  // Run immediately if in browser
  fixLocalStorageProfiles();
}

console.log('localStorage profile fix script loaded. Run fixLocalStorageProfiles() to execute.');