export interface ReviewerFormValues {
  title: string;
  selectedTopic: string;
  content: string;
}

export interface ReviewerFormErrors {
  title?: string;
  content?: string;
}

export interface NoteDraft {
  title: string;
  selectedTopic: string;
  content: string;
  storagePath?: string;
}
