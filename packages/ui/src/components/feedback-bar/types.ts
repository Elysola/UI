export interface EditOnGitHubProps {
  href: string;
  label?: string;
  class?: string;
}

export interface FeedbackBarProps {
  editUrl?: string;
  issueUrl?: string;
  updatedAt?: string;
  pageUrl?: string;
  showShare?: boolean;
  showFeedback?: boolean;
  class?: string;
}
