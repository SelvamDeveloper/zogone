import Button from '../zogone/Button';
import './EmptyState.css';

type Props = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export default function EmptyState({ title, description, actionLabel, onAction }: Props) {
  return (
    <div className="zg-empty">
      <h2 className="zg-empty__title">{title}</h2>
      {description ? <p className="zg-empty__desc">{description}</p> : null}
      {actionLabel && onAction ? (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
