import { AlertTriangleIcon } from './Icons';

export default function FormError({ error }) {
  if (!error) return null;

  return (
    <div className="form-error" role="alert">
      <AlertTriangleIcon size={13} />
      <span>{error}</span>
    </div>
  );
}
