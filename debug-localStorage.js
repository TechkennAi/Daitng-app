// Run this in browser console to debug localStorage
console.log('=== localStorage Debug ===');
const profileData = localStorage.getItem('profile_data');
if (profileData) {
  const parsed = JSON.parse(profileData);
  console.log('Profile data exists:', parsed);
  console.log('profileCompleted field:', parsed.profileCompleted);
  console.log('Has required fields:');
  console.log('- firstName:', parsed.firstName);
  console.log('- lastName:', parsed.lastName);
  console.log('- age:', parsed.age);
  console.log('- location:', parsed.location);
  console.log('- bio:', parsed.bio);
} else {
  console.log('No profile data in localStorage');
}

// Check if migration should have happened
const hasRequiredFields = profileData && (() => {
  const parsed = JSON.parse(profileData);
  return parsed.firstName && parsed.lastName && parsed.age && parsed.location && parsed.bio;
})();

console.log('Should be marked as complete:', hasRequiredFields);