import { useAuth } from './AuthContext';

export default function ExpireToken() {
  const { expireNow } = useAuth();

  return (
    <button
      className="w-full rounded-md bg-amber-500 text-white text-sm px-3 py-2 hover:bg-amber-600"
      onClick={expireNow}
    >
      Expire Token Now
    </button>
  );
}
