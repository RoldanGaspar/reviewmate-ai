import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ReviewerListScreen,
  NoteEditorScreen,
  ReviewerDetailScreen,
  DocumentHistoryScreen,
} from "../../features/reviewer/screens";

type ViewState = "list" | "editor" | "details" | "documents";

export default function TabReviewersIndex() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const [view, setView] = useState<ViewState>("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (params.view === "documents") {
      setView("documents");
      setSelectedId(null);
    } else if (params.reviewerId) {
      setSelectedId(params.reviewerId as string);
      setView("details");
    } else if (params.forceCreate === "true") {
      setSelectedId(null);
      setView("editor");
    } else {
      setView("list");
      setSelectedId(null);
    }
  }, [params.reviewerId, params.forceCreate, params.view]);

  const handleGenerationComplete = (id: string) => {
    router.setParams({ forceCreate: undefined, reviewerId: id });
    setSelectedId(id);
    setView("details");
  };

  const handleBackToList = () => {
    router.setParams({ forceCreate: undefined, reviewerId: undefined, view: undefined });
    setSelectedId(null);
    setView("list");
  };

  if (view === "documents") {
    return <DocumentHistoryScreen />;
  }

  if (view === "editor") {
    return (
      <NoteEditorScreen
        onGenerationComplete={handleGenerationComplete}
        onCancel={handleBackToList}
      />
    );
  }

  if (view === "details" && selectedId) {
    return (
      <ReviewerDetailScreen
        reviewerId={selectedId}
        onBack={handleBackToList}
      />
    );
  }

  return <ReviewerListScreen />;
}
