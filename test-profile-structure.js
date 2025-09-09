// Test script to verify profile data structure

// Hardcoded data for testing
const profileData = {
  id: '1',
  firstName: 'Marcus',
  lastName: 'Johnson',
  age: 28,
  location: 'Fort Bragg, NC',
  bio: 'Army Ranger with a passion for fitness and outdoor adventures.',
  height: '6\'2"',
  relationshipGoals: 'Long-term relationship leading to marriage'
};

const militaryProfileData = {
  rank: 'Captain',
  branch: 'Army',
  yearsOfService: 8,
  deploymentStatus: 'Recently returned',
  securityClearance: 'Secret',
  isVerified: true,
  occupation: 'Infantry Officer',
  education: 'Bachelor\'s in Military Science'
};

console.log('Profile Data:', profileData);
console.log('Military Profile Data:', militaryProfileData);
console.log('Occupation:', militaryProfileData.occupation);
console.log('Education:', militaryProfileData.education);

// Test the complete profile structure
const completeProfile = {
  ...profileData,
  militaryProfile: militaryProfileData
};

console.log('Complete Profile:', completeProfile);
console.log('Complete Profile Military Occupation:', completeProfile.militaryProfile?.occupation);
console.log('Complete Profile Military Education:', completeProfile.militaryProfile?.education);