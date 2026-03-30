import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../utils/helpers';

const CATEGORY_ICONS = {
  Home: '🏠',
  Trip: '✈️',
  Office: '💼',
  Sports: '⚽',
  Others: '📋',
};

export default function GroupCard({ group, isFav, onToggleFav }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/groups/${group._id}`)}
      className="card cursor-pointer transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-xl">
            {CATEGORY_ICONS[group.groupCategory] || '📋'}
          </span>
          <div>
            <h3 className="font-semibold text-gray-900">{group.groupName}</h3>
            <p className="text-xs text-gray-500">{group.groupCategory} &middot; {group.groupCurrency}</p>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav(group._id);
          }}
          className="text-xl transition-transform hover:scale-110"
          title={isFav ? 'Remove from favourites' : 'Add to favourites'}
        >
          {isFav ? '⭐' : '☆'}
        </button>
      </div>

      {group.groupDescription && (
        <p className="mt-2 line-clamp-2 text-sm text-gray-500">{group.groupDescription}</p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex -space-x-2">
          {group.groupMembers.slice(0, 4).map((member, i) => (
            <div
              key={i}
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-[10px] font-medium text-gray-600"
              title={member}
            >
              {member.charAt(0).toUpperCase()}
            </div>
          ))}
          {group.groupMembers.length > 4 && (
            <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-[10px] font-medium text-gray-500">
              +{group.groupMembers.length - 4}
            </div>
          )}
        </div>
        <p className="text-sm font-semibold text-gray-900">
          {formatCurrency(group.groupTotal || 0, group.groupCurrency)}
        </p>
      </div>
    </div>
  );
}
