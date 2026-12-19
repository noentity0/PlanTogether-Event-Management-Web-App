function Textarea({ className = "", ...props }) {
  return <textarea className={`w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring ${className}`} {...props} />;
}

export default Textarea;
