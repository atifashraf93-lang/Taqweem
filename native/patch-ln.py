"""Puts Alarms.java into the notification plugin and hooks it in. Stops the build when the plugin no longer looks as expected."""
import pathlib, shutil, sys
D = pathlib.Path('node_modules/@capacitor/local-notifications/android/src/main/java/com/capacitorjs/plugins/localnotifications')
shutil.copy(pathlib.Path(__file__).with_name('Alarms.java'), D / 'Alarms.java')

def sub(name, *pairs):
    f = D / name
    s = f.read_text(encoding='utf-8')
    for a, b in pairs:
        if s.count(a) != 1: sys.exit(f'{name}: expected once, found {s.count(a)}: {a[:80]!r}')
        s = s.replace(a, b)
    f.write_text(s, encoding='utf-8')

sub('LocalNotificationManager.java',
    ('            dismissVisibleNotification(id);\n            cancelTimerForNotification(id);\n            buildNotification(notificationManager, localNotification, call);\n',
     '            if (Alarms.dated(localNotification)) { ids.put(id); continue; }\n            dismissVisibleNotification(id);\n            cancelTimerForNotification(id);\n            buildNotification(notificationManager, localNotification, call);\n'),
    ('            ids.put(id);\n        }\n        return ids;\n    }\n',
     '            ids.put(id);\n        }\n        storage.appendNotifications(localNotifications);\n        Alarms.fill(context, this, storage);\n        return ids;\n    }\n\n    void arm(LocalNotification n) {\n        buildNotification(NotificationManagerCompat.from(context), n, null);\n    }\n'),
    ('                setExactIfPossible(alarmManager, schedule, at.getTime(), pendingIntent);\n',
     '                if (!Alarms.clock(context, alarmManager, request.getId(), at, pendingIntent)) setExactIfPossible(alarmManager, schedule, at.getTime(), pendingIntent);\n'),
    ('                storage.deleteNotification(Integer.toString(id));\n            }\n        }\n        call.resolve();',
     '                Alarms.drop(context, id);\n                storage.deleteNotification(Integer.toString(id));\n            }\n        }\n        call.resolve();'))
sub('TimedNotificationPublisher.java',
    ('        JSObject notificationJson = storage',
     '        if (!Alarms.due(context, storage, id)) { Alarms.refill(context); return; }\n        JSObject notificationJson = storage'),
    ('            storage.deleteNotification(Integer.toString(id));\n        }\n',
     '            storage.deleteNotification(Integer.toString(id));\n        }\n        Alarms.refill(context);\n'))
sub('LocalNotificationRestoreReceiver.java',
    ('            LocalNotificationSchedule schedule = notification.getSchedule();\n',
     '            if (Alarms.dated(notification) && Alarms.old(notification)) { storage.deleteNotification(id); continue; }\n            LocalNotificationSchedule schedule = notification.getSchedule();\n'))
print('notification plugin patched')
