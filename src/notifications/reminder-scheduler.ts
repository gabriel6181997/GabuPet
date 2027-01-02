import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  dismissAllNotificationsAsync,
  getAllScheduledNotificationsAsync,
  getExactAlarmPermissionsAsync,
  getPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from "expo-notifications";
import { Platform } from "react-native";

import { type ReminderLink } from "./reminder-link";

/** 端末に予約する通知の1件 */
export type ScheduledReminder = {
  /** 同じ予約を入れ直さないために、記録と時刻から作る */
  id: string;
  title: string;
  body: string;
  link: ReminderLink;
  remindAt: Date;
  /** Android で、時間ぴったりに届くようにするか（治療薬） */
  isExact: boolean;
  /** Android の端末の設定に出る、通知の種類の名前 */
  channelName: string;
};

/** アプリを開いている間に時間になったときも、通知を出す。何もしないと、開いている間は出ない */
export const keepRemindersVisible = () => {
  if (Platform.OS === "web") {
    return;
  }

  setNotificationHandler({
    handleNotification: () => {
      return Promise.resolve({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      });
    },
  });
};

const dateChannelId = "default";
const doseChannelId = "doses";

/** Android では、通知の種類（チャンネル）がないと届かない。治療薬は、画面の上にも出るようにする */
const prepareChannels = async (reminders: readonly ScheduledReminder[]) => {
  const dose = reminders.find((reminder) => {
    return reminder.isExact;
  });

  await setNotificationChannelAsync(dateChannelId, { name: "GabuPet", importance: AndroidImportance.DEFAULT });

  if (dose) {
    await setNotificationChannelAsync(doseChannelId, { name: dose.channelName, importance: AndroidImportance.HIGH });
  }
};

const scheduleReminder = (reminder: ScheduledReminder, identifier: string) => {
  return scheduleNotificationAsync({
    identifier,
    content: { title: reminder.title, body: reminder.body, sound: true, data: reminder.link },
    trigger: {
      type: SchedulableTriggerInputTypes.DATE,
      date: reminder.remindAt,
      channelId: reminder.isExact ? doseChannelId : dateChannelId,
      // 許可がないときは、端末が自動で bestEffort（少し遅れることがある形）にする
      delivery: reminder.isExact ? "alarmClock" : "bestEffort",
    },
  });
};

/** 端末の予約を reminders と同じにする。変わらない予約には触らず、途中で切れても、ほかのお知らせが消えないようにする */
const replaceReminders = async (reminders: readonly ScheduledReminder[], isCanceled: () => boolean) => {
  const isAndroid = Platform.OS === "android";
  const isAllowed = reminders.length > 0 && (await getPermissionsAsync()).granted;
  const hasExactAlarm = isAndroid && isAllowed && (await getExactAlarmPermissionsAsync()).granted;

  // 時間ぴったりの許可が変わったら入れ直すように、ID に含める
  const planned = new Map(
    (isAllowed ? reminders : []).map((reminder) => {
      return [reminder.isExact && hasExactAlarm ? `${reminder.id}:exact` : reminder.id, reminder] as const;
    }),
  );
  const keptIds = new Set<string>();

  for (const { identifier, content } of await getAllScheduledNotificationsAsync()) {
    const reminder = planned.get(identifier);

    if (reminder?.title === content.title && reminder.body === content.body) {
      keptIds.add(identifier);
    } else {
      await cancelScheduledNotificationAsync(identifier);
    }
  }

  if (isAndroid && planned.size > 0) {
    await prepareChannels(reminders);
  }

  for (const [identifier, reminder] of planned) {
    if (isCanceled()) {
      return;
    }

    if (!keptIds.has(identifier) && reminder.remindAt > new Date()) {
      await scheduleReminder(reminder, identifier);
    }
  }
};

let latestReminders: readonly ScheduledReminder[] | null = null;
let lastRun = Promise.resolve();

/** 続けて呼ばれても1つずつ行い、最後に渡されたものにそろえる */
export const scheduleReminders = (reminders: readonly ScheduledReminder[]) => {
  // Web 版は動作を確かめるためのもので、通知は使わない
  if (Platform.OS === "web") {
    return;
  }

  latestReminders = reminders;

  const isCanceled = () => {
    return latestReminders !== reminders;
  };

  lastRun = lastRun.then(async () => {
    if (isCanceled()) {
      return;
    }

    try {
      await replaceReminders(reminders, isCanceled);
    } catch (error) {
      // 次にアプリを開いたときに、もう一度そろえる
      console.warn("通知を予約できませんでした", error);
    }
  });
};

/** ログアウトしたとき。前の人のペットの名前が残らないように、もう届いた通知も消す */
export const clearReminders = () => {
  if (Platform.OS === "web") {
    return;
  }

  scheduleReminders([]);

  dismissAllNotificationsAsync().catch((error: unknown) => {
    console.warn("届いた通知を消せませんでした", error);
  });
};
