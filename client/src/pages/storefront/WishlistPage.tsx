import { Link } from 'react-router-dom';
import { paths } from '../../routes/paths';
import EmptyState from '../../components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';

export default function WishlistPage() {
  const navigate = useNavigate();
  return (
    <div className="zg-container">
      <EmptyState
        title="Wishlist is empty"
        description="Save numbered pieces here when wishlist sync ships with accounts."
        actionLabel="Browse shop"
        onAction={() => navigate(paths.shop)}
      />
      <p style={{ textAlign: 'center', marginBottom: 64 }}>
        <Link to={paths.home}>Back home</Link>
      </p>
    </div>
  );
}
