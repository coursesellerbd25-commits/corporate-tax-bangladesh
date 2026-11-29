import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
  component: Contact,
});

function Contact() {
  return (
    <div className="container-page py-20">
      <h1 className="text-4xl font-bold">Contact Page Test</h1>
      <p className="mt-4">
        The Contact route is working correctly.
      </p>
    </div>
  );
}