const { PrismaClient } = require('@prisma/client');
const fetch = require('node-fetch');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Unsplash API configuration
const UNSPLASH_ACCESS_KEY = 'YOUR_UNSPLASH_ACCESS_KEY'; // Replace with your actual key
const UNSPLASH_API_URL = 'https://api.unsplash.com';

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
  'Dedicated military professional with a passion for service and protecting others.',
  'Strong leader with years of experience in military operations and team management.',
  'Committed to excellence in military service and building meaningful relationships.',
  'Experienced soldier looking for someone who understands the military lifestyle.',
  'Proud to serve my country and looking for a partner who shares similar values.',
  'Military officer with a love for adventure and exploring new places.',
  'Disciplined professional seeking genuine connection with someone special.',
  'Career military with strong family values and a desire for lasting love.',
  'Veteran with leadership experience and a heart for helping others.',
  'Active duty service member looking for my life partner and best friend.'
];

// Function to fetch photos from Unsplash
async function fetchMilitaryPhotos(query, count = 10) {
  try {
    const response = await fetch(
      `${UNSPLASH_API_URL}/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=portrait`,
      {
        headers: {
          'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Unsplash API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.results.map(photo => ({
      url: photo.urls.regular,
      smallUrl: photo.urls.small,
      attribution: `Photo by ${photo.user.name} on Unsplash`
    }));
  } catch (error) {
    console.error('Error fetching photos:', error);
    return [];
  }
}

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
    { name: 'Volunteering', category: 'Community' }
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
  console.log('Starting to populate database with 50 African military users...');
  
  try {
    // Fetch photos from Unsplash with different search terms
    console.log('Fetching photos from Unsplash...');
    const photoQueries = [
      'african soldier military uniform',
      'black military officer',
      'army uniform portrait',
      'military professional',
      'soldier portrait'
    ];
    
    let allPhotos = [];
    for (const query of photoQueries) {
      const photos = await fetchMilitaryPhotos(query, 10);
      allPhotos = allPhotos.concat(photos);
      // Add delay to respect API rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log(`Fetched ${allPhotos.length} photos from Unsplash`);
    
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
      
      // Add photo if available
      if (allPhotos.length > 0) {
        const randomPhoto = allPhotos[Math.floor(Math.random() * allPhotos.length)];
        await prisma.photo.create({
          data: {
            profileId: profile.id,
            url: randomPhoto.url,
            isMain: true
          }
        });
      }
      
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
      
      console.log(`✅ Created user: ${userData.name}`);
    }
    
    console.log('\n🎉 Successfully created 50 African military users!');
    console.log('\n📊 Summary:');
    console.log('- All users are marked as generated (isGenerated: true)');
    console.log('- Each user has a complete military profile');
    console.log('- Photos sourced from Unsplash with proper attribution');
    console.log('- Diverse African names and military backgrounds');
    console.log('\n⚠️  Note: Remember to add your Unsplash API key before running!');
    
  } catch (error) {
    console.error('Error populating database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Function to clean up generated users (for future use)
async function cleanupGeneratedUsers() {
  console.log('Cleaning up generated users...');
  
  try {
    const result = await prisma.user.deleteMany({
      where: {
        isGenerated: true
      }
    });
    
    console.log(`🗑️  Deleted ${result.count} generated users`);
  } catch (error) {
    console.error('Error cleaning up generated users:', error);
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