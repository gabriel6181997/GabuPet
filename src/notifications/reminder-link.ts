import { type Href } from "expo-router";

import { type Reminder } from "./reminder-plan";

/** 通知を押したときに開くもの。通知と一緒に端末に残る */
export type ReminderLink = { petId: string; type: Reminder["type"]; vetNoteId: string | null };

export const createReminderLink = (reminder: Reminder): ReminderLink => {
  return {
    petId: reminder.petId,
    type: reminder.type,
    vetNoteId: reminder.type === "vetVisit" ? reminder.vetNoteId : null,
  };
};

/** 開く画面。「あげた」や「今日お手入れした」をすぐ押せるように、ホームの「次の予定」と同じ画面にする */
export const getReminderHref = (link: ReminderLink): Href => {
  switch (link.type) {
    case "vaccines":
      return "/vaccines";
    case "preventives":
      return { pathname: "/medicines", params: { tab: "preventive" } };
    case "treatments":
      return { pathname: "/medicines", params: { tab: "treatment" } };
    case "grooming":
      return "/grooming";
    case "vetVisit":
      return link.vetNoteId === null
        ? "/vet-notes"
        : { pathname: "/vet-notes/[noteId]", params: { noteId: link.vetNoteId } };
  }
};
