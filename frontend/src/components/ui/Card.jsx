import { forwardRef } from "react";

const Card = forwardRef(function Card({ as: Component = "div", className = "", children, ...props }, ref) {
  return <Component ref={ref} className={`rounded-xl border border-border bg-card text-card-foreground shadow-sm ${className}`} {...props}>{children}</Component>;
});

export default Card;
