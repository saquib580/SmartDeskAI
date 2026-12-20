
import { LoaderCircle } from "lucide-react";

function Button({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  type = "button",
  onClick,
  icon: Icon,
  className = "",
}) {
  return (
    <button
      type={type}
      className={`app-button app-button-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <LoaderCircle size={16} className="spin" />
      ) : (
        Icon && <Icon size={16} />
      )}

      {loading ? "Please wait..." : children}
    </button>
  );
}

export default Button;
 