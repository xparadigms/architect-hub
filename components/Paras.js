import { paragraphs } from '@/lib/text';

// Renders running text as paragraphs of at most three sentences each.
export default function Paras({ text, className, style }) {
  return paragraphs(text).map((p, i) => <p key={i} className={className} style={style}>{p}</p>);
}
