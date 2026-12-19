import { forwardRef } from "react";

const variants = {
  primary: "bg-primary text-primary-foreground shadow-sm hover:opacity-90",
  secondary: "border border-border bg-card text-foreground hover:bg-muted",
  ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
  subtle: "text-muted-foreground hover:text-foreground",
  destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
};
const sizes = { xs: "px-1 py-1 text-xs", sm: "px-3 py-2 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-5 py-3 text-sm" };

const Button = forwardRef(function Button({ as: Component = "button", variant = "primary", size = "md", className = "", children, ...props }, ref) {
  return <Component ref={ref} className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</Component>;
});

export default Button;
