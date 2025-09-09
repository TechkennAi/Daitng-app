const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Demo placeholder images (military/professional themed)
const placeholderImages = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400&h=600&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1521119989659-a83eee488004?w=400&h=600&fit=crop&crop=face'
];

// African military-themed data
const africanNames = {
  male: [
    'Kwame', 'Kofi', 'Yaw', 'Kwaku', 'Fiifi', 'Kwabena', 'Kwadwo', 'Akwasi',
    'Amara', 'Bakari', 'Chike', 'Emeka', 'Folarin', 'Gbenga', 'Hakeem', 'Ibrahim',
    'Jelani', 'Kelechi', 'Lanre', 'Mandla', 'Nkosi', 'Olumide', 'Precious', 'Quinton',
    'Rashid', 'Sekou', 'Tafari', 'Uzoma', 'Victor', 'Wole', 'Xavier', 'Yemi', 'Zuberi'
  ],
  female: [
    'Ama', 'Akosua', 'Yaa', 'Abena', 'Efua', 'Aba', 'Akua', 'Adjoa',
    'Amina', 'Binta', 'Chioma', 'Damilola', 'Esther', 'Fatima', 'Grace', 'Halima',
    'Ife', 'Jamilah', 'Kemi', 'Layla', 'Mariam', 'Nneka', 'Ola', 'Patience',
    'Queen', 'Rahma', 'Sade', 'Temi', 'Uju', 'Vivian', 'Wunmi', 'Yetunde', 'Zara'
  ]
};

const africanSurnames = [
  'Asante', 'Boateng', 'Mensah', 'Osei', 'Owusu', 'Adjei', 'Appiah', 'Darko',
  'Adebayo', 'Okafor', 'Nwankwo', 'Okoro', 'Eze', 'Chukwu', 'Okonkwo', 'Emeka',
  'Mthembu', 'Nkomo', 'Dlamini', 'Mokoena', 'Sithole', 'Ndlovu', 'Khumalo', 'Zulu',
  'Traore', 'Diallo', 'Keita', 'Coulibaly', 'Sangare', 'Sidibe', 'Kone', 'Ouattara'
];

const militaryRanks = [
  'Private', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Sergeant Major',
  'Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel'
];

const militaryBranches = [
  'Army', 'Navy', 'Air Force', 'Marines', 'Special Forces', 'Military Police'
];

const africanCountries = [
  'Ghana', 'Nigeria', 'South Africa', 'Kenya', 'Ethiopia', 'Uganda', 'Tanzania',
  'Mali', 'Senegal', 'Burkina Faso', 'Ivory Coast', 'Cameroon', 'Zimbabwe', 'Botswana'
];

const militaryOccupations = [
  'Infantry Officer', 'Combat Engineer', 'Military Intelligence', 'Communications Specialist',
  'Logistics Coordinator', 'Medical Officer', 'Pilot', 'Mechanic', 'Security Specialist',
  'Training Instructor', 'Operations Analyst', 'Cyber Security Specialist'
];

const bios = [
  'Dedicated military professional with a passion for service and protecting others. Looking for someone who shares my values of honor, integrity, and commitment.',
  'Strong leader with years of experience in military operations and team management. Seeking a genuine connection with someone special.',
  'Committed to excellence in military service and building meaningful relationships. Love adventure, fitness, and exploring new cultures.',
  'Experienced soldier looking for someone who understands the military lifestyle. Family-oriented and ready for a serious relationship.',
  'Proud to serve my country and looking for a partner who shares similar values of loyalty and dedication.',
  'Military officer with a love for adventure and exploring new places. Seeking my life partner and best friend.',
  'Disciplined professional seeking genuine connection with someone who appreciates the military way of life.',
  'Career military with strong family values and a desire for lasting love. Enjoy fitness, travel, and quality time with loved ones.',
  'Veteran with leadership experience and a heart for helping others. Looking for someone to share life\'s adventures with.',
  'Active duty service member looking for my soulmate. Believe in honor, respect, and building a strong foundation together.'
];

// Function to generate random user data
function generateUserData() {
  const isMale = Math.random() > 0.5;
  const firstName = isMale 
    ? africanNames.male[Math.floor(Math.random() * africanNames.male.length)]
    : africanNames.female[Math.floor(Math.random() * africanNames.female.length)];
  const lastName = africanSurnames[Math.floor(Math.random() * africanSurnames.length)];
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 1000)}@military.generated`;
  
  return {
    name: `${firstName} ${lastName}`,
    email,
    password: bcrypt.hashSync('GeneratedUser123!', 10),
    isGenerated: true,
    profile: {
      bio: bios[Math.floor(Math.random() * bios.length)],
      age: Math.floor(Math.random() * 20) + 25, // Age between 25-44
      location: africanCountries[Math.floor(Math.random() * africanCountries.length)],
      height: isMale 
        ? `${Math.floor(Math.random() * 8) + 68}"` // 5'8" to 6'3"
        : `${Math.floor(Math.random() * 6) + 62}"`, // 5'2" to 5'7"
      relationshipGoals: ['Serious Relationship', 'Marriage', 'Long-term Partnership'][Math.floor(Math.random() * 3)],
      verified: Math.random() > 0.3, // 70% verified
      profileCompleted: true,
      militaryProfile: {
        rank: militaryRanks[Math.floor(Math.random() * militaryRanks.length)],
        branch: militaryBranches[Math.floor(Math.random() * militaryBranches.length)],
        yearsOfService: Math.floor(Math.random() * 15) + 2, // 2-16 years
        occupation: militaryOccupations[Math.floor(Math.random() * militaryOccupations.length)],
        education: ['High School', 'Bachelor\'s Degree', 'Master\'s Degree', 'Military Academy'][Math.floor(Math.random() * 4)],
        deployments: Math.floor(Math.random() * 5), // 0-4 deployments
        currentBase: `${africanCountries[Math.floor(Math.random() * africanCountries.length)]} Military Base`
      },
      interests: generateInterests(),
      personalityTraits: generatePersonalityTraits()
    }
  };
}

function generateInterests() {
  const allInterests = [
    { name: 'Fitness', category: 'Health' },
    { name: 'Reading', category: 'Education' },
    { name: 'Traveling', category: 'Adventure' },
    { name: 'Cooking', category: 'Lifestyle' },
    { name: 'Music', category: 'Entertainment' },
    { name: 'Sports', category: 'Recreation' },
    { name: 'Photography', category: 'Creative' },
    { name: 'Hiking', category: 'Outdoor' },
    { name: 'Dancing', category: 'Entertainment' },
    { name: 'Volunteering', category: 'Community' },
    { name: 'Military History', category: 'Education' },
    { name: 'Leadership', category: 'Professional' }
  ];
  
  const numInterests = Math.floor(Math.random() * 5) + 3; // 3-7 interests
  const shuffled = allInterests.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, numInterests);
}

function generatePersonalityTraits() {
  const traits = [
    { trait: 'Extroversion', percentage: Math.floor(Math.random() * 100) },
    { trait: 'Agreeableness', percentage: Math.floor(Math.random() * 100) },
    { trait: 'Conscientiousness', percentage: Math.floor(Math.random() * 100) },
    { trait: 'Emotional Stability', percentage: Math.floor(Math.random() * 100) },
    { trait: 'Openness', percentage: Math.floor(Math.random() * 100) }
  ];
  return traits;
}

// Main function to populate database
async function populateDatabase() {
  console.log('🚀 Starting to populate database with 50 African military users...');
  console.log('📸 Using placeholder images (no API key required)');
  
  try {
    // Create 50 users
    for (let i = 0; i < 50; i++) {
      console.log(`Creating user ${i + 1}/50...`);
      
      const userData = generateUserData();
      
      // Create user
      const user = await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          password: userData.password,
          isGenerated: userData.isGenerated
        }
      });
      
      // Create profile
      const profile = await prisma.profile.create({
        data: {
          userId: user.id,
          bio: userData.profile.bio,
          age: userData.profile.age,
          location: userData.profile.location,
          height: userData.profile.height,
          relationshipGoals: userData.profile.relationshipGoals,
          verified: userData.profile.verified,
          profileCompleted: userData.profile.profileCompleted
        }
      });
      
      // Create military profile
      await prisma.militaryProfile.create({
        data: {
          profileId: profile.id,
          ...userData.profile.militaryProfile
        }
      });
      
      // Add placeholder photo
      const randomPhoto = placeholderImages[Math.floor(Math.random() * placeholderImages.length)];
      await prisma.photo.create({
        data: {
          profileId: profile.id,
          url: randomPhoto,
          isMain: true
        }
      });
      
      // Add interests
      for (const interest of userData.profile.interests) {
        await prisma.interest.create({
          data: {
            profileId: profile.id,
            name: interest.name,
            category: interest.category
          }
        });
      }
      
      // Add personality traits
      for (const trait of userData.profile.personalityTraits) {
        await prisma.personalityTrait.create({
          data: {
            profileId: profile.id,
            trait: trait.trait,
            percentage: trait.percentage
          }
        });
      }
      
      console.log(`✅ Created user: ${userData.name} (${userData.profile.militaryProfile.rank}, ${userData.profile.militaryProfile.branch})`);
    }
    
    console.log('\n🎉 Successfully created 50 African military users!');
    console.log('\n📊 Summary:');
    console.log('✅ All users marked as generated (isGenerated: true)');
    console.log('✅ Complete military profiles with ranks, branches, and service details');
    console.log('✅ Diverse African names and authentic military backgrounds');
    console.log('✅ Professional placeholder photos from Unsplash');
    console.log('✅ Realistic personality traits and interests');
    console.log('\n🔧 Next steps:');
    console.log('1. Check your app to see the new users');
    console.log('2. For real photos, get an Unsplash API key and use the full script');
    console.log('3. Run "node populate-users-demo.js cleanup" to remove when scaling');
    
  } catch (error) {
    console.error('❌ Error populating database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Function to clean up generated users
async function cleanupGeneratedUsers() {
  console.log('🗑️  Cleaning up generated users...');
  
  try {
    const result = await prisma.user.deleteMany({
      where: {
        isGenerated: true
      }
    });
    
    console.log(`✅ Deleted ${result.count} generated users`);
    console.log('🧹 Database cleaned up successfully!');
  } catch (error) {
    console.error('❌ Error cleaning up generated users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'cleanup') {
    cleanupGeneratedUsers();
  } else {
    populateDatabase();
  }
}

module.exports = { populateDatabase, cleanupGeneratedUsers };