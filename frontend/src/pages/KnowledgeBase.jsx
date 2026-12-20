
import { BookOpen, Laptop, ShieldCheck, Wifi } from "lucide-react";
import PageHeader from "../components/common/PageHeader";

const articles = [
  {
    title: "Troubleshooting office WiFi",
    category: "NETWORK",
    description: "Learn how to diagnose common wireless connectivity problems.",
    icon: Wifi,
  },
  {
    title: "Laptop performance optimization",
    category: "HARDWARE",
    description: "Improve system performance and troubleshoot slow devices.",
    icon: Laptop,
  },
  {
    title: "Account and password security",
    category: "SECURITY",
    description: "Learn how to protect your enterprise account.",
    icon: ShieldCheck,
  },
  {
    title: "Software installation guide",
    category: "SOFTWARE",
    description: "Follow the recommended software installation process.",
    icon: BookOpen,
  },
];

function KnowledgeBase() {
  return (
    <>
      <PageHeader
        eyebrow="SELF-SERVICE SUPPORT"
        title="Knowledge Base"
        description="Find useful articles and troubleshooting guides."
      />

      <div className="knowledge-grid">
        {articles.map(({ title, category, description, icon: Icon }) => (
          <article className="panel knowledge-card" key={title}>
            <div className="knowledge-icon">
              <Icon size={22} />
            </div>
            <span className="eyebrow">{category}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </>
  );
}

export default KnowledgeBase;
