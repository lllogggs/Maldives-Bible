import React from 'react';
import type { ResortEditorReview as ResortEditorReviewData } from '../types';

interface ResortEditorReviewProps {
  resortId: number;
  review?: ResortEditorReviewData;
}

const ResortEditorReview: React.FC<ResortEditorReviewProps> = ({ resortId, review }) => {
  if (!review || review.paragraphs.length === 0) return null;

  const headingId = `editor-review-title-${resortId}`;

  return (
    <article
      className="mb-8 border-t border-gray-200 pt-7"
      aria-labelledby={headingId}
    >
      <header>
        <p className="text-xs font-semibold text-gray-500">에디터 리뷰</p>
        <h2
          id={headingId}
          className="font-brand-heading mt-1.5 max-w-3xl text-xl leading-snug text-gray-900 sm:text-2xl"
        >
          {review.title}
        </h2>
        <p className="mt-2 max-w-[65ch] text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
          {review.dek}
        </p>
      </header>

      <div className="mt-5 max-w-[62ch] space-y-4 text-sm leading-7 text-gray-800 sm:text-base sm:leading-8">
        {review.paragraphs.map((paragraph, index) => (
          <p key={`${resortId}-editor-paragraph-${index}`}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
};

export default ResortEditorReview;
