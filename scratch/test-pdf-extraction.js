require('dotenv').config();

fetch('https://sygdqcxfujctnktdqxgx.supabase.co/functions/v1/generate-reviewer', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  },
  body: JSON.stringify({
    title: 'CC106 Finals',
    category: 'Technology',
    content: 'Fallback content',
    storagePath: 'fdfd7bba-369d-49a3-a0eb-10abe913147e/1782483233399-cc106-finals.pdf'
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
    console.log('summary length:', r?.summary?.length);
    console.log('summary preview:', r?.summary?.substring(0, 150));
    console.log('keyConcepts:', JSON.stringify(r?.keyConcepts));
    console.log('importantTerms count:', r?.importantTerms?.length);
    console.log('flashcards:', data.flashcards?.length);
    console.log('quiz questions:', data.quiz?.questions?.length);
  })
  .catch(console.error);
