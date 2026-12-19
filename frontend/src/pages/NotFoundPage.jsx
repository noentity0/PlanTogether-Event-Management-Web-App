import { Link } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

function NotFoundPage() {
  return (
    <Card as="section" className="p-10 text-center">
      <p className="text-xs   text-primary">404</p>
      <h1 className="mt-4 text-4xl font-bold text-foreground">That page drifted off the schedule</h1>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        Head back home, open the event feed, or jump into your profile.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Button as={Link} to="/">
          Home
        </Button>
        <Button as={Link} to="/explore" variant="secondary">
          Explore
        </Button>
        <Button as={Link} to="/profile" variant="secondary">
          Profile
        </Button>
      </div>
    </Card>
  );
}

export default NotFoundPage;
