import type { Metadata } from "next";
import QuestionJules from "./QuestionJules";

export const metadata: Metadata = { title: "Poser une question à Jules" };

export default function PageAssistant() {
  return (
    <div>
      <h1>Pose ta question à Jules</h1>
      <QuestionJules />
    </div>
  );
}
