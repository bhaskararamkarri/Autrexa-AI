import React from 'react';
import { Bot, Sparkles, Shield, Database, Search } from 'lucide-react';

export interface AgentMetric {
  responseTime: string;
  successRate: number;
  totalTasks: number;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  stats: string;
  baseMetrics: AgentMetric;
  longDescription: string;
  features: string[];
  techStack: string[];
  historicalData: number[];
}

export const AGENTS: Agent[] = [
  {
    id: 'astra',
    name: "Astra",
    role: "Lead Qualification Specialist",
    description: "Instantly engages inbound leads via WhatsApp or Email. Astra qualifies prospects, answers common questions, and schedules meetings in your CRM.",
    icon: React.createElement(Sparkles, { className: "w-6 h-6 text-cyan-400" }),
    color: "from-blue-500 to-cyan-400",
    stats: "85% Conversion",
    baseMetrics: {
      responseTime: "1.2s",
      successRate: 94,
      totalTasks: 12450
    },
    longDescription: "Astra is engineered for high-velocity sales environments. Utilizing advanced Natural Language Understanding, she can discern intent within milliseconds and route leads with surgical precision. Integration with major CRMs ensures zero data leakage and immediate follow-up loops.",
    features: [
      "Real-time whatsapp & email engagement",
      "Dynamic lead scoring & routing",
      "Native integration with Salesforce & Hubspot",
      "Automated meeting scheduling & calendar sync",
      "Sentiment analysis & objection handling"
    ],
    techStack: ["GPT-4o", "DeepRouter", "CRM Sync", "NLP Core"],
    historicalData: [82, 85, 84, 88, 91, 94]
  },
  {
    id: 'nexus',
    name: "Nexus",
    role: "Sales Closing Agent",
    description: "Follows up with cold or stale leads. Nexus uses emotive language and deep product knowledge to handle objections and secure deposits.",
    icon: React.createElement(Bot, { className: "w-6 h-6 text-indigo-400" }),
    color: "from-indigo-600 to-purple-500",
    stats: "24/7 Availability",
    baseMetrics: {
      responseTime: "0.8s",
      successRate: 88,
      totalTasks: 8920
    },
    longDescription: "Nexus specializes in the psychological aspects of the sale. Trained on thousands of successful closing scripts, he adapts his tone and pressure based on prospect feedback. He excels at reviving 'lost' opportunities and maintaining brand voice consistency across all channels.",
    features: [
      "Stale lead re-engagement campaigns",
      "Emotive language processing",
      "Automated follow-up sequences",
      "Dynamic discount & offer generation",
      "Voice consistency across all channels"
    ],
    techStack: ["Llama 3", "PersuasionEngine", "Voice Synthesis", "Sentiment API"],
    historicalData: [75, 78, 80, 84, 86, 88]
  },
  {
    id: 'helix',
    name: "Helix",
    role: "Support & Satisfaction",
    description: "A specialized agent that handles documentation, ticket resolution, and customer satisfaction surveys autonomously.",
    icon: React.createElement(Shield, { className: "w-6 h-6 text-emerald-400" }),
    color: "from-emerald-500 to-teal-400",
    stats: "< 2min Response",
    baseMetrics: {
      responseTime: "450ms",
      successRate: 99,
      totalTasks: 42100
    },
    longDescription: "Helix represents the gold standard in AI customer support. By accessing your entire internal knowledge base in real-time, she provides accurate, empathetic, and multi-lingual support that rivals human agents. Her built-in feedback loop ensures she learns from every interaction.",
    features: [
      "24/7 autonomous ticket resolution",
      "Knowledge base vectorization",
      "Multi-lingual empathetic responses",
      "Automated CSAT surveys",
      "Escalation routing to human agents"
    ],
    techStack: ["RAG Cluster", "VectorDB", "Multi-Lang v2", "FeedbackLoop"],
    historicalData: [95, 96, 98, 99, 99, 99]
  },
  {
    id: 'cortex',
    name: "Cortex",
    role: "Operations Orchestrator",
    description: "The brains behind the operation. Cortex links your Slack, CRM, and internal tools to automate repetitive tasks and data entry.",
    icon: React.createElement(Database, { className: "w-6 h-6 text-amber-400" }),
    color: "from-amber-500 to-orange-400",
    stats: "100% Accuracy",
    baseMetrics: {
      responseTime: "120ms",
      successRate: 100,
      totalTasks: 156000
    },
    longDescription: "Cortex is the silent engine of efficiency. Designed for complex logic branches and heavy data throughput, he orchestrates workflows across hundreds of API endpoints simultaneously. His zero-error tolerance makes him ideal for financial data and mission-critical operations.",
    features: [
      "No-code API integration engine",
      "Cross-platform workflow orchestration",
      "Heavy data processing & transformation",
      "Zero-error tolerance logic gates",
      "Real-time slack and webhook alerts"
    ],
    techStack: ["LogicGrid", "API Forge", "Parallel Proc", "AuthGuard"],
    historicalData: [100, 100, 100, 100, 100, 100]
  },
  {
    id: 'marketing',
    name: "Marketing Maestro",
    role: "SEO & Content Strategist",
    description: "Optimizes content for maximum visibility and improves search rankings autonomously. It identifies high-impact keywords and generates high-performing content structures.",
    icon: React.createElement(Search, { className: "w-6 h-6 text-orange-400" }),
    color: "from-orange-500 to-yellow-400",
    stats: "10x Content Reach",
    baseMetrics: {
      responseTime: "2.4s",
      successRate: 91,
      totalTasks: 5320
    },
    longDescription: "Marketing Maestro doesn't just write; he strategizes. By analyzing real-time search trends and competitor gaps, he constructs content architectures that dominate SERPs. His data-driven approach to SEO ensures your brand stays at the forefront of customer discovery.",
    features: [
      "Autonomous keyword gap analysis",
      "On-page SEO optimization",
      "High-performing structure generation",
      "Real-time search trend monitoring",
      "Auto-publishing to major CMS platforms"
    ],
    techStack: ["SEO Analyzer", "Trend Hunter", "Semantic Core", "Keyword Matrix"],
    historicalData: [60, 70, 75, 82, 88, 91]
  }
];
