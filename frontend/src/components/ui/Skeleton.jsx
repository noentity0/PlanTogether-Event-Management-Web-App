function Skeleton({ className = "", ...props }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-muted ${className}`} {...props} />;
}

export default Skeleton;
