import { Button } from '../design-system/components/Button';
import { EmptyState } from '../design-system/components/EmptyState';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className="page">
      <EmptyState title="This reel is empty" action={<Button to="/" variant="primary">Back to home</Button>}>
        There’s no page at this address. It may have moved, or the link has a typo.
      </EmptyState>
    </div>
  );
}
