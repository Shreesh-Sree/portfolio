export interface Project {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  metrics?: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  type: string;
  summary: string;
  highlights: string[];
}

export interface Thought {
  id: string;
  title: string;
  slug: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string;
  tags: string[];
}

export interface TechCategory {
  category: string;
  items: string[];
}

export interface PortfolioData {
  profile: {
    name: string;
    handle: string;
    role: string;
    location: string;
    status: string;
    bio: string;
    email: string;
    github: string;
    linkedin: string;
    x: string;
  };
  projects: Project[];
  experiences: Experience[];
  techStack: TechCategory[];
  thoughts: Thought[];
  achievements: { title: string; detail: string; year: string }[];
}

export const fallbackPortfolio: PortfolioData = {
  profile: {
    name: 'Sreesanth R',
    handle: 'Shreesh-Sree',
    role: 'Backend Systems & AI Infrastructure Engineer',
    location: 'Chennai, India',
    status: 'Building distributed systems & agentic infra',
    bio: 'Co-Founder at AlgoQX. I design and operate high-throughput distributed backends, sandboxed code execution engines, LLM inference infrastructure, and self-hosted cloud-native platforms.',
    email: 'shreesh.exe22@gmail.com',
    github: 'https://github.com/Shreesh-Sree',
    linkedin: 'https://linkedin.com/in/shreesh-sree',
    x: 'https://x.com/shreesh_sree',
  },
  projects: [
    {
      id: 'aethercode',
      title: 'AetherCode',
      slug: 'aethercode',
      tagline: '12-microservice coding assessment & sandboxed execution platform',
      description:
        'Distributed online judge and proctored assessment platform built with 12 Go microservices, gRPC + grpc-gateway, NATS JetStream, RabbitMQ, PostgreSQL, and go-judge sandboxes running on k3s.',
      metrics: '12 Go services · k3s · sub-50ms judge dispatch',
      tech: ['Go', 'gRPC', 'NATS', 'PostgreSQL', 'Redis', 'k3s', 'Next.js'],
      githubUrl: 'https://github.com/stjosephsplacements/AetherCode',
      liveUrl: 'https://aethercode.stjosephsplacements.in',
      featured: true,
    },
    {
      id: 'rustfs-cluster',
      title: 'Global RustFS S3 Cluster',
      slug: 'rustfs-cluster',
      tagline: '4-node distributed S3-compatible object storage with Nginx LB',
      description:
        'Self-hosted, Apache 2.0 S3-compatible object storage cluster replacing MinIO across internal infrastructure over WireGuard.',
      metrics: '4-node erasure coded · S3 API + Console',
      tech: ['RustFS', 'Nginx', 'Docker', 'WireGuard'],
      featured: true,
    },
    {
      id: 'algoqx',
      title: 'AlgoQX Platform',
      slug: 'algoqx',
      tagline: 'Placement readiness, AI evaluation & campus engineering suite',
      description:
        'End-to-end technical assessment and AI evaluation platform powering campus placements with automated grading, telemetry, and multi-tenant isolation.',
      metrics: 'Multi-tenant · Automated CI/CD · ArgoCD',
      tech: ['Go', 'Python', 'FastAPI', 'PostgreSQL', 'ArgoCD', 'Cloudflare'],
      liveUrl: 'https://platform.stjosephsplacements.in',
      featured: true,
    },
    {
      id: 'llm-infra',
      title: 'Hybrid AI & Agentic Gateway',
      slug: 'llm-infra',
      tagline: 'Self-hosted LLM inference & MCP tool-calling pipelines',
      description:
        'Multi-provider LLM routing, RAG pipelines with pgvector/Qdrant, and MCP-connected agentic workflows with strict role-based tool sandboxing.',
      metrics: 'vLLM · pgvector · MCP',
      tech: ['Python', 'PyTorch', 'LangGraph', 'pgvector', 'MCP', 'Docker'],
      featured: false,
    },
  ],
  experiences: [
    {
      id: 'algoqx-cofounder',
      role: 'Co-Founder & Systems Architect',
      company: 'AlgoQX',
      period: '2025 — Present',
      type: 'Leadership / Systems',
      summary:
        'Architecting distributed assessment infrastructure, Go/gRPC microservices, k3s bare-metal clusters, and AI-assisted evaluation pipelines.',
      highlights: [
        'Designed 12-service Go + gRPC + NATS backend with automated k3s GitOps deployments',
        'Built multi-node PostgreSQL HA + PgBouncer + WireGuard private mesh across server & workstation',
      ],
    },
    {
      id: 'hackerrank-lead',
      role: 'Technical Lead',
      company: 'HackerRank Campus Crew',
      period: '2024 — Present',
      type: 'Community / Engineering',
      summary:
        'Leading competitive programming, systems workshops, and campus-wide coding contests.',
      highlights: [
        'Organized large-scale algorithmic contests and backend systems bootcamps',
        'Mentored peers on Go, distributed systems, and production Linux infrastructure',
      ],
    },
  ],
  techStack: [
    { category: 'Languages', items: ['Go', 'Python', 'TypeScript', 'C++', 'SQL', 'Bash'] },
    { category: 'Backend & RPC', items: ['gRPC', 'net/http', 'FastAPI', 'Gin', 'NATS', 'RabbitMQ'] },
    { category: 'Data & Storage', items: ['PostgreSQL', 'pgvector', 'Redis', 'RustFS (S3)', 'Qdrant'] },
    { category: 'Infra & DevOps', items: ['Kubernetes (k3s)', 'Docker', 'ArgoCD', 'Terraform', 'WireGuard', 'Cloudflare'] },
    { category: 'AI & Agents', items: ['PyTorch', 'LangGraph', 'MCP', 'vLLM', 'RAG'] },
  ],
  thoughts: [
    {
      id: 'migrating-minio-to-rustfs',
      title: 'Why We Replaced MinIO with a 4-Node RustFS Cluster',
      slug: 'migrating-minio-to-rustfs',
      date: '2026-12-02',
      readTime: '4 min read',
      excerpt:
        'Notes from deploying a 4-node Apache-2.0 RustFS S3 cluster behind Nginx over a WireGuard private mesh.',
      content:
        'When MinIO shifted away from its community edition, we needed a drop-in S3-compatible object store with a clean Apache 2.0 license and low memory overhead. RustFS gave us erasure-coded 4-node storage with an Nginx gateway in front of port 9000.',
      tags: ['Storage', 'RustFS', 'Infrastructure'],
    },
    {
      id: 'aethercode-12-microservices',
      title: 'Inside AetherCode: 12 Go Microservices & Sandboxed Execution',
      slug: 'aethercode-12-microservices',
      date: '2026-11-28',
      readTime: '6 min read',
      excerpt:
        'How we structure gRPC, grpc-gateway, NATS, and go-judge on bare-metal k3s for low-latency code execution.',
      content:
        'Splitting AetherCode into focused Go services communicating over gRPC and NATS JetStream lets us scale execution workers independently from identity, question-bank, and assessment state.',
      tags: ['Go', 'gRPC', 'k3s', 'Architecture'],
    },
  ],
  achievements: [
    { title: 'Bare-Metal k3s Production Cluster', detail: 'Multi-tenant campus platform serving assessments, LMS, and CI/CD runners', year: '2026' },
    { title: 'HackerRank Campus Crew Lead', detail: 'Technical Lead mentoring students in DSA & systems engineering', year: '2025' },
  ],
};
