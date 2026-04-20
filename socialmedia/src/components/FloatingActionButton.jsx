/**
 * FloatingActionButton.jsx
 *
 * A fixed-position button in the bottom-right corner
 * that opens the create-post modal.
 */

import { Plus } from 'lucide-react';

export default function FloatingActionButton({ onClick }) {
  return (
    <button className="fab" onClick={onClick} aria-label="Create new post" title="New post">
      <Plus size={28} />
    </button>
  );
}
