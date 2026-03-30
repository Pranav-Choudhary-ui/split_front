import { getInitials, stringToColor } from '../../utils/helpers';

export default function Avatar({ name, size = 'md' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  return (
    <div
      className={`${sizes[size]} ${stringToColor(name || '')} inline-flex flex-shrink-0 items-center justify-center rounded-full font-semibold text-white`}
    >
      {getInitials(name)}
    </div>
  );
}
