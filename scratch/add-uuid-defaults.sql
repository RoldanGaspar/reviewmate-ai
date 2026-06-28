-- Run this script in the Supabase SQL Editor to add the missing UUID defaults.
-- This resolves the 'null value in column "id" violates not-null constraint' error.

ALTER TABLE public.flashcards 
ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.quizzes 
ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE public.quiz_questions 
ALTER COLUMN id SET DEFAULT gen_random_uuid();
