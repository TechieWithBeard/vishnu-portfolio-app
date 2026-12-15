export type VisitorPersona =
  | 'hiring_lead'
  | 'technical_peer'
  | 'product_founder'
  | 'ai_explorer'
  | 'general_explorer';

export type MatchStatus = 'exact' | 'strong' | 'transferable' | 'gap';

export interface CompatibilityDimension {
  id: string;
  label: string;
  score: number;
  matchedTerms: string[];
  summary: string;
}

export interface RequirementEvidence {
  requirement: string;
  status: MatchStatus;
  confidence: number;
  evidence: string;
  source?: string;
}

export interface CompatibilityChartData {
  overallScore: number;
  verdict: string;
  summary: string;
  detectedKeywords: string[];
  dimensions: CompatibilityDimension[];
  requirements: RequirementEvidence[];
}

export interface DynamicMetricItem {
  value: string;
  label: string;
  context?: string;
}

export interface DynamicExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  highlights: string[];
  tech: string[];
  matchedTech: string[];
  relevanceScore: number;
}

export interface DynamicProjectItem {
  id: string;
  title: string;
  description: string;
  role: string;
  tech: string[];
  matchedTech: string[];
  highlights: string[];
  github: string | null;
  liveDemo: string | null;
  category: string;
}

export interface DynamicDemoItem {
  id: string;
  title: string;
  description: string;
  type: string;
  url?: string;
  deeplink: string;
  tech: string[];
  matchedTech: string[];
  tags: string[];
}

export interface DynamicSkillGroup {
  category: string;
  categoryLabel: string;
  items: string[];
  matchedItems: string[];
}

export interface ArchitectureNodeItem {
  step: string;
  title: string;
  layer: string;
  detail: string;
  tags: string[];
}

export type DynamicSectionBlock =
  | {
      id: string;
      type: 'summary_hero';
      eyebrow: string;
      headline: string;
      narrative: string;
      personaLabel: string;
      keyHighlights: string[];
      quickActions: Array<{ label: string; href: string; external?: boolean; variant?: 'primary' | 'secondary' }>;
    }
  | {
      id: string;
      type: 'compatibility_chart';
      title: string;
      subtitle: string;
      data: CompatibilityChartData;
    }
  | {
      id: string;
      type: 'metrics_strip';
      title: string;
      items: DynamicMetricItem[];
    }
  | {
      id: string;
      type: 'experience_timeline';
      title: string;
      subtitle: string;
      items: DynamicExperienceItem[];
    }
  | {
      id: string;
      type: 'skills_matrix';
      title: string;
      subtitle: string;
      groups: DynamicSkillGroup[];
    }
  | {
      id: string;
      type: 'projects_showcase';
      title: string;
      subtitle: string;
      items: DynamicProjectItem[];
    }
  | {
      id: string;
      type: 'live_demos';
      title: string;
      subtitle: string;
      items: DynamicDemoItem[];
    }
  | {
      id: string;
      type: 'architecture_blueprint';
      title: string;
      subtitle: string;
      nodes: ArchitectureNodeItem[];
    }
  | {
      id: string;
      type: 'contact_cta';
      title: string;
      description: string;
      email: string;
      linkedin: string;
      github: string;
    };

export type CompositionTier =
  | 'predefined-curated'
  | 'cache-hit'
  | 'ai-live'
  | 'predefined-complete-view'
  | 'domain-mismatch'
  | 'security-guard';

export interface GovernanceMetadata {
  tier: CompositionTier;
  cacheKey: string;
  cacheHit: boolean;
  aiUsedThisRequest: boolean;
  aiBudgetUsed: number;
  aiBudgetLimit: number;
  aiBudgetRemaining: number;
  extractedSkills: string[];
  guardNote?: string;
}

export interface DynamicUiResponse {
  query: string;
  normalizedQuery?: string;
  visitorOrg?: string | null;
  persona: VisitorPersona;
  personaLabel: string;
  intent: 'role_evaluation' | 'architecture_deep_dive' | 'ai_systems' | 'delivery_impact' | 'off_domain' | 'overview';
  generationMode: 'ai-enhanced' | 'semantic-engine';
  aiProvider?: string;
  governance?: GovernanceMetadata;
  generatedAt: string;
  suggestedFollowUps: string[];
  sections: DynamicSectionBlock[];
}
