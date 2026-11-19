import type { Metadata } from "next";
import QuestionJules from "./QuestionJules";
import s from "./assistant.module.css";

export const metadata: Metadata = { title: "Poser une question à Jules" };

export default function PageAssistant() {
  return (
    <div className={s.page}>
      <h1>Pose ta question à Jules</h1>
      <QuestionJules />
    </div>
  );
}
