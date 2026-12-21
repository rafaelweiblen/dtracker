import { notFound } from "next/navigation";
import { FuturePrototypeApp } from "@/components/prototype-future/future-app";

export default function FuturePrototypePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <FuturePrototypeApp />;
}
