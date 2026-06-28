require('dotenv').config();

fetch('https://sygdqcxfujctnktdqxgx.supabase.co/functions/v1/generate-reviewer', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  },
  body: JSON.stringify({
    title: 'Cybersecurity Basics',
    category: 'Technology',
    content: 'Cybersecurity protects systems from attacks. Key areas: firewalls filter traffic, encryption secures data, access control limits permissions. Common threats include malware, phishing, and ransomware.',
  }),
})
  .then(r => r.json())
  .then(data => {
    if (data.error) {
      console.error('ERROR:', data.error);
      return;
    }
    const r = data.reviewer;
    console.log('title:', r?.title);
    console.log('summary type:', typeof r?.summary);
    console.log('summary length:', r?.summary?.length);
    console.log('keyConcepts:', JSON.stringify(r?.keyConcepts));
    console.log('importantTerms count:', r?.importantTerms?.length);
    console.log('flashcards:', data.flashcards?.length);
    console.log('quiz questions:', data.quiz?.questions?.length);
    const schemaValid =
      typeof r?.summary === 'string' &&
      Array.isArray(r?.keyConcepts) &&
      Array.isArray(r?.importantTerms);
    console.log('SCHEMA VALID (matches app validator):', schemaValid);
  })
  .catch(console.error);
