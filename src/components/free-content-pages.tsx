import Link from "next/link";
import { ArrowRight, BookOpenText } from "lucide-react";

type FreeContentPageProps = {
  title: string;
  description: string;
  emptyTitle: string;
  relatedHref: string;
  relatedLabel: string;
};

export function FreeContentPage({
  title,
  description,
  emptyTitle,
  relatedHref,
  relatedLabel,
}: FreeContentPageProps) {
  return (
    <div className="container content-page">
      <div className="page-intro">
        <div className="breadcrumbs">
          <Link href="/">Home</Link><span>/</span><span>Free Content</span><span>/</span><span>{title}</span>
        </div>
        <span className="section-kicker">FREE CONTENT</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <section className="empty-state" aria-live="polite">
        <BookOpenText size={30} aria-hidden="true" />
        <h2>{emptyTitle}</h2>
        <p>New items will appear here after they have been reviewed and published.</p>
        <Link className="card-link" href={relatedHref}>{relatedLabel} <ArrowRight size={16} /></Link>
      </section>
    </div>
  );
}
