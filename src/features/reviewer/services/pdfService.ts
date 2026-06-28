import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Reviewer, Flashcard, Quiz } from "../../../types";

export const pdfService = {
  /**
   * Generates a clean, print-styled HTML template representing the reviewer,
   * its flashcards, practice quiz (questions only), and a separate answer key page.
   */
  generateReviewerHtml: (
    reviewer: Reviewer,
    flashcards: Flashcard[],
    quiz?: Quiz
  ): string => {
    const cleanTitle = reviewer.title.replace(/\[[^\]]+\]\s*/, "");
    const category = reviewer.title.match(/\[([^\]]+)\]/)?.[1] ?? "General Study";
    const dateStr = new Date(reviewer.createdAt).toLocaleDateString("en-US", {
      dateStyle: "medium",
    });

    let contentHtml = `
      <h3>Summary</h3>
      <p>${reviewer.summary || "No summary provided."}</p>
    `;

    if (Array.isArray(reviewer.keyConcepts) && reviewer.keyConcepts.length > 0) {
      contentHtml += `
        <h3>Key Concepts</h3>
        <ul>
          ${reviewer.keyConcepts.map((c) => `<li>${c}</li>`).join("\n")}
        </ul>
      `;
    }

    if (Array.isArray(reviewer.importantTerms) && reviewer.importantTerms.length > 0) {
      contentHtml += `
        <h3>Important Terms</h3>
        <ul>
          ${reviewer.importantTerms.map((t) => `<li><strong>${t.term}</strong>: ${t.definition}</li>`).join("\n")}
        </ul>
      `;
    }

    // Flashcards Section
    let flashcardsHtml = "";
    if (flashcards.length > 0) {
      flashcardsHtml = `
        <div class="section page-break">
          <h2>🎴 Flashcard Study Pack</h2>
          <div class="cards-grid">
            ${flashcards
              .map(
                (card, idx) => `
              <div class="card-item">
                <div class="card-num">Card ${idx + 1}</div>
                <div class="card-q"><strong>Q:</strong> ${card.question}</div>
                <div class="card-a"><strong>A:</strong> ${card.answer}</div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    // Practice Quiz Section (Questions only for testing recall)
    let quizHtml = "";
    let answerKeyHtml = "";
    if (quiz && quiz.questions && quiz.questions.length > 0) {
      quizHtml = `
        <div class="section page-break">
          <h2>📝 Practice Quiz</h2>
          <p class="quiz-title">${quiz.title}</p>
          <div class="quiz-questions">
            ${quiz.questions
              .map(
                (q, idx) => `
              <div class="quiz-item">
                <div class="quiz-q">${idx + 1}. ${q.question}</div>
                <div class="quiz-options">
                  ${q.options
                    .map(
                      (opt) => `
                    <div class="quiz-opt">
                      <span class="opt-box"></span>
                      ${opt}
                    </div>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;

      // Answer Key Section (Placed at the very end on a separate page)
      answerKeyHtml = `
        <div class="section page-break">
          <h2>🔑 Quiz Answer Key</h2>
          <div class="quiz-answers">
            ${quiz.questions
              .map(
                (q, idx) => `
              <div class="answer-item">
                <div class="answer-q"><strong>Question ${idx + 1}:</strong> ${q.question}</div>
                <div class="answer-correct"><strong>Correct Answer:</strong> <span class="correct-badge">${q.options[q.correctAnswer]}</span></div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${reviewer.title}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1f2937;
            line-height: 1.6;
            margin: 0;
            padding: 40px;
            background-color: #ffffff;
          }
          .header {
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .category-badge {
            display: inline-block;
            background-color: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
            padding: 4px 12px;
            border-radius: 16px;
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 10px;
          }
          h1 {
            margin: 0 0 10px 0;
            font-size: 28px;
            color: #111827;
          }
          .meta-info {
            font-size: 14px;
            color: #6b7280;
          }
          h2 {
            color: #111827;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 8px;
            margin-top: 40px;
            margin-bottom: 20px;
          }
          h3 {
            color: #1f2937;
            margin-top: 30px;
          }
          h4 {
            color: #4b5563;
          }
          p, li {
            font-size: 16px;
            color: #374151;
          }
          ul {
            padding-left: 20px;
          }
          li {
            margin-bottom: 8px;
          }
          .cards-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .card-item {
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 16px;
            background-color: #f9fafb;
          }
          .card-num {
            font-size: 12px;
            text-transform: uppercase;
            font-weight: bold;
            color: #3b82f6;
            margin-bottom: 8px;
          }
          .card-q {
            font-size: 16px;
            margin-bottom: 8px;
            color: #111827;
          }
          .card-a {
            font-size: 15px;
            color: #4b5563;
            border-top: 1px dashed #e5e7eb;
            padding-top: 8px;
          }
          .quiz-title {
            font-weight: bold;
            color: #4b5563;
            margin-bottom: 20px;
          }
          .quiz-item {
            margin-bottom: 25px;
            padding: 15px;
            border-left: 3px solid #3b82f6;
            background-color: #f3f4f6;
          }
          .quiz-q {
            font-weight: bold;
            font-size: 16px;
            color: #111827;
            margin-bottom: 12px;
          }
          .quiz-opt {
            font-size: 15px;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
          }
          .opt-box {
            display: inline-block;
            width: 14px;
            height: 14px;
            border: 1.5px solid #9ca3af;
            border-radius: 50%;
            margin-right: 10px;
            flex-shrink: 0;
          }
          .answer-item {
            border-bottom: 1px solid #e5e7eb;
            padding: 16px 0;
          }
          .answer-q {
            font-size: 16px;
            color: #111827;
            margin-bottom: 6px;
          }
          .answer-correct {
            font-size: 15px;
            color: #059669;
          }
          .correct-badge {
            background-color: #ecfdf5;
            color: #059669;
            padding: 2px 8px;
            border-radius: 4px;
            font-weight: bold;
            display: inline-block;
          }
          .footer {
            margin-top: 60px;
            border-top: 1px solid #e5e7eb;
            padding-top: 20px;
            text-align: center;
            font-size: 12px;
            color: #9ca3af;
          }
          @media print {
            body {
              padding: 0;
            }
            .page-break {
              page-break-before: always;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="category-badge">${category}</div>
          <h1>${cleanTitle}</h1>
          <div class="meta-info">Generated by ReviewMate AI on ${dateStr}</div>
        </div>

        <div class="section">
          <h2>📝 Reviewer Summary</h2>
          ${contentHtml}
        </div>

        ${flashcardsHtml}

        ${quizHtml}

        ${answerKeyHtml}

        <div class="footer">
          ReviewMate Study Assistant — Build Smarter Study Habits
        </div>
      </body>
      </html>
    `;
  },

  /**
   * Generates a PDF file from the reviewer study pack and presents the
   * system sharing dialog to print, save, or forward the document.
   */
  exportToPdf: async (
    reviewer: Reviewer,
    flashcards: Flashcard[],
    quiz?: Quiz
  ): Promise<boolean> => {
    try {
      // 1. Generate the fully formatted HTML string
      const html = pdfService.generateReviewerHtml(reviewer, flashcards, quiz);

      // 2. Generate PDF document using Expo Print
      const { uri } = await Print.printToFileAsync({ html });

      // 3. Prompt user with sharing sheet
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: `Export Reviewer: ${reviewer.title}`,
          UTI: "com.adobe.pdf",
        });
        return true;
      } else {
        console.warn("[PDF SERVICE] sharing service not available on this device.");
        return false;
      }
    } catch (err) {
      console.error("[PDF SERVICE] error in exportToPdf:", err);
      throw err;
    }
  },
};
