require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testPersistence() {
  const email = `test${Date.now()}@gmail.com`;
  console.log('Signing up...', email);
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: 'password123',
  });

  if (authError) {
    console.error('Signup failed:', authError);
    return;
  }

  const userId = authData.user.id;
  console.log('Logged in user:', userId);

  // 1. Create Reviewer
  const reviewerRow = {
    user_id: userId,
    title: '[Test] My Reviewer',
    summary: 'A test reviewer',
    key_concepts: ['A', 'B'],
    important_terms: ['C', 'D']
  };

  const { data: savedRev, error: revErr } = await supabase
    .from('reviewers')
    .insert(reviewerRow)
    .select('*')
    .single();

  if (revErr) {
    console.error('Reviewer insert failed:', revErr);
    return;
  }

  const finalReviewerId = savedRev.id;
  console.log('Reviewer inserted:', finalReviewerId);

  // 2. Create Flashcards
  const flashcardRows = [
    {
      user_id: userId,
      reviewer_id: finalReviewerId,
      question: 'Test Q1',
      answer: 'Test A1',
      // id: undefined // Supposedly dropped by JSON.stringify
    },
    {
      user_id: userId,
      reviewer_id: finalReviewerId,
      question: 'Test Q2',
      answer: 'Test A2',
    }
  ];

  console.log('Inserting Flashcards:', flashcardRows);

  const { data: savedCards, error: cardErr } = await supabase
    .from('flashcards')
    .insert(flashcardRows)
    .select('*');

  if (cardErr) {
    console.error('Flashcard insert failed:', cardErr);
    // return; // Don't return, keep going to see quiz errors
  } else {
    console.log('Flashcards inserted:', savedCards?.length);
  }

  // 3. Create Quiz
  const quizRow = {
    user_id: userId,
    reviewer_id: finalReviewerId,
    title: 'Test Quiz'
  };

  const { data: savedQuiz, error: quizErr } = await supabase
    .from('quizzes')
    .insert(quizRow)
    .select('*')
    .single();

  if (quizErr) {
    console.error('Quiz insert failed:', quizErr);
    return;
  }
  
  console.log('Quiz inserted:', savedQuiz.id);

  // 4. Create Quiz Questions
  const questionRows = [
    {
      quiz_id: savedQuiz.id,
      question: 'Test QQ1',
      options: ['A', 'B', 'C', 'D'],
      correct_answer: 0
    }
  ];

  const { data: savedQQ, error: qqErr } = await supabase
    .from('quiz_questions')
    .insert(questionRows)
    .select('*');

  if (qqErr) {
    console.error('Quiz Question insert failed:', qqErr);
  } else {
    console.log('Quiz Questions inserted:', savedQQ?.length);
  }
}

testPersistence().catch(console.error);
